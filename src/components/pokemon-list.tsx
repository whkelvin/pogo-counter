import { Button } from "@/components/ui/button"
import { formatPokemonName, type PokemonSummary } from "@/lib/pokemon"

type PokemonListProps = {
  pokemon: PokemonSummary[]
  onSelect: (name: string) => void
}

export function PokemonList({ pokemon, onSelect }: PokemonListProps) {
  if (pokemon.length === 0) {
    return (
      <p className="py-8 text-center text-muted-foreground">
        No Pokémon match your search.
      </p>
    )
  }

  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
      {pokemon.map(({ name }) => (
        <li key={name}>
          <Button
            variant="outline"
            className="h-full min-h-12 w-full py-2 whitespace-normal"
            onClick={() => onSelect(name)}
          >
            <span className="min-w-0 wrap-break-word">
              {formatPokemonName(name)}
            </span>
          </Button>
        </li>
      ))}
    </ul>
  )
}
