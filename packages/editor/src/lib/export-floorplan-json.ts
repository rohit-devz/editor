'use client'

import { isCurvedWall, useScene } from '@pascal-app/core'
import { useViewer } from '@pascal-app/viewer'

type PlanPoint = [number, number]

function roundNum(n: number, digits = 6): number {
  const f = 10 ** digits
  return Math.round(n * f) / f
}

function roundPt(p: PlanPoint): PlanPoint {
  return [roundNum(p[0]), roundNum(p[1])]
}

function dist(a: PlanPoint, b: PlanPoint): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1])
}

function wallMid(w: { start: PlanPoint; end: PlanPoint }): PlanPoint {
  return [(w.start[0] + w.end[0]) / 2, (w.start[1] + w.end[1]) / 2]
}

function centroidOfWalls(walls: { start: PlanPoint; end: PlanPoint }[]): PlanPoint {
  if (walls.length === 0) return [0, 0]
  let sx = 0
  let sy = 0
  for (const w of walls) {
    const m = wallMid(w)
    sx += m[0]
    sy += m[1]
  }
  return [sx / walls.length, sy / walls.length]
}

function unitAlong(s: PlanPoint, e: PlanPoint): PlanPoint {
  const dx = e[0] - s[0]
  const dy = e[1] - s[1]
  const len = Math.hypot(dx, dy)
  if (len < 1e-9) return [1, 0]
  return [dx / len, dy / len]
}

function perpLeft(t: PlanPoint): PlanPoint {
  return [-t[1], t[0]]
}

/** Unit inward normal in the floor plan (x, z stored as x / “y” in footprint keys). */
function inwardNormalTowardCentroid(
  start: PlanPoint,
  end: PlanPoint,
  centroid: PlanPoint,
): PlanPoint {
  const mid: PlanPoint = [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2]
  const t = unitAlong(start, end)
  let n = perpLeft(t)
  const toCenter: PlanPoint = [centroid[0] - mid[0], centroid[1] - mid[1]]
  if (n[0] * toCenter[0] + n[1] * toCenter[1] < 0) {
    n = [t[1], -t[0]]
  }
  const len = Math.hypot(n[0], n[1])
  if (len < 1e-9) return [0, 1]
  return [roundNum(n[0] / len, 3), roundNum(n[1] / len, 3)]
}

function computeFootprint(walls: { start: PlanPoint; end: PlanPoint }[]): {
  min_x: number
  max_x: number
  min_y: number
  max_y: number
  width: number
  depth: number
} {
  if (walls.length === 0) {
    return { min_x: 0, max_x: 0, min_y: 0, max_y: 0, width: 0, depth: 0 }
  }
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  for (const w of walls) {
    for (const p of [w.start, w.end]) {
      minX = Math.min(minX, p[0])
      maxX = Math.max(maxX, p[0])
      minY = Math.min(minY, p[1])
      maxY = Math.max(maxY, p[1])
    }
  }
  return {
    min_x: roundNum(minX),
    max_x: roundNum(maxX),
    min_y: roundNum(minY),
    max_y: roundNum(maxY),
    width: roundNum(maxX - minX),
    depth: roundNum(maxY - minY),
  }
}

type WallGeom = {
  id: string
  start: PlanPoint
  end: PlanPoint
  thickness: number
  height: number
}

const CHAIN_TOL = 0.18

function fmtPt(p: PlanPoint): string {
  return `${roundNum(p[0], 2).toFixed(2)},${roundNum(p[1], 2).toFixed(2)}`
}

/**
 * Greedy chain from a deterministic start wall; may flip segments so each step continues from `cursor`.
 */
