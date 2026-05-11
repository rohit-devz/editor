import { type GuideNode, useRegistry } from '@pascal-app/core'
import { useFrame, useLoader, useThree } from '@react-three/fiber'
import { Suspense, useMemo, useRef } from 'react'
import { DoubleSide, type Group, type Texture, TextureLoader, Vector3 } from 'three'
import { float, texture } from 'three/tsl'
import { MeshBasicNodeMaterial } from 'three/webgpu'
import { useAssetUrl } from '../../../hooks/use-asset-url'
import useViewer from '../../../store/use-viewer'

const GuideContent = ({ node, showGuides, ref, resolvedUrl }: { node: GuideNode; showGuides: boolean; ref: any; resolvedUrl: string | null }) => {
  if (node.isBackground) {
    return resolvedUrl ? (
      <Suspense>
        <BackgroundGuidePlane
          opacity={node.opacity}
          position={node.position}
          rotation={node.rotation}
          scale={node.scale}
          url={resolvedUrl}
          visible={showGuides}
        />
      </Suspense>
    ) : null
  }

  return (
    <group
      position={node.position}
      ref={ref}
      rotation={[0, node.rotation[1], 0]}
      visible={showGuides}
    >
      {resolvedUrl && (
        <Suspense>
          <GuidePlane opacity={node.opacity} scale={node.scale} url={resolvedUrl} />
        </Suspense>
      )}
    </group>
  )
}

export const GuideRenderer = ({ node }: { node: GuideNode }) => {
  const showGuides = useViewer((s) => s.showGuides)
  const ref = useRef<Group>(null!)
  useRegistry(node.id, 'guide', ref)
  const resolvedUrl = useAssetUrl(node.url)

  return <GuideContent node={node} showGuides={showGuides} ref={ref} resolvedUrl={resolvedUrl} />
}

const BackgroundGuidePlane = ({
  url,
  scale,
  opacity,
  position,
  rotation,
  visible,
}: {
  url: string
  scale: number
  opacity: number
  position: [number, number, number]
  rotation: [number, number, number]
  visible: boolean
}) => {
  const { camera } = useThree()
  const groupRef = useRef<Group>(null!)
  const tex = useLoader(TextureLoader, url) as Texture

  const { width, height, material } = useMemo(() => {
    const img = tex.image as HTMLImageElement | ImageBitmap
    const w = img.width || 1
    const h = img.height || 1
    const aspect = w / h

    const planeWidth = 10 * scale
    const planeHeight = (10 / aspect) * scale

    const normalizedOpacity = opacity / 100

    const mat = new MeshBasicNodeMaterial({
      transparent: true,
      colorNode: texture(tex),
      opacityNode: float(normalizedOpacity),
      side: DoubleSide,
      depthWrite: false,
    })

    return { width: planeWidth, height: planeHeight, material: mat }
  }, [tex, scale, opacity])

  useFrame(() => {
    if (!groupRef.current) return
    // Position plane at camera position to follow the view
    groupRef.current.position.copy(camera.position)
    // Match camera rotation so plane stays in view
    groupRef.current.quaternion.copy(camera.quaternion)
  })

  return (
    <group ref={groupRef} visible={visible}>
      <mesh
        frustumCulled={false}
        material={material}
        raycast={() => {}}
        position={[position[0], position[2], -position[1] - 5]}
        rotation={[0, rotation[1], 0]}
      >
        <planeGeometry args={[width, height]} boundingBox={null} boundingSphere={null} />
      </mesh>
    </group>
  )
}

const GuidePlane = ({ url, scale, opacity }: { url: string; scale: number; opacity: number }) => {
  const tex = useLoader(TextureLoader, url) as Texture

  const { width, height, material } = useMemo(() => {
    const img = tex.image as HTMLImageElement | ImageBitmap
    const w = img.width || 1
    const h = img.height || 1
    const aspect = w / h

    // Default: 10 meters wide, height from aspect ratio
    const planeWidth = 10 * scale
    const planeHeight = (10 / aspect) * scale

    const normalizedOpacity = opacity / 100

    const mat = new MeshBasicNodeMaterial({
      transparent: true,
      colorNode: texture(tex),
      opacityNode: float(normalizedOpacity),
      side: DoubleSide,
      depthWrite: false,
    })

    return { width: planeWidth, height: planeHeight, material: mat }
  }, [tex, scale, opacity])

  return (
    <mesh
      frustumCulled={false}
      material={material}
      raycast={() => {}}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <planeGeometry args={[width, height]} boundingBox={null} boundingSphere={null} />
    </mesh>
  )
}
