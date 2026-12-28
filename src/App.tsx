import { RaidCounter } from "@/pokemon/raid-counter"
import type { Pokemon } from "@/pokemon/types"

type AppProps = { loadPokemon: () => Promise<Pokemon[]> }

export function App({ loadPokemon }: AppProps) {
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-md flex-col gap-6 p-4 sm:py-10">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-medium">Raid boss counter</h1>
        <p className="text-sm text-muted-foreground">
          Find a Pokémon to see its type and the attack types that counter it in
          Pokémon GO.
        </p>
      </header>
      <RaidCounter loadPokemon={loadPokemon} />
    </main>
  )
}

export default App
