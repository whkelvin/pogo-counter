import type { PokemonDetails, PokemonSummary } from "@/lib/pokemon"

const BASE_URL = "https://pokeapi.co/api/v2/pokemon"

// PokeAPI pages its results. This is far above the total, so one request
// returns them all, including Pokemon added later.
const LIST_LIMIT = 100_000

// Alternate forms, such as "charizard-mega-x", have IDs from 10001 up.
const FIRST_FORM_ID = 10_001

// Only the fields the app reads.
type ListResponse = {
  results: { name: string; url: string }[]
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

/** Reads the ID from a URL like "https://pokeapi.co/api/v2/pokemon/25/". */
function getId(url: string) {
  return Number(url.split("/").filter(Boolean).at(-1))
}

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`PokeAPI responded with ${response.status} for ${url}`)
  }

  return response.json()
}

/** Loads every Pokemon once, leaving out alternate forms. */
export async function fetchPokemonList(): Promise<PokemonSummary[]> {
  const { results } = await getJson<ListResponse>(
    `${BASE_URL}?limit=${LIST_LIMIT}`
  )

  return results
    .filter(({ url }) => getId(url) < FIRST_FORM_ID)
    .map(({ name }) => ({ name }))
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
