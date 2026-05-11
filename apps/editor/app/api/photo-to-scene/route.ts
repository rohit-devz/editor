import { z } from 'zod'
import type { NextRequest } from 'next/server'
import {
  AnyNode,
  type AnyNodeId,
  BuildingNode,
  LevelNode,
  SiteNode,
  WallNode,
  ZoneNode,
} from '@pascal-app/core/schema'
import type { SceneGraph } from '@pascal-app/core/clone-scene-graph'
import { guardSceneApiRequest, sceneApiJson, sceneApiPreflight } from '@/lib/scene-api-security'
import { getSceneOperations } from '@/lib/scene-store-server'

export const dynamic = 'force-dynamic'

const requestSchema = z.object({
  image: z.string().min(1),
  scaleHint: z.string().min(1).optional(),
  name: z.string().min(1).max(200).default('Scene from photo'),
  save: z.boolean().default(true),
  defaultWallThickness: z.number().positive().max(5).default(0.2),
  defaultWallHeight: z.number().positive().max(20).default(2.6),
})

const visionOutputSchema = z.object({
  walls: z.array(
    z.object({
      start: z.tuple([z.number(), z.number()]),
      end: z.tuple([z.number(), z.number()]),
      thickness: z.number().optional(),
    }),
  ),
  rooms: z.array(
    z.object({
      name: z.string(),
      polygon: z.array(z.tuple([z.number(), z.number()])),
      approximateAreaSqM: z.number().optional(),
    }),
  ),
  approximateDimensions: z.object({
    widthM: z.number(),
    depthM: z.number(),
  }),
  confidence: z.number().min(0).max(1),
})

type VisionResult = z.infer<typeof visionOutputSchema>
type AnyNodeT = z.infer<typeof AnyNode>

const dataUriRe = /^data:(image\/[a-z0-9.+-]+);base64,(.+)$/i

function imageToDataUrl(image: string): { mimeType: string; base64: string } {
  const match = image.match(dataUriRe)
  if (match) {
    return { mimeType: match[1]!, base64: match[2]! }
  }
  return { mimeType: 'image/jpeg', base64: image }
}

const systemPrompt = `You are a vision assistant that extracts structured floor-plan data from an image.
Your ONLY job: return a JSON object that exactly matches this schema — no prose, no markdown fences.

{
  "walls": [{ "start": [x, z], "end": [x, z], "thickness": number? }, ...],
  "rooms": [{ "name": string, "polygon": [[x,z], ...], "approximateAreaSqM": number? }, ...],
  "approximateDimensions": { "widthM": number, "depthM": number },
  "confidence": number 0..1
}

Coordinates are in metres. Origin can be the floor plan's centre or bottom-left — be consistent.
Keep the JSON SMALL:
- Round all coordinates to 2 decimal places.
- Prefer fewer, longer walls over many tiny segments.
- Limit to at most 200 walls total.
- Limit to at most 40 rooms total.
- For each room polygon, simplify to at most 20 points.
Omit optional fields (like thickness/area) unless you are confident.
If the image is unclear, lower the confidence score but still produce your best attempt.
DO NOT wrap the JSON in markdown. DO NOT explain. Just output the raw JSON.`

function extractJsonObjectText(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return null

  // Common model failure mode: JSON wrapped in markdown fences.
  const unfenced = trimmed
    .replace(/^```(?:json)?/i, '')
    .replace(/```$/i, '')
    .trim()

  // Fast path: the whole reply is JSON already.
  if (unfenced.startsWith('{') && unfenced.endsWith('}')) return unfenced

  // Fallback: try to parse the first JSON object found in the text.
  const start = unfenced.indexOf('{')
  const end = unfenced.lastIndexOf('}')
  if (start === -1 || end === -1 || end <= start) return null
  return unfenced.slice(start, end + 1)
}

