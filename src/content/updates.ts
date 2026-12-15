// Phase 1 local data. Same shape as the Phase 2 `updates` table (see src/types.ts).
// Order in this file doesn't matter: the site sorts by date, newest first.
// To try an embed, add a media item like:
//   { type: 'embed', url: 'https://www.youtube.com/watch?v=XXXXXXXXXXX', caption: '...' }
//   { type: 'embed', url: 'https://www.instagram.com/reel/XXXXXXXXX/', caption: '...' }

import type { Update } from '../types'

export const updates: Update[] = [
  // ---------------- Go-Kart Build ----------------
  {
    id: 'u-kart-1',
    project_id: 'p-go-kart',
    date: '2026-02-08', // [placeholder date]
    title: 'Frame design in CAD',
    body: `Modelled the full frame as a SolidWorks weldment before cutting any tube.

**What got done**
- Laid out the wheelbase, track width and seat position from [reference / rulebook]
- Built the frame as a 3D sketch + weldment profiles, so cut lengths come straight from the cut list
- [Add: any FEA, iterations, or problems you hit]

[Replace this with your own write-up. Keep it short: what you did, what you learned, what's next.]`,
    media: [
      { type: 'image', url: '/media/go-kart/frame-cad-1.svg', alt: 'Placeholder: top view of the frame in CAD', caption: 'Top view of the frame weldment' },
      { type: 'image', url: '/media/go-kart/frame-cad-2.svg', alt: 'Placeholder: side view of the kart in CAD', caption: 'Side view with seat and engine envelope' },
      {
        type: 'model',
        // Placeholder model. Replace with your SolidWorks export (see README: "Exporting from SolidWorks").
        url: '/media/go-kart/kart-placeholder.glb',
        poster_url: '/media/go-kart/kart-placeholder-poster.webp',
        alt: 'Placeholder 3D model of a go-kart: frame, wheels, seat, steering and engine',
        part_name: 'Full assembly (placeholder)',
        caption: 'Placeholder model: drag to rotate, then play the exploded view',
      },
    ],
    published: true,
  },
  {
    id: 'u-kart-2',
    project_id: 'p-go-kart',
    date: '2026-03-21', // [placeholder date]
    title: 'Sourcing parts',
    body: `Turned the CAD into a parts list and started buying.

| Part | Source | Cost |
| --- | --- | --- |
| [Engine] | [Supplier] | [$] |
| [Axle + bearings] | [Supplier] | [$] |
| [Steel tube] | [Supplier] | [$] |

[Replace with what you actually sourced, what you salvaged, and how you stayed on budget.]`,
    media: [
      { type: 'image', url: '/media/go-kart/parts-1.svg', alt: 'Placeholder: parts laid out on a workbench', caption: 'First batch of parts' },
      { type: 'image', url: '/media/go-kart/parts-2.svg', alt: 'Placeholder: the engine before installation' },
    ],
    published: true,
  },
  {
    id: 'u-kart-3',
    project_id: 'p-go-kart',
    date: '2026-05-02', // [placeholder date]
    title: 'Chassis assembly',
    body: `Tacked the frame together on a jig, checked it against the CAD, then fully welded it.

1. Cut and notched tubes from the cut list
2. Tacked everything on a flat jig
3. Checked diagonals before final welds

[Replace with your own notes: what went wrong, what you fixed, what's next.]`,
    media: [
      { type: 'image', url: '/media/go-kart/chassis-1.svg', alt: 'Placeholder: chassis tacked together on a jig', caption: 'Tacked on the jig' },
      { type: 'video', url: '/media/go-kart/weld-placeholder.mp4', poster_url: '/media/go-kart/weld-poster.svg', alt: 'Placeholder video clip', caption: 'Short clip (placeholder video)' },
      { type: 'image', url: '/media/go-kart/chassis-2.svg', alt: 'Placeholder: welded chassis with the rear axle fitted', caption: 'Rear axle fitted' },
    ],
    published: true,
  },

  // ---------------- Sample digital project (delete with the project) ----------------
  {
    id: 'u-sample-1',
    project_id: 'p-sample-digital',
    date: '2025-09-14',
    title: 'First working prototype',
    body: `Sample update. Markdown works here: **bold**, \`inline code\`, [links](https://example.com) and lists.

- Set up the project and database schema
- Built the inventory list view`,
    media: [{ type: 'image', url: '/media/sample/screen-1.svg', alt: 'Placeholder: wireframe of the inventory screen', caption: 'Inventory list view' }],
    published: true,
  },
  {
    id: 'u-sample-2',
    project_id: 'p-sample-digital',
    date: '2025-11-30',
    title: 'Launched v1',
    body: 'Sample update with a short screen recording. Videos play inline, muted, with controls.',
    media: [{ type: 'video', url: '/media/sample/demo-placeholder.mp4', poster_url: '/media/sample/demo-poster.svg', caption: 'Demo recording (placeholder)' }],
    published: true,
  },
]
