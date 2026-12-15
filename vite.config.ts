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
  transformIndexHtml: (html) =>
    html.replace(
      '</title>',
      `</title>
    <meta name="claude:search" content="A personal engineering portfolio preview with a filterable grid of physical and digital projects. Each project page has a role summary, a specs table or tech stack, and a dated build-log timeline with photos, video and a 3D model placeholder. Clean typographic design with monospace labels, an orange accent and a dark and light theme toggle." />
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
