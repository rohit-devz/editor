'use client'

import { useViewer } from '@pascal-app/viewer'
import { Download } from 'lucide-react'
import { useCallback } from 'react'
import { downloadFloorplanJsonForSelectedLevel } from '../../lib/export-floorplan-json'
import { cn } from '../../lib/utils'

/**
 * Viewport-fixed export control so it stays visible above toolbars, clips, and scene chrome.
 */
export function FixedFloorplanExportButton() {
  const levelId = useViewer((s) => s.selection.levelId)

  const handleClick = useCallback(() => {
    if (!downloadFloorplanJsonForSelectedLevel()) {
      console.error('Export Floorplan: no level selected')
    }
  }, [])

  return (
    <div className="pointer-events-auto fixed top-4 right-4 z-[10000]">
      <button
        aria-label="Export Floorplan (JSON)"
        className={cn(
          'flex h-10 items-center gap-2 rounded-xl border-2 border-border bg-background/95 px-3 font-semibold text-foreground text-sm shadow-lg backdrop-blur-md',
          'hover:bg-accent/70 active:scale-[0.98]',
          !levelId && 'cursor-not-allowed opacity-40',
        )}
        disabled={!levelId}
        onClick={handleClick}
        title="Export Floorplan (JSON)"
        type="button"
      >
        <Download className="h-4 w-4 shrink-0" />
        Export JSON
      </button>
    </div>
  )
}
