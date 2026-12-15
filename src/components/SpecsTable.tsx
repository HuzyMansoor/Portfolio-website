import type { Spec } from '../types'

export function SpecsTable({ specs }: { specs: Spec[] }) {
  return (
    <table className="w-full border-collapse text-sm">
      <caption className="sr-only">Specifications</caption>
      <tbody>
        {specs.map((s) => (
          <tr key={s.label} className="border-b border-line last:border-b-0">
            <th scope="row" className="py-2.5 pr-4 text-left align-top font-mono text-xs font-normal uppercase tracking-wider text-muted">
              {s.label}
            </th>
            <td className="py-2.5 text-right font-mono text-[13px] text-fg">{s.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
