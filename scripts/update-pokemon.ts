// Rebuilds public/pokemon.json from PokeAPI. Run it when new Pokémon come out:
// npm run update-pokemon
import { writeFile } from "node:fs/promises"
import { resolve } from "node:path"

import { type ApiPokemon, buildPokemonList } from "./build-pokemon-list.ts"

const API_URL = "https://graphql.pokeapi.co/v1beta2"
const OUTPUT = resolve(import.meta.dirname, "../public/pokemon.json")

// Language 9 is English.
const QUERY = `{
  pokemon(order_by: { id: asc }) {
    is_default
    pokemon_species_id
    pokemontypes(order_by: { slot: asc }) { type { name } }
    pokemonforms(order_by: { id: asc }) {
      name
      is_default
      pokemonformnames(where: { language_id: { _eq: 9 } }) { name pokemon_name }
      pokemonformtypes(order_by: { slot: asc }) { type { name } }
    }
    pokemonspecy {
      pokemonspeciesnames(where: { language_id: { _eq: 9 } }) { name }
    }
  }
}`

type ApiResponse = {
  data?: { pokemon: ApiPokemon[] }
  errors?: unknown
}

const response = await fetch(API_URL, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ query: QUERY }),
})
if (!response.ok) {
  throw new Error(`PokeAPI answered with status ${response.status}`)
}

const { data, errors } = (await response.json()) as ApiResponse
if (!data || data.pokemon.length === 0) {
  throw new Error(`PokeAPI returned no Pokémon: ${JSON.stringify(errors)}`)
}

const list = buildPokemonList(data.pokemon)
// One entry per line, so that updates are easy to review.
const lines = list.map((entry) => JSON.stringify(entry)).join(",\n")
await writeFile(OUTPUT, `[\n${lines}\n]\n`)
console.log(`Wrote ${list.length} Pokémon to ${OUTPUT}`)
