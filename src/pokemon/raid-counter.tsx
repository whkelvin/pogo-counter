import { useState } from "react"
import { useQuery } from "@tanstack/react-query"

import { Button } from "@/components/ui/button"
import { PokemonDetails } from "./pokemon-details.tsx"
import { PokemonSearch } from "./pokemon-search.tsx"
import type { Pokemon } from "./types.ts"

type RaidCounterProps = { loadPokemon: () => Promise<Pokemon[]> }

export function RaidCounter({ loadPokemon }: RaidCounterProps) {
  const [selected, setSelected] = useState<Pokemon | null>(null)
  const { data, isFetching, refetch } = useQuery({
    queryKey: ["pokemon"],
    queryFn: loadPokemon,
    staleTime: Infinity,
    retry: 1,
    // The default pauses while offline, and then retrying would do nothing.
    networkMode: "always",
  })

  if (!data) {
    if (isFetching) {
      return (
        <output className="block text-sm text-muted-foreground">
          Loading Pokémon…
        </output>
      )
    }

    return (
      <div role="alert" className="flex flex-col items-start gap-3 text-sm">
        <p>Pokémon could not be loaded. Check your connection and try again.</p>
        <Button onClick={() => refetch()}>Try again</Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <PokemonSearch pokemon={data} onSelect={setSelected} />
      {/* Always present, so that screen readers announce a new selection. */}
      <div aria-live="polite" aria-atomic="true">
        {selected && <PokemonDetails pokemon={selected} />}
      </div>
    </div>
  )
}
