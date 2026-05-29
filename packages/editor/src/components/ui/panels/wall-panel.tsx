'use client'

import {
  type AnyNode,
  type AnyNodeId,
  getClampedWallCurveOffset,
  getMaxWallCurveOffset,
  getWallCurveLength,
  normalizeWallCurveOffset,
  useScene,
  type WallNode,
} from '@pascal-app/core'
import { useViewer } from '@pascal-app/viewer'
import { Move, Spline } from 'lucide-react'
import { useCallback, useState } from 'react'
import { sfxEmitter } from '../../../lib/sfx-bus'
import useEditor from '../../../store/use-editor'
import { ActionButton, ActionGroup } from '../controls/action-button'
import { PanelSection } from '../controls/panel-section'
import { SliderControl } from '../controls/slider-control'
import { PanelWrapper } from './panel-wrapper'

const DEG_TO_RAD = Math.PI / 180
const RAD_TO_DEG = 180 / Math.PI
const METERS_TO_FEET = 3.28084
const FEET_TO_METERS = 1 / METERS_TO_FEET

export function WallPanel() {
  const [lengthUnit, setLengthUnit] = useState<'m' | 'ft'>('m')
  const selectedId = useViewer((s) => s.selection.selectedIds[0])
  const setSelection = useViewer((s) => s.setSelection)
  const updateNode = useScene((s) => s.updateNode)
  const setMovingNode = useEditor((s) => s.setMovingNode)
  const setCurvingWall = useEditor((s) => s.setCurvingWall)

  const node = useScene((s) =>
    selectedId ? (s.nodes[selectedId as AnyNode['id']] as WallNode | undefined) : undefined,
  )

  // Boolean selector — re-renders only when this specific wall's child
  // composition crosses the "has a door/window/wall-item" threshold.
  const hasWallChildrenBlockingCurve = useScene((s) => {
    if (!node) return false
    return (node.children ?? []).some((childId) => {
      const child = s.nodes[childId as AnyNodeId]
      if (!child) return false
      if (child.type === 'door' || child.type === 'window') return true
      if (child.type === 'item') {
        const attachTo = child.asset?.attachTo
        return attachTo === 'wall' || attachTo === 'wall-side'
      }
      return false
    })
  })

  const handleUpdate = useCallback(
    (updates: Partial<WallNode>) => {
      if (!selectedId) return
      updateNode(selectedId as AnyNode['id'], updates)
      useScene.getState().dirtyNodes.add(selectedId as AnyNodeId)
    },
    [selectedId, updateNode],
  )

  const handleUpdateLength = useCallback(
    (newLength: number) => {
      if (!node || newLength <= 0) return

      const lengthInMeters = lengthUnit === 'ft' ? newLength * FEET_TO_METERS : newLength

      const dx = node.end[0] - node.start[0]
      const dz = node.end[1] - node.start[1]
      const currentLength = Math.sqrt(dx * dx + dz * dz)

      if (currentLength === 0) return

      const dirX = dx / currentLength
      const dirZ = dz / currentLength

      const newEnd: [number, number] = [
        node.start[0] + dirX * lengthInMeters,
        node.start[1] + dirZ * lengthInMeters,
      ]

      handleUpdate({ end: newEnd })
    },
    [node, handleUpdate, lengthUnit],
  )

  const handleUpdateRotation = useCallback(
    (angleInDegrees: number) => {
      if (!node) return

      const dx = node.end[0] - node.start[0]
      const dz = node.end[1] - node.start[1]
      const currentLength = Math.sqrt(dx * dx + dz * dz)

      if (currentLength === 0) return

      const angleInRadians = angleInDegrees * DEG_TO_RAD
      const newEnd: [number, number] = [
        node.start[0] + Math.cos(angleInRadians) * currentLength,
        node.start[1] + Math.sin(angleInRadians) * currentLength,
      ]

      handleUpdate({ end: newEnd })
    },
    [node, handleUpdate],
  )

  const handleUpdatePositionX = useCallback(
    (newX: number) => {
      if (!node) return
      handleUpdate({ start: [newX, node.start[1]] })
    },
    [node, handleUpdate],
  )

  const handleUpdatePositionZ = useCallback(
    (newZ: number) => {
      if (!node) return
      handleUpdate({ start: [node.start[0], newZ] })
    },
    [node, handleUpdate],
  )

  const handleClose = useCallback(() => {
    setSelection({ selectedIds: [] })
  }, [setSelection])

  const handleMove = useCallback(() => {
    if (!node) return
    sfxEmitter.emit('sfx:item-pick')
    setMovingNode(node)
    setSelection({ selectedIds: [] })
  }, [node, setMovingNode, setSelection])

  const handleCurve = useCallback(() => {
    if (!node) return
    sfxEmitter.emit('sfx:item-pick')
    setCurvingWall(node)
    setSelection({ selectedIds: [] })
  }, [node, setCurvingWall, setSelection])

  const handleUpdateOpacity = useCallback(
    (newOpacity: number) => {
      handleUpdate({ opacity: Math.max(0, Math.min(100, newOpacity)) })
    },
    [handleUpdate],
  )

  if (!(node && node.type === 'wall' && selectedId)) return null

  const dx = node.end[0] - node.start[0]
  const dz = node.end[1] - node.start[1]
  const length = getWallCurveLength(node)
  const rotationInRadians = Math.atan2(dz, dx)
  const rotationInDegrees = rotationInRadians * RAD_TO_DEG

  const height = node.height ?? 2.5
  const thickness = node.thickness ?? 0.1
  const curveOffset = getClampedWallCurveOffset(node)
  const maxCurveOffset = getMaxWallCurveOffset(node)
  const posX = Math.round(node.start[0] * 100) / 100
  const posZ = Math.round(node.start[1] * 100) / 100

  return (
    <PanelWrapper
      icon="/icons/wall.png"
      onClose={handleClose}
      title={node.name || 'Wall'}
      width={280}
    >
      <PanelSection title="Dimensions">
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <SliderControl
              label="Length"
              max={lengthUnit === 'ft' ? 65.6 : 20}
              min={0.1}
              onChange={handleUpdateLength}
              precision={2}
              step={lengthUnit === 'ft' ? 0.03 : 0.01}
              unit={lengthUnit}
              value={lengthUnit === 'ft' ? length * METERS_TO_FEET : length}
            />
          </div>
          <button
            onClick={() => setLengthUnit(lengthUnit === 'm' ? 'ft' : 'm')}
            className="mb-0.5 shrink-0 rounded px-1.5 py-1 text-xs font-mono hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground"
            title={`Switch to ${lengthUnit === 'm' ? 'feet' : 'meters'}`}
          >
            {lengthUnit === 'm' ? 'ft' : 'm'}
          </button>
        </div>
        <SliderControl
          label="Height"
          max={6}
          min={0.1}
          onChange={(v) => handleUpdate({ height: Math.max(0.1, v) })}
          precision={2}
          step={0.1}
          unit="m"
          value={Math.round(height * 100) / 100}
        />
        <SliderControl
          label="Thickness"
          max={1}
          min={0.05}
          onChange={(v) => handleUpdate({ thickness: Math.max(0.05, v) })}
          precision={3}
          step={0.01}
          unit="m"
          value={Math.round(thickness * 1000) / 1000}
        />
        {!hasWallChildrenBlockingCurve && (
          <SliderControl
            label="Curve"
            max={Math.max(0.01, maxCurveOffset)}
            min={-Math.max(0.01, maxCurveOffset)}
            onChange={(v) => handleUpdate({ curveOffset: normalizeWallCurveOffset(node, v) })}
            precision={2}
            step={0.1}
            unit="m"
            value={Math.round(curveOffset * 100) / 100}
          />
        )}
      </PanelSection>

      <PanelSection title="Position">
        <SliderControl
          label="X"
          max={50}
          min={-50}
          onChange={handleUpdatePositionX}
          precision={2}
          step={0.1}
          unit="m"
          value={posX}
        />
        <SliderControl
          label="Z"
          max={50}
          min={-50}
          onChange={handleUpdatePositionZ}
          precision={2}
          step={0.1}
          unit="m"
          value={posZ}
        />
      </PanelSection>

      <PanelSection title="Rotation">
        <SliderControl
          label="Angle"
          max={360}
          min={0}
          onChange={handleUpdateRotation}
          precision={1}
          step={1}
          unit="°"
          value={rotationInDegrees < 0 ? rotationInDegrees + 360 : rotationInDegrees}
        />
      </PanelSection>

      <PanelSection title="Opacity">
        <SliderControl
          label="Opacity"
          max={100}
          min={0}
          onChange={handleUpdateOpacity}
          precision={0}
          step={1}
          unit="%"
          value={node.opacity ?? 100}
        />
      </PanelSection>

      <PanelSection title="Actions">
        <ActionGroup>
          <ActionButton icon={<Move className="h-3.5 w-3.5" />} label="Move" onClick={handleMove} />
          {!hasWallChildrenBlockingCurve && (
            <ActionButton
              icon={<Spline className="h-3.5 w-3.5" />}
              label="Curve"
              onClick={handleCurve}
            />
          )}
        </ActionGroup>
      </PanelSection>
    </PanelWrapper>
  )
}
