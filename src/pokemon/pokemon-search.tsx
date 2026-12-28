import { useState } from "react"

import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { searchPokemon } from "./search-pokemon.ts"
import type { Pokemon } from "./types.ts"

const MAX_RESULTS = 50

function describeResults(query: string, count: number) {
  if (query.trim() === "") return ""
  if (count === 0) return `No Pokémon match “${query.trim()}”.`
  if (count > MAX_RESULTS) {
    return `Showing ${MAX_RESULTS} of ${count}, keep typing to narrow down.`
  }
  return count === 1 ? "1 match" : `${count} matches`
}

type PokemonSearchProps = {
  pokemon: Pokemon[]
  onSelect: (pokemon: Pokemon) => void
}

export function PokemonSearch({ pokemon, onSelect }: PokemonSearchProps) {
  const [query, setQuery] = useState("")
  const matches = searchPokemon(pokemon, query)

  function select(entry: Pokemon) {
    onSelect(entry)
    setQuery("")
  }

  return (
    <div className="flex flex-col gap-2">
      <Command
        label="Search Pokémon"
        shouldFilter={false}
        className="h-auto border"
      >
        <CommandInput
          value={query}
          onValueChange={setQuery}
          placeholder="Search Pokémon, e.g. Charizard"
        />
        <CommandList label="Matching Pokémon">
          {matches.length > 0 && (
            <CommandGroup>
              {matches.slice(0, MAX_RESULTS).map((entry) => (
                <CommandItem
                  key={entry.id}
                  value={entry.id}
                  onSelect={() => select(entry)}
                >
                  {entry.name}
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </Command>
      <output className="block min-h-5 px-1 text-sm wrap-anywhere text-muted-foreground">
        {describeResults(query, matches.length)}
      </output>
    </div>
  )
}