async function callGeminiVision(image: string, scaleHint?: string): Promise<VisionResult> {
  const apiKey = process.env.GEMINI_API_KEY ?? process.env.GOOGLE_API_KEY
  const rawModel = process.env.GEMINI_MODEL
  if (!apiKey || !rawModel) {
    throw new Error('gemini_not_configured')
  }

  const maxOutputTokens = (() => {
    const raw = process.env.GEMINI_MAX_OUTPUT_TOKENS
    if (!raw) return 16384
    const n = Number(raw)
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 16384
  })()

  const model = rawModel.replace(/^models\//, '').trim()
  if (!model) {
    throw new Error('gemini_not_configured')
  }

  const { mimeType, base64 } = imageToDataUrl(image)
  const instruction = scaleHint
    ? `Analyze this floor plan. Scale hint: ${scaleHint}. Return ONLY the JSON described by the system prompt.`
    : 'Analyze this floor plan. Return ONLY the JSON described by the system prompt.'

  const baseUrl = process.env.GEMINI_BASE_URL ?? 'https://generativelanguage.googleapis.com'
  const url = `${baseUrl}/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      generationConfig: {
        temperature: 0,
        maxOutputTokens,
        // Encourage strict JSON (reduces "gemini_unparseable"/invalid JSON failures).
        responseMimeType: 'application/json',
      },
      contents: [
        {
          role: 'user',
          parts: [
            { text: `${systemPrompt}\n\n${instruction}` },
            { inlineData: { mimeType, data: base64 } },
          ],
        },
      ],
    }),
  })

  if (!res.ok) {
    const errText = await res.text().catch(() => '')
    throw new Error(`gemini_error:${res.status}:${errText.slice(0, 500)}`)
  }

  const json = (await res.json()) as any
  const text = Array.isArray(json?.candidates)
    ? json.candidates
        .flatMap((c: any) => c?.content?.parts ?? [])
        .filter((p: any) => typeof p?.text === 'string')
        .map((p: any) => p.text)
        .join('\n')
        .trim()
    : ''

  if (!text) {
    const finishReasons = Array.isArray(json?.candidates)
      ? json.candidates.map((c: any) => String(c?.finishReason ?? '')).filter(Boolean)
      : []
    const promptFeedback = json?.promptFeedback ? JSON.stringify(json.promptFeedback) : ''
    throw new Error(
      `gemini_unparseable:${finishReasons.join(',')}${promptFeedback ? `:${promptFeedback.slice(0, 300)}` : ''}`,
    )
  }

  let parsed: unknown
  try {
    const jsonText = extractJsonObjectText(text)
    if (!jsonText) throw new Error('no_json_object_found')
    parsed = JSON.parse(jsonText)
  } catch (err) {
    throw new Error(`gemini_invalid_json:${err instanceof Error ? err.message : String(err)}`)
  }

  const validated = visionOutputSchema.safeParse(parsed)
  if (!validated.success) {
    throw new Error(`gemini_schema_mismatch:${validated.error.message}`)
  }
  return validated.data
}

async function listGeminiModels(apiKey: string): Promise<string[]> {
  const baseUrl = process.env.GEMINI_BASE_URL ?? 'https://generativelanguage.googleapis.com'
  const res = await fetch(`${baseUrl}/v1beta/models?key=${encodeURIComponent(apiKey)}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) return []
  const json = (await res.json()) as any
  const models = Array.isArray(json?.models) ? json.models : []
  return models
    .filter(
      (m: any) =>
        Array.isArray(m?.supportedGenerationMethods) &&
        m.supportedGenerationMethods.includes('generateContent'),
    )
    .map((m: any) => String(m?.name ?? ''))
    .filter((name: string) => name.length > 0)
}

