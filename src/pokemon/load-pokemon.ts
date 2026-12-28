import { isPokemonType, type Pokemon } from "./types.ts"

function isPokemon(value: unknown): value is Pokemon {
  if (typeof value !== "object" || value === null) return false

  const { id, name, types } = value as Record<string, unknown>
  return (
    typeof id === "string" &&
    typeof name === "string" &&
    Array.isArray(types) &&
    (types.length === 1 || types.length === 2) &&
    types.every(isPokemonType)
  )
}

export function createLoadPokemon(
  fetchFile: (url: string) => Promise<Response>
) {
  return async function loadPokemon(): Promise<Pokemon[]> {
    const response = await fetchFile("/pokemon.json")
    if (!response.ok) {
      throw new Error(`Loading Pokémon failed with status ${response.status}`)
    }

    const body: unknown = await response.json()
    if (!Array.isArray(body) || body.length === 0 || !body.every(isPokemon)) {
      throw new Error("The Pokémon list is not valid")
    }

    return body
  }
}
