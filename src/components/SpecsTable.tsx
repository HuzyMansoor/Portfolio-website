import type { Spec } from '../types'

export function SpecsTable({ specs }: { specs: Spec[] }) {
  return (
    <table className="w-full border-collapse text-sm">
      <caption className="sr-only">Specifications</caption>
      <tbody>
        {specs.map((s) => (
          <tr key={s.label} className="border-b border-line last:border-b-0">
            <th scope="row" className="py-3 pr-4 text-left align-top font-normal text-muted">
              {s.label}
            </th>
            <td className="data py-3 text-right text-fg">{s.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
