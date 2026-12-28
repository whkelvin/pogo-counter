export type PokemonSummary = {
  /** The name PokeAPI uses, such as "mr-mime". */
  name: string
}

export type PokemonDetails = {
  name: string
  types: string[]
  imageUrl: string | null
}

export function formatPokemonName(name: string) {
  return name
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

function toSearchText(text: string) {
  return text.replaceAll("-", " ").trim().toLowerCase()
}

export function filterPokemon(pokemon: PokemonSummary[], query: string) {
  const searchText = toSearchText(query)

  return pokemon.filter(({ name }) => toSearchText(name).includes(searchText))
}