function orderWallsAndValidate(
  walls: WallGeom[],
  originalIdOrder: string,
): { chain: WallGeom[]; warnings: string[] } {
  const warnings: string[] = []
  if (walls.length === 0) return { chain: [], warnings }

  const byId = new Map(walls.map((w) => [w.id, w] as const))
  const unused = new Set(walls.map((w) => w.id))
  const startId = [...walls.map((w) => w.id)].sort()[0]!
  const first = byId.get(startId)!
  unused.delete(startId)

  const chain: WallGeom[] = [{ ...first, start: roundPt(first.start), end: roundPt(first.end) }]
  let cursor = chain[0]!.end

  while (unused.size > 0) {
    let bestId: string | null = null
    let bestUseStart = true
    let bestD = Infinity
    for (const id of unused) {
      const w = byId.get(id)!
      const dS = dist(cursor, w.start)
      const dE = dist(cursor, w.end)
      if (dS < bestD) {
        bestD = dS
        bestId = id
        bestUseStart = true
      }
      if (dE < bestD) {
        bestD = dE
        bestId = id
        bestUseStart = false
      }
    }
    if (bestId === null) break

    const w0 = byId.get(bestId)!
    const prev = chain[chain.length - 1]!
    const attachFrom = bestUseStart ? w0.start : w0.end
    if (bestD > CHAIN_TOL) {
      warnings.push(
        `Could not connect: ${prev.id} (ends at ${fmtPt(cursor)}) to ${bestId} (starts at ${fmtPt(attachFrom)}) - gap: ${bestD.toFixed(3)}m`,
      )
    }

    const segment: WallGeom = bestUseStart
      ? { id: w0.id, start: roundPt(w0.start), end: roundPt(w0.end), thickness: w0.thickness, height: w0.height }
      : { id: w0.id, start: roundPt(w0.end), end: roundPt(w0.start), thickness: w0.thickness, height: w0.height }

    chain.push(segment)
    cursor = segment.end
    unused.delete(bestId)
  }

  if (chain.length > 1) {
    const gap = dist(chain[chain.length - 1]!.end, chain[0]!.start)
    if (gap > CHAIN_TOL) {
      warnings.push(`Loop not closed: gap of ${gap.toFixed(3)}m between last wall end and first wall start`)
    }
  }

  const chainOrder = chain.map((w) => w.id).join(',')
  if (chainOrder !== originalIdOrder && chain.length === walls.length) {
    warnings.push(`Walls reordered to form closed loop (${walls.length} walls)`)
  }

  return { chain, warnings }
}

function alongWallScalar(position: unknown): number {
  if (Array.isArray(position) && typeof position[0] === 'number') {
    return roundNum(position[0])
  }
  if (typeof position === 'number') return roundNum(position)
  return 0
}

/**
 * Projects an opening's position from the original wall onto the chain wall direction.
 * Handles wall flips that occur during chain ordering.
 *
 * When a wall is flipped in the export chain, the opening position (stored as distance
 * from the original wall's start) needs to be recalculated relative to the chain wall's
 * actual start point.
 */
function openingPositionAlongChainWall(
  openingLocalX: number,
  originalWall: WallGeom,
  chainWall: WallGeom,
): number {
  // Unit vector of the original wall direction
  const origDir = unitAlong(originalWall.start, originalWall.end)

  // Opening center in world (plan) space
  const worldX = originalWall.start[0] + origDir[0] * openingLocalX
  const worldY = originalWall.start[1] + origDir[1] * openingLocalX

  // Project onto chain wall direction (correctly handles flipped walls)
  const chainDir = unitAlong(chainWall.start, chainWall.end)
  const dx = worldX - chainWall.start[0]
  const dy = worldY - chainWall.start[1]

  return roundNum(dx * chainDir[0] + dy * chainDir[1])
}

/**
 * Builds a JSON snapshot of walls / doors / windows for the selected level and triggers a download.
 * @returns true if export ran, false if no level is selected
 */
