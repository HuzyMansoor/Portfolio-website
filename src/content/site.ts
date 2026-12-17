// Your personal details, used across the site. Edit here, not in the components.

export const site = {
  name: 'Huzayfah Mansoor',
  intro:
    'I study and build with AI, making apps, websites and SaaS products. ' +
    'This is where I document every project, from code to a go-kart built from scratch with friends.',
  /**
   * The 3D model on the home page. Put a GLB in public/media/ (see README: "Exporting
   * from SolidWorks") and point `src` at it. `poster` is the still image shown while it
   * loads: a transparent PNG/WebP screenshot of the same view works best.
   * Set `placeholder: false` once it's your real CAD.
   */
  heroModel: {
    src: '/media/go-kart/kart-placeholder.glb',
    poster: '/media/go-kart/kart-placeholder-poster.webp',
    alt: '3D model of the go-kart: frame, wheels, seat, steering and engine. Drag to rotate.',
    label: 'Go-kart build',
    projectSlug: 'go-kart',
    placeholder: true,
  },
  /**
   * Your photo on the About page: put a JPG/WebP in public/media/ and set e.g.
   * portrait: '/media/me.webp'. Until then the page shows your initials instead.
   */
  portrait: '' as string,
  portraitAlt: 'Huzayfah Mansoor',
  bio: [
    '[Two or three sentences about you: where you are, what you are studying or aiming for, and what you like to build.]',
    '[One sentence on how you work: e.g. design it in CAD first, build it, document every step.]',
  ],
  // icon: 'cad' | 'fabrication' | 'electrical' | 'software'
  skills: [
    { group: 'CAD & design', icon: 'cad', items: ['SolidWorks', '[Add more]'] },
    { group: 'Fabrication', icon: 'fabrication', items: ['Welding', 'Assembly', 'Vertical mill & lathe (3 yrs)', 'Soldering'] },
    { group: 'Electrical & mechanical', icon: 'electrical', items: ['Wiring', 'Small engines', '[Add more]'] },
    { group: 'Software', icon: 'software', items: ['Java', 'Arduino'] },
  ],
  contact: [
    { label: 'Email', value: 'huzayfahmansoor@gmail.com', href: 'mailto:huzayfahmansoor@gmail.com' },
    { label: 'GitHub', value: '[github.com/you]', href: 'https://github.com/' },
    { label: 'LinkedIn', value: '[linkedin.com/in/you]', href: 'https://www.linkedin.com/' },
  ],
}
