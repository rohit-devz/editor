'use client'

import { Editor, type SidebarTab, ViewerToolbarLeft, ViewerToolbarRight, useUploadStore } from '@pascal-app/editor'
import { GuideNode, saveAsset, ScanNode, useScene } from '@pascal-app/core'
import Link from 'next/link'
import { useEffect } from 'react'

if (typeof window !== 'undefined') {
  console.warn('[page.tsx] MODULE LOADED - THIS IS THE HOME PAGE')
}

const SIDEBAR_TABS: (SidebarTab & { component: React.ComponentType })[] = [
  {
    id: 'site',
    label: 'Scene',
    component: () => null, // Built-in SitePanel handles this
  },
]

const PROJECT_ID = 'local-editor'

export default function Home() {
  console.log('[Home component] Rendering')
  useEffect(() => {
    console.log('[Home] Registering upload handler')
    const handler = async (_projectId: string, levelId: string, file: File, type: 'scan' | 'guide') => {
      console.log('[Home] Upload handler called', { levelId, fileName: file.name, type })
      const store = useUploadStore.getState()
      store.startUpload(levelId, type, file.name)
      try {
        console.log('[Home] Starting file save to IndexedDB')
        store.setStatus(levelId, 'uploading')
        const assetUrl = await saveAsset(file)
        console.log('[Home] Asset saved:', { assetUrl, fileSize: file.size })
        store.setProgress(levelId, 100)
        store.setStatus(levelId, 'confirming')

        if (type === 'guide') {
          console.log('[Home] Creating guide node with URL:', assetUrl)
          const guide = GuideNode.parse({ url: assetUrl, opacity: 100 })
          console.log('[Home] Parsed guide node:', { id: guide.id, url: guide.url, opacity: guide.opacity })
          const scene = useScene.getState()
          console.log('[Home] Scene state keys:', Object.keys(scene).slice(0, 5))
          scene.createNode(guide, levelId as any)
          console.log('[Home] Guide node created and added to scene')
        } else {
          console.log('[Home] Creating scan node with URL:', assetUrl)
          const scan = ScanNode.parse({ url: assetUrl })
          const scene = useScene.getState()
          scene.createNode(scan, levelId as any)
          console.log('[Home] Scan node created and added to scene')
        }

        store.setResult(levelId, assetUrl)
        console.log('[Home] Upload complete')
      } catch (err) {
        console.error('[Home] Upload error:', err)
        store.setError(levelId, err instanceof Error ? err.message : 'Upload failed')
      }
    }
    useUploadStore.getState().registerUploadHandler(handler)
    console.log('[Home] Handler registered')
    return () => {
      console.log('[Home] Unregistering upload handler')
      useUploadStore.getState().unregisterUploadHandler()
    }
  }, [])

  return (
    <div className="relative h-screen w-screen">
      {PROJECT_ID === 'local-editor' && (
        <div className="pointer-events-none absolute top-3 left-1/2 z-40 -translate-x-1/2">
          <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-border/60 bg-background/90 px-4 py-1.5 text-xs shadow-sm backdrop-blur">
            <span className="text-muted-foreground">Local editor — scenes are not saved.</span>
            <Link className="font-medium text-foreground hover:underline" href="/scenes">
              Open recent scenes
            </Link>
            <span aria-hidden className="text-muted-foreground">
              ·
            </span>
            <Link className="font-medium text-foreground hover:underline" href="/scenes">
              Create new
            </Link>
          </div>
        </div>
      )}
      <Editor
        layoutVersion="v2"
        projectId={PROJECT_ID}
        sitePanelProps={{
          projectId: PROJECT_ID,
        }}
        sidebarTabs={SIDEBAR_TABS}
        viewerToolbarLeft={<ViewerToolbarLeft />}
        viewerToolbarRight={<ViewerToolbarRight />}
      />
    </div>
  )
}