export function downloadFloorplanJsonForSelectedLevel(): boolean {
  const levelId = useViewer.getState().selection.levelId
  if (!levelId) {
    return false
  }

  const nodes = useScene.getState().nodes

  const validationWarnings: string[] = []

  const wallGeoms: WallGeom[] = []
  for (const node of Object.values(nodes) as any[]) {
    if (node.type !== 'wall' || node.parentId !== levelId) continue
    if (isCurvedWall(node)) {
      validationWarnings.push(`Curved wall skipped in export (plan is straight segments only): ${node.id}`)
      continue
    }
    wallGeoms.push({
      id: node.id,
      start: [node.start[0], node.start[1]] as PlanPoint,
      end: [node.end[0], node.end[1]] as PlanPoint,
      thickness: node.thickness ?? 0.2,
      height: node.height ?? 2.6,
    })
  }

  wallGeoms.sort((a, b) => a.id.localeCompare(b.id))

  const footprint = computeFootprint(wallGeoms)
  const centroid = centroidOfWalls(wallGeoms)
  const originalWallIdOrder = wallGeoms.map((w) => w.id).join(',')
  const { chain: orderedWalls, warnings: chainWarnings } = orderWallsAndValidate(
    wallGeoms,
    originalWallIdOrder,
  )
  validationWarnings.push(...chainWarnings)

  const wallIdSet = new Set(wallGeoms.map((w) => w.id))

  const exteriorWalls = orderedWalls.map((w) => ({
    id: w.id,
    start: roundPt(w.start),
    end: roundPt(w.end),
    thickness: roundNum(w.thickness),
    height: roundNum(w.height),
    inward_normal: inwardNormalTowardCentroid(w.start, w.end, centroid),
  }))

  // Lookup maps for position projection (handles wall flips in chain)
  const originalWallById = new Map(wallGeoms.map((w) => [w.id, w]))
  const chainWallById = new Map(orderedWalls.map((w) => [w.id, w]))

  const openings: unknown[] = []
  let openingCount = 0

  for (const node of Object.values(nodes) as any[]) {
    if (node.type !== 'door' && node.type !== 'window') continue
    const wallId = (node.wallId ?? node.parentId) as string | undefined
    if (!wallId || !wallIdSet.has(wallId)) continue

    // Project opening position onto the actual chain wall direction
    // This handles cases where the wall was flipped during chain ordering
    const originalWall = originalWallById.get(wallId)
    const chainWall = chainWallById.get(wallId)
    const rawLocalX = alongWallScalar(node.position)
    const exportedPosition =
      originalWall && chainWall
        ? openingPositionAlongChainWall(rawLocalX, originalWall, chainWall)
        : rawLocalX

    if (node.type === 'door') {
      openings.push({
        id: node.id,
        type: 'door',
        wallId,
        position: exportedPosition,
        width: roundNum(node.width ?? 0.9),
        height: roundNum(node.height ?? 2.1),
      })
      openingCount++
    } else {
      openings.push({
        id: node.id,
        type: 'window',
        wallId,
        position: exportedPosition,
        width: roundNum(node.width ?? 1.2),
        height: roundNum(node.height ?? 1.2),
      })
      openingCount++
    }
  }

  const maxWallHeight =
    wallGeoms.length > 0 ? Math.max(...wallGeoms.map((w) => w.height)) : 2.6

  const floorplanData = {
    units: 'm',
    space: {
      type: 'floor',
      width: footprint.width,
      depth: footprint.depth,
      height: roundNum(maxWallHeight),
      footprint: {
        min_x: footprint.min_x,
        max_x: footprint.max_x,
        min_y: footprint.min_y,
        max_y: footprint.max_y,
      },
    },
    exterior_walls: exteriorWalls,
    openings,
    furniture: [] as unknown[],
    columns: [] as unknown[],
    inner_walls: [] as unknown[],
    beams: [] as unknown[],
    services: {
      points: [] as unknown[],
    },
    _metadata: {
      source: 'floorplan-editor',
      exported_at: new Date().toISOString(),
      validation_warnings: validationWarnings,
      itemCount: 0,
      openingCount,
    },
  }

  const json = JSON.stringify(floorplanData, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  const date = new Date().toISOString().split('T')[0]
  link.download = `floorplan_${date}.json`
  link.click()
  URL.revokeObjectURL(url)

  return true
}
