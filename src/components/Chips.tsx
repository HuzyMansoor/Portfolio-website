export function Chips({ items, label }: { items: string[]; label: string }) {
  return (
    <ul aria-label={label} className="flex flex-wrap gap-1.5">
      {items.map((t) => (
        <li key={t} className="rounded-full border border-line px-3 py-1 text-[13px] text-fg">
          {t}
        </li>
      ))}
    </ul>
  )
}
