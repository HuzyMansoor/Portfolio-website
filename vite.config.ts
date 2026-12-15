import { rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// `npm run build:artifact` builds a self-contained preview for the Claude artifact viewer:
// relative paths (it is served from a sub-path), an in-memory router (see src/router.tsx),
// and fonts from Google Fonts instead of bundled font files. The real site is unaffected.
const empty = fileURLToPath(new URL('./src/artifact/empty.css', import.meta.url))

const artifactHtml: Plugin = {
  name: 'artifact-html',
  // The artifact viewer won't serve .glb or .wasm files: the preview bundles its model
  // into JavaScript instead (src/artifact/models.ts), so drop the copies from /public.
  closeBundle() {
    rmSync(fileURLToPath(new URL('./dist-artifact/draco', import.meta.url)), { recursive: true, force: true })
    rmSync(fileURLToPath(new URL('./dist-artifact/media/go-kart/kart-placeholder.glb', import.meta.url)), { force: true })
  },
  transformIndexHtml: (html) =>
    html.replace(
      '</title>',
      `</title>
    <meta name="claude:search" content="A personal engineering portfolio preview. The home page welcomes visitors with a large serif name, a short intro and an interactive 3D go-kart model with an exploded view, followed by project cards and the latest build-log entries. Project pages have key facts, a specs table or tech stack, and a dated build-log timeline with photos, video and 3D models. Clean white and near-black themes with a racing-green accent." />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@100..900&family=Playfair+Display:wght@400..900&family=EB+Garamond:wght@400..800&family=JetBrains+Mono:wght@100..800&display=swap" />`,
    ),
}

export default defineConfig(({ mode }) => {
  const artifact = mode === 'artifact'
  return {
    plugins: [react(), tailwindcss(), ...(artifact ? [artifactHtml] : [])],
    base: artifact ? './' : '/',
    assetsInclude: ['**/*.glb'],
    resolve: artifact
      ? {
          alias: {
            '@fontsource-variable/inter': empty,
            '@fontsource-variable/jetbrains-mono': empty,
            '@fontsource-variable/playfair-display': empty,
            '@fontsource-variable/eb-garamond': empty,
          },
        }
      : undefined,
    build: { outDir: artifact ? 'dist-artifact' : 'dist' },
  }
})
