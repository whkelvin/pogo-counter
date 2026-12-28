export const POKEMON_TYPES = [
  "bug",
  "dark",
  "dragon",
  "electric",
  "fairy",
  "fighting",
  "fire",
  "flying",
  "ghost",
  "grass",
  "ground",
  "ice",
  "normal",
  "poison",
  "psychic",
  "rock",
  "steel",
  "water",
] as const

export type PokemonType = (typeof POKEMON_TYPES)[number]

export type Pokemon = {
  id: string
  name: string
  /** One or two types. */
  types: PokemonType[]
}

export function isPokemonType(value: unknown): value is PokemonType {
  return POKEMON_TYPES.includes(value as PokemonType)
}

export function formatType(type: PokemonType) {
  return type.charAt(0).toUpperCase() + type.slice(1)
}
