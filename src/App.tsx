import { useState } from "react"
import { useQuery } from "@tanstack/react-query"

import { LoadError } from "@/components/load-error"
import { PokemonDetailsSheet } from "@/components/pokemon-details-sheet"
import { PokemonList } from "@/components/pokemon-list"
import { Input } from "@/components/ui/input"
import {
  filterPokemon,
  type PokemonDetails,
  type PokemonSummary,
} from "@/lib/pokemon"

type AppProps = {
  fetchPokemonList: () => Promise<PokemonSummary[]>
  fetchPokemonDetails: (name: string) => Promise<PokemonDetails>
}

export function App({ fetchPokemonList, fetchPokemonDetails }: AppProps) {
  const [search, setSearch] = useState("")
  const [selectedName, setSelectedName] = useState<string | null>(null)
  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: ["pokemon", "list"],
    queryFn: fetchPokemonList,
  })

  return (
    <main className="mx-auto flex min-h-svh max-w-5xl flex-col gap-4 p-4 text-sm sm:p-6">
      <h1 className="text-2xl font-semibold">Pokémon</h1>
      <Input
        type="search"
        aria-label="Search Pokémon by name"
        placeholder="Search by name"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      {data ? (
        <PokemonList
          pokemon={filterPokemon(data, search)}
          onSelect={setSelectedName}
        />
      ) : isError && !isFetching ? (
        <LoadError
          message="Could not load the Pokémon list."
          onRetry={() => void refetch()}
        />
      ) : (
        <output className="block py-8 text-center">Loading Pokémon…</output>
      )}
      <PokemonDetailsSheet
        name={selectedName}
        onClose={() => setSelectedName(null)}
        fetchPokemonDetails={fetchPokemonDetails}
      />
    </main>
  )
}

export default App
