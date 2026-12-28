import { Badge } from "@/components/ui/badge"
import { getCounters } from "./type-chart.ts"
import { formatType, type Pokemon } from "./types.ts"

function formatMultiplier(multiplier: number) {
  return `${Number(multiplier.toFixed(2))}x`
}

export function PokemonDetails({ pokemon }: { pokemon: Pokemon }) {
  return (
    <article className="flex flex-col gap-6 rounded-xl border p-4">
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-medium">{pokemon.name}</h2>
        <ul aria-label="Types" className="flex flex-wrap gap-2">
          {pokemon.types.map((type) => (
            <li key={type}>
              <Badge variant="secondary">{formatType(type)}</Badge>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-medium">Countered by</h3>
        <ul aria-label="Counters" className="flex flex-col divide-y">
          {getCounters(pokemon.types).map(({ type, multiplier }) => (
            <li key={type} className="flex items-center justify-between py-2">
              <Badge variant="outline">{formatType(type)}</Badge>{" "}
              <span className="text-sm tabular-nums">
                {formatMultiplier(multiplier)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}
