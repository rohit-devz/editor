'use client'

import { type AnyNode, type AnyNodeId, useScene } from '@pascal-app/core'
import { useViewer } from '@pascal-app/viewer'
import { useCallback, useMemo } from 'react'
import { PanelSection } from '../controls/panel-section'
import { SliderControl } from '../controls/slider-control'
import { PanelWrapper } from './panel-wrapper'

export function MultiSelectionPanel({ selectedIds }: { selectedIds: string[] }) {
  const updateNode = useScene((s) => s.updateNode)
  const nodes = useScene((s) => s.nodes)
  const setSelection = useViewer((s) => s.setSelection)

  if (selectedIds.length === 0) return null

  const selectedNodes = useMemo(() => {
    return selectedIds
      .map((id) => nodes[id as AnyNodeId])
      .filter((node): node is AnyNode => node !== undefined)
  }, [selectedIds, nodes])

  if (selectedNodes.length === 0) return null

  // Detect editable properties across selected nodes
  let hasPosition = false
  let hasRotation = false
  let hasScale = false
  let hasOpacity = false
  let hasWallStartEnd = false

  for (const node of selectedNodes) {
    const nodeAny = node as any
    if ('position' in nodeAny && Array.isArray(nodeAny.position)) hasPosition = true
    if ('rotation' in nodeAny && Array.isArray(nodeAny.rotation)) hasRotation = true
    if ('scale' in nodeAny && typeof nodeAny.scale === 'number') hasScale = true
    if ('opacity' in nodeAny && typeof nodeAny.opacity === 'number') hasOpacity = true
    if (nodeAny.type === 'wall' && Array.isArray(nodeAny.start) && Array.isArray(nodeAny.end)) {
      hasWallStartEnd = true
    }
  }

  // Get first node's values for display
  const firstNode = selectedNodes[0]
  if (!firstNode) return null

  const firstPosition = 'position' in firstNode && Array.isArray(firstNode.position)
    ? firstNode.position
    : [0, 0, 0]
  const firstRotation = 'rotation' in firstNode && Array.isArray(firstNode.rotation)
    ? firstNode.rotation
    : [0, 0, 0]
  const firstScale = 'scale' in firstNode && typeof firstNode.scale === 'number' ? firstNode.scale : 1
  const firstOpacity = 'opacity' in firstNode && typeof firstNode.opacity === 'number'
    ? firstNode.opacity
    : 100

  const nodeTypesCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    selectedNodes.forEach((node) => {
      counts[node.type] = (counts[node.type] || 0) + 1
    })
    return counts
  }, [selectedNodes])

  const typesList = Object.entries(nodeTypesCounts)
    .map(([type, count]) => `${count}x ${type}`)
    .join(', ')

  const handleClose = useCallback(() => {
    setSelection({})
  }, [setSelection])

  return (
    <PanelWrapper
      onClose={handleClose}
      title={typesList || `${selectedNodes.length} Objects`}
      width={300}
    >
      {hasPosition && (
        <PanelSection title="Position">
          <SliderControl
            label={
              <>
                X<sub className="ml-[1px] text-[11px] opacity-70">pos</sub>
              </>
            }
            max={50}
            min={-50}
            onChange={(value) => {
              selectedNodes.forEach((node: any) => {
                if ('position' in node && Array.isArray(node.position)) {
                  updateNode(node.id, { position: [value, node.position[1], node.position[2]] })
                }
              })
            }}
            precision={2}
            step={0.1}
            unit="m"
            value={Math.round(((firstPosition?.[0] ?? 0) * 100)) / 100}
          />
          <SliderControl
            label={
              <>
                Y<sub className="ml-[1px] text-[11px] opacity-70">pos</sub>
              </>
            }
            max={50}
            min={-50}
            onChange={(value) => {
              selectedNodes.forEach((node: any) => {
                if ('position' in node && Array.isArray(node.position)) {
                  updateNode(node.id, { position: [node.position[0], value, node.position[2]] })
                }
              })
            }}
            precision={2}
            step={0.1}
            unit="m"
            value={Math.round(((firstPosition?.[1] ?? 0) * 100)) / 100}
          />
          <SliderControl
            label={
              <>
                Z<sub className="ml-[1px] text-[11px] opacity-70">pos</sub>
              </>
            }
            max={50}
            min={-50}
            onChange={(value) => {
              selectedNodes.forEach((node: any) => {
                if ('position' in node && Array.isArray(node.position)) {
                  updateNode(node.id, { position: [node.position[0], node.position[1], value] })
                }
              })
            }}
            precision={2}
            step={0.1}
            unit="m"
            value={Math.round(((firstPosition?.[2] ?? 0) * 100)) / 100}
          />
        </PanelSection>
      )}

      {hasRotation && (
        <PanelSection title="Rotation">
          <SliderControl
            label={
              <>
                Y<sub className="ml-[1px] text-[11px] opacity-70">rot</sub>
              </>
            }
            max={180}
            min={-180}
            onChange={(degrees) => {
              const radians = (degrees * Math.PI) / 180
              selectedNodes.forEach((node: any) => {
                if ('rotation' in node && Array.isArray(node.rotation)) {
                  updateNode(node.id, { rotation: [node.rotation[0], radians, node.rotation[2]] })
                }
              })
            }}
            precision={0}
            step={1}
            unit="°"
            value={Math.round(((firstRotation?.[1] ?? 0) * 180) / Math.PI)}
          />
        </PanelSection>
      )}

      {(hasScale || hasOpacity) && (
        <PanelSection title="Scale & Opacity">
          {hasScale && (
            <SliderControl
              label={
                <>
                  Scale<sub className="ml-[1px] text-[11px] opacity-70">size</sub>
                </>
              }
              max={10}
              min={0.01}
              onChange={(value) => {
                if (value > 0) {
                  selectedNodes.forEach((node: any) => {
                    if ('scale' in node && typeof node.scale === 'number') {
                      updateNode(node.id, { scale: value })
                    }
                  })
                }
              }}
              precision={2}
              step={0.1}
              value={Math.round(firstScale * 100) / 100}
            />
          )}
          {hasOpacity && (
            <SliderControl
              label="Opacity"
              max={100}
              min={0}
              onChange={(v) => {
                selectedNodes.forEach((node: any) => {
                  if ('opacity' in node && typeof node.opacity === 'number') {
                    updateNode(node.id, { opacity: v })
                  }
                })
              }}
              precision={0}
              step={1}
              unit="%"
              value={firstOpacity}
            />
          )}
        </PanelSection>
      )}

      {hasWallStartEnd && (
        <>
          <PanelSection title="Wall Translation">
            <SliderControl
              label={
                <>
                  Move X<sub className="ml-[1px] text-[11px] opacity-70">trans</sub>
                </>
              }
              max={10}
              min={-10}
              onChange={(value) => {
                selectedNodes.forEach((node: any) => {
                  if (node.type === 'wall' && Array.isArray(node.start) && Array.isArray(node.end)) {
                    updateNode(node.id, {
                      start: [node.start[0] + value, node.start[1]],
                      end: [node.end[0] + value, node.end[1]],
                    })
                  }
                })
              }}
              precision={2}
              step={0.1}
              unit="m"
              value={0}
            />
            <SliderControl
              label={
                <>
                  Move Y<sub className="ml-[1px] text-[11px] opacity-70">trans</sub>
                </>
              }
              max={10}
              min={-10}
              onChange={(value) => {
                selectedNodes.forEach((node: any) => {
                  if (node.type === 'wall' && Array.isArray(node.start) && Array.isArray(node.end)) {
                    updateNode(node.id, {
                      start: [node.start[0], node.start[1] + value],
                      end: [node.end[0], node.end[1] + value],
                    })
                  }
                })
              }}
              precision={2}
              step={0.1}
              unit="m"
              value={0}
            />
          </PanelSection>

          <PanelSection title="Wall Start & End">
          {selectedNodes.some((node: any) => node.type === 'wall') && (
            <>
              <SliderControl
                label={
                  <>
                    Start X<sub className="ml-[1px] text-[11px] opacity-70">coord</sub>
                  </>
                }
                max={50}
                min={-50}
                onChange={(value) => {
                  selectedNodes.forEach((node: any) => {
                    if (node.type === 'wall' && Array.isArray(node.start)) {
                      updateNode(node.id, { start: [value, node.start[1]] })
                    }
                  })
                }}
                precision={2}
                step={0.1}
                unit="m"
                value={Math.round(
                  ((selectedNodes.find((n: any) => n.type === 'wall') as any)?.start?.[0] ?? 0) * 100,
                ) / 100}
              />
              <SliderControl
                label={
                  <>
                    Start Y<sub className="ml-[1px] text-[11px] opacity-70">coord</sub>
                  </>
                }
                max={50}
                min={-50}
                onChange={(value) => {
                  selectedNodes.forEach((node: any) => {
                    if (node.type === 'wall' && Array.isArray(node.start)) {
                      updateNode(node.id, { start: [node.start[0], value] })
                    }
                  })
                }}
                precision={2}
                step={0.1}
                unit="m"
                value={Math.round(
                  ((selectedNodes.find((n: any) => n.type === 'wall') as any)?.start?.[1] ?? 0) * 100,
                ) / 100}
              />
              <SliderControl
                label={
                  <>
                    End X<sub className="ml-[1px] text-[11px] opacity-70">coord</sub>
                  </>
                }
                max={50}
                min={-50}
                onChange={(value) => {
                  selectedNodes.forEach((node: any) => {
                    if (node.type === 'wall' && Array.isArray(node.end)) {
                      updateNode(node.id, { end: [value, node.end[1]] })
                    }
                  })
                }}
                precision={2}
                step={0.1}
                unit="m"
                value={Math.round(
                  ((selectedNodes.find((n: any) => n.type === 'wall') as any)?.end?.[0] ?? 0) * 100,
                ) / 100}
              />
              <SliderControl
                label={
                  <>
                    End Y<sub className="ml-[1px] text-[11px] opacity-70">coord</sub>
                  </>
                }
                max={50}
                min={-50}
                onChange={(value) => {
                  selectedNodes.forEach((node: any) => {
                    if (node.type === 'wall' && Array.isArray(node.end)) {
                      updateNode(node.id, { end: [node.end[0], value] })
                    }
                  })
                }}
                precision={2}
                step={0.1}
                unit="m"
                value={Math.round(
                  ((selectedNodes.find((n: any) => n.type === 'wall') as any)?.end?.[1] ?? 0) * 100,
                ) / 100}
              />
            </>
          )}
        </PanelSection>
        </>
      )}
    </PanelWrapper>
  )
}
