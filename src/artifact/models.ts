// Preview build only. The artifact viewer won't serve .glb files, so the placeholder
// model is bundled into JavaScript (uncompressed: no Draco decoder needed) and handed
// to <model-viewer> as a blob: URL. The real site serves .glb files normally.
import kart from './kart-placeholder.glb?inline'

let kartUrl: string | undefined

export function artifactModel(src: string): string | undefined {
  if (!src.endsWith('kart-placeholder.glb')) return undefined
  if (!kartUrl) {
    const bytes = Uint8Array.from(atob(kart.slice(kart.indexOf(',') + 1)), (c) => c.charCodeAt(0))
    kartUrl = URL.createObjectURL(new Blob([bytes], { type: 'model/gltf-binary' }))
  }
  return kartUrl
}
