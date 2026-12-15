// Loads Google's <model-viewer> (and three.js) only when a 3D model is about to be
// shown, so pages without models never download it.
//
// The Draco decoder (for SolidWorks GLB exports with Draco compression on) is served
// from this site's own /draco/ folder instead of Google's CDN.

declare global {
  interface Window { ModelViewerElement?: Record<string, unknown> }
}

let loading: Promise<void> | null = null

export function loadModelViewer(): Promise<void> {
  loading ??= (async () => {
    window.ModelViewerElement = {
      ...(window.ModelViewerElement ?? {}),
      dracoDecoderLocation: new URL(`${import.meta.env.BASE_URL}draco/`, document.baseURI).href,
    }
    await import('@google/model-viewer')
  })().catch((e) => {
    loading = null
    throw e
  })
  return loading
}

/** The parts of the <model-viewer> element API this site uses. */
export interface ModelViewerEl extends HTMLElement {
  availableAnimations: string[]
  animationName: string | null
  duration: number
  currentTime: number
  paused: boolean
  loaded: boolean
  autoRotate: boolean
  cameraOrbit: string
  cameraTarget: string
  fieldOfView: string
  play(options?: { repetitions?: number }): void
  pause(): void
  jumpCameraToGoal(): void
  getCameraOrbit(): { theta: number; phi: number; radius: number }
  resetTurntableRotation(theta?: number): void
  toBlob(options?: { mimeType?: string; qualityArgument?: number; idealAspect?: boolean }): Promise<Blob>
}

/** The URL to give <model-viewer>. Only the artifact preview build changes it. */
export async function resolveModelSrc(src: string): Promise<string> {
  if (import.meta.env.MODE === 'artifact') {
    const { artifactModel } = await import('../artifact/models')
    return artifactModel(src) ?? src
  }
  return src
}
