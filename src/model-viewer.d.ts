import type { DetailedHTMLProps, HTMLAttributes } from 'react'

// Lets TSX use <model-viewer>. Attributes are passed through as-is.
declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & Record<string, unknown>
    }
  }
}
export {}
