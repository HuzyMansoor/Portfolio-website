export function Chips({ items, label }: { items: string[]; label: string }) {
  return (
    <ul aria-label={label} className="flex flex-wrap gap-1.5">
      {items.map((t) => (
        <li key={t} className="rounded-sm border border-line px-2 py-1 font-mono text-xs text-fg">
          {t}
        </li>
      ))}
    </ul>
  )
}
