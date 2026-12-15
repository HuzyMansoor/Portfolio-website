// 3D model prep in the browser (admin only; three.js loads only when a model is added).
// - STL → GLB with a neutral material, so the public viewer only ever handles GLB.
// - A poster image rendered from the model's first frame, with the same camera and
//   lighting as the public viewer.
import { loadModelViewer, type ModelViewerEl } from '../lib/modelViewer'

/** Converts an STL file (binary or ASCII) to a binary GLB with a neutral grey material. */
export async function stlToGlb(file: File): Promise<Blob> {
  const [THREE, { STLLoader }, { GLTFExporter }] = await Promise.all([
    import('three'),
    import('three/examples/jsm/loaders/STLLoader.js'),
    import('three/examples/jsm/exporters/GLTFExporter.js'),
  ])
  let geometry
  try {
    geometry = new STLLoader().parse(await file.arrayBuffer())
  } catch {
    throw new Error(`Couldn't read "${file.name}" as an STL file.`)
  }
  if (!geometry.getAttribute('position')?.count) throw new Error(`"${file.name}" has no geometry.`)
  if (!geometry.getAttribute('normal')) geometry.computeVertexNormals()
  const hasColors = !!geometry.getAttribute('color')
  const material = new THREE.MeshStandardMaterial({
    name: 'Neutral',
    color: hasColors ? 0xffffff : 0xb9bfc6,
    vertexColors: hasColors,
    metalness: 0.25,
    roughness: 0.5,
  })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.name = file.name.replace(/\.stl$/i, '')
  const scene = new THREE.Scene()
  scene.add(mesh)
  const glb = (await new GLTFExporter().parseAsync(scene, { binary: true })) as ArrayBuffer
  geometry.dispose()
  material.dispose()
  return new Blob([glb], { type: 'model/gltf-binary' })
}

/**
 * Renders a GLB with the public viewer's settings and returns a WebP (or PNG) poster
 * with a transparent background. Null if this browser can't render 3D.
 */
export async function renderPoster(model: Blob | string, cameraOrbit: string): Promise<Blob | null> {
  await loadModelViewer()
  const src = typeof model === 'string' ? model : URL.createObjectURL(model)
  // It must be on screen for <model-viewer> to render, so: full size, invisible, under everything.
  const host = document.createElement('div')
  host.setAttribute('aria-hidden', 'true')
  Object.assign(host.style, { position: 'fixed', inset: '0', width: '1200px', height: '900px', opacity: '0', pointerEvents: 'none', zIndex: '-1' })
  const el = document.createElement('model-viewer') as ModelViewerEl
  const attrs: Record<string, string> = {
    'camera-orbit': cameraOrbit, 'field-of-view': 'auto', bounds: 'tight', 'environment-image': 'neutral',
    'tone-mapping': 'neutral', exposure: '1.05', 'shadow-intensity': '0.9', 'shadow-softness': '0.85', loading: 'eager',
  }
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
  Object.assign(el.style, { width: '100%', height: '100%', background: 'transparent' })
  host.appendChild(el)
  document.body.appendChild(host)
  try {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('timeout')), 30000)
      el.addEventListener('load', () => { clearTimeout(timer); resolve() }, { once: true })
      el.addEventListener('error', () => { clearTimeout(timer); reject(new Error('load')) }, { once: true })
      el.setAttribute('src', src)
    })
    // Let the first frames (and the soft shadow) render.
    await new Promise((r) => setTimeout(r, 600))
    const webp = await el.toBlob({ mimeType: 'image/webp', qualityArgument: 0.9 })
    if (webp.type === 'image/webp' && webp.size > 0) return webp
    return await el.toBlob({ mimeType: 'image/png' })
  } catch {
    return null
  } finally {
    host.remove()
    if (typeof model !== 'string') URL.revokeObjectURL(src)
  }
}
