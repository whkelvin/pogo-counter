import type { PokemonDetails, PokemonSummary } from "@/lib/pokemon"

const BASE_URL = "https://pokeapi.co/api/v2/pokemon"

// Only the fields the app reads.
type ListResponse = {
  results: { name: string }[]
}

type DetailsResponse = {
  name: string
  types: { type: { name: string } }[]
  sprites: {
    front_default: string | null
    other?: {
      "official-artwork"?: { front_default: string | null }
    }
  }
}

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`PokeAPI responded with ${response.status} for ${url}`)
  }

  return response.json()
}

export async function fetchPokemonList(): Promise<PokemonSummary[]> {
  const { results } = await getJson<ListResponse>(`${BASE_URL}?limit=151`)

  return results.map(({ name }) => ({ name }))
}

export async function fetchPokemonDetails(
  name: string
): Promise<PokemonDetails> {
  const details = await getJson<DetailsResponse>(
    `${BASE_URL}/${encodeURIComponent(name)}`
  )

  return {
    name: details.name,
    types: details.types.map(({ type }) => type.name),
    imageUrl:
      details.sprites.other?.["official-artwork"]?.front_default ??
      details.sprites.front_default,
  }
}