function buildSceneGraphFromVision(
  vision: VisionResult,
  defaultWallThickness: number,
  defaultWallHeight: number,
): { graph: SceneGraph; walls: number; rooms: number; confidence: number; warnings: string[] } {
  const warnings: string[] = []

  const building = BuildingNode.parse({})
  const level = LevelNode.parse({ level: 0 })
  const site = SiteNode.parse({ children: [building] })

  const siteId = site.id as AnyNodeId
  const buildingId = building.id as AnyNodeId
  const levelId = level.id as AnyNodeId

  const linkedBuilding: AnyNodeT = { ...(building as AnyNodeT), parentId: siteId }
  const linkedLevel: AnyNodeT = { ...(level as AnyNodeT), parentId: buildingId }

  ;(linkedBuilding as BuildingNode).children = [levelId as BuildingNode['children'][number]]

  const levelChildren: string[] = []
  const nodes: Record<AnyNodeId, AnyNodeT> = {}

  const siteValidated = AnyNode.safeParse(site)
  if (!siteValidated.success)
    warnings.push(`site node failed schema validation: ${siteValidated.error.message}`)
  nodes[siteId] = (siteValidated.success ? siteValidated.data : site) as AnyNodeT

  const buildingValidated = AnyNode.safeParse(linkedBuilding)
  if (!buildingValidated.success)
    warnings.push(`building node failed schema validation: ${buildingValidated.error.message}`)
  nodes[buildingId] = (
    buildingValidated.success ? buildingValidated.data : linkedBuilding
  ) as AnyNodeT

  let wallsAdded = 0
  for (let i = 0; i < vision.walls.length; i++) {
    const w = vision.walls[i]!
    try {
      const wall = WallNode.parse({
        start: w.start,
        end: w.end,
        thickness: w.thickness ?? defaultWallThickness,
        height: defaultWallHeight,
      })
      const linkedWall: AnyNodeT = { ...(wall as AnyNodeT), parentId: levelId }
      const validated = AnyNode.safeParse(linkedWall)
      if (!validated.success) {
        warnings.push(`wall[${i}] dropped: ${validated.error.message}`)
        continue
      }
      nodes[wall.id as AnyNodeId] = validated.data as AnyNodeT
      levelChildren.push(wall.id)
      wallsAdded++
    } catch (err) {
      warnings.push(`wall[${i}] dropped: ${err instanceof Error ? err.message : String(err)}`)
    }
  }

  let roomsAdded = 0
  for (let i = 0; i < vision.rooms.length; i++) {
    const r = vision.rooms[i]!
    try {
      const zone = ZoneNode.parse({ name: r.name, polygon: r.polygon })
      const linkedZone: AnyNodeT = { ...(zone as AnyNodeT), parentId: levelId }
      const validated = AnyNode.safeParse(linkedZone)
      if (!validated.success) {
        warnings.push(`room[${i}] dropped: ${validated.error.message}`)
        continue
      }
      nodes[zone.id as AnyNodeId] = validated.data as AnyNodeT
      levelChildren.push(zone.id)
      roomsAdded++
    } catch (err) {
      warnings.push(`room[${i}] dropped: ${err instanceof Error ? err.message : String(err)}`)
    }
  }

  ;(linkedLevel as LevelNode).children = levelChildren as LevelNode['children']
  const levelValidated = AnyNode.safeParse(linkedLevel)
  if (!levelValidated.success)
    warnings.push(`level node failed schema validation: ${levelValidated.error.message}`)
  nodes[levelId] = (levelValidated.success ? levelValidated.data : linkedLevel) as AnyNodeT

  const graph: SceneGraph = {
    nodes: nodes as SceneGraph['nodes'],
    rootNodeIds: [siteId] as SceneGraph['rootNodeIds'],
    collections: {} as SceneGraph['collections'],
  }

  return { graph, walls: wallsAdded, rooms: roomsAdded, confidence: vision.confidence, warnings }
}

export function OPTIONS(request: NextRequest) {
  return sceneApiPreflight(request)
}

export async function POST(request: NextRequest) {
  const guard = guardSceneApiRequest(request)
  if (guard) return guard

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return sceneApiJson(
      request,
      { error: 'invalid_request', details: 'body must be valid JSON' },
      { status: 400 },
    )
  }

  const parsed = requestSchema.safeParse(body)
  if (!parsed.success) {
    return sceneApiJson(
      request,
      { error: 'invalid_request', details: parsed.error.issues },
      { status: 400 },
    )
  }

  let vision: VisionResult
  try {
    vision = await callGeminiVision(parsed.data.image, parsed.data.scaleHint)
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    const status = message === 'gemini_not_configured' ? 501 : 502
    const apiKey = process.env.GEMINI_API_KEY ?? process.env.GOOGLE_API_KEY
    const models = apiKey ? await listGeminiModels(apiKey) : []
    const isMaxTokens = message.startsWith('gemini_unparseable:') && message.includes('MAX_TOKENS')
    return sceneApiJson(
      request,
      {
        error: message === 'gemini_not_configured' ? 'gemini_not_configured' : 'vision_failed',
        message,
        availableModels: models.slice(0, 50),
        hint:
          message === 'gemini_not_configured'
            ? 'Set GEMINI_API_KEY (or GOOGLE_API_KEY) and GEMINI_MODEL on the server.'
            : isMaxTokens
              ? 'Gemini hit MAX_TOKENS before returning JSON. Try increasing GEMINI_MAX_OUTPUT_TOKENS (default is 16384, subject to model limits) and/or use a simpler/cleaner floorplan image.'
              : undefined,
      },
      { status },
    )
  }

  const built = buildSceneGraphFromVision(
    vision,
    parsed.data.defaultWallThickness,
    parsed.data.defaultWallHeight,
  )

  if (!parsed.data.save) {
    return sceneApiJson(request, {
      walls: built.walls,
      rooms: built.rooms,
      confidence: built.confidence,
      notes: built.warnings.length ? built.warnings.join('; ') : undefined,
      graph: built.graph,
    })
  }

  const operations = await getSceneOperations()
  const meta = await operations.saveScene({
    name: parsed.data.name,
    graph: built.graph as never,
  })

  return sceneApiJson(request, {
    sceneId: meta.id,
    url: `/scene/${meta.id}`,
    walls: built.walls,
    rooms: built.rooms,
    confidence: built.confidence,
    notes: built.warnings.length ? built.warnings.join('; ') : undefined,
  })
}
