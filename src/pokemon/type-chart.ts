import { POKEMON_TYPES, type PokemonType } from "./types.ts"

export type Counter = { type: PokemonType; multiplier: number }

type Matchups = {
  superEffective: PokemonType[]
  resisted: PokemonType[]
  doubleResisted?: PokemonType[]
}

/** How each attacking type does against defending types in Pokémon GO. */
const TYPE_CHART: Record<PokemonType, Matchups> = {
  bug: {
    superEffective: ["dark", "grass", "psychic"],
    resisted: [
      "fairy",
      "fighting",
      "fire",
      "flying",
      "ghost",
      "poison",
      "steel",
    ],
  },
  dark: {
    superEffective: ["ghost", "psychic"],
    resisted: ["dark", "fairy", "fighting"],
  },
  dragon: {
    superEffective: ["dragon"],
    resisted: ["steel"],
    doubleResisted: ["fairy"],
  },
  electric: {
    superEffective: ["flying", "water"],
    resisted: ["dragon", "electric", "grass"],
    doubleResisted: ["ground"],
  },
  fairy: {
    superEffective: ["dark", "dragon", "fighting"],
    resisted: ["fire", "poison", "steel"],
  },
  fighting: {
    superEffective: ["dark", "ice", "normal", "rock", "steel"],
    resisted: ["bug", "fairy", "flying", "poison", "psychic"],
    doubleResisted: ["ghost"],
  },
  fire: {
    superEffective: ["bug", "grass", "ice", "steel"],
    resisted: ["dragon", "fire", "rock", "water"],
  },
  flying: {
    superEffective: ["bug", "fighting", "grass"],
    resisted: ["electric", "rock", "steel"],
  },
  ghost: {
    superEffective: ["ghost", "psychic"],
    resisted: ["dark"],
    doubleResisted: ["normal"],
  },
  grass: {
    superEffective: ["ground", "rock", "water"],
    resisted: ["bug", "dragon", "fire", "flying", "grass", "poison", "steel"],
  },
  ground: {
    superEffective: ["electric", "fire", "poison", "rock", "steel"],
    resisted: ["bug", "grass"],
    doubleResisted: ["flying"],
  },
  ice: {
    superEffective: ["dragon", "flying", "grass", "ground"],
    resisted: ["fire", "ice", "steel", "water"],
  },
  normal: {
    superEffective: [],
    resisted: ["rock", "steel"],
    doubleResisted: ["ghost"],
  },
  poison: {
    superEffective: ["fairy", "grass"],
    resisted: ["ghost", "ground", "poison", "rock"],
    doubleResisted: ["steel"],
  },
  psychic: {
    superEffective: ["fighting", "poison"],
    resisted: ["psychic", "steel"],
    doubleResisted: ["dark"],
  },
  rock: {
    superEffective: ["bug", "fire", "flying", "ice"],
    resisted: ["fighting", "ground", "steel"],
  },
  steel: {
    superEffective: ["fairy", "ice", "rock"],
    resisted: ["electric", "fire", "steel", "water"],
  },
  water: {
    superEffective: ["fire", "ground", "rock"],
    resisted: ["dragon", "grass", "water"],
  },
}

const STEP_MULTIPLIER = 1.6

/**
 * Effectiveness in whole steps, each worth a factor of 1.6. Adding steps
 * avoids the rounding errors of multiplying decimals.
 */
function getSteps(attacker: PokemonType, defender: PokemonType) {
  const { superEffective, resisted, doubleResisted } = TYPE_CHART[attacker]

  if (superEffective.includes(defender)) return 1
  if (resisted.includes(defender)) return -1
  if (doubleResisted?.includes(defender)) return -2
  return 0
}

/**
 * The attacking types that deal more than normal damage to a Pokémon with the
 * given types, strongest first and then in alphabetical order.
 */
export function getCounters(types: PokemonType[]): Counter[] {
  return POKEMON_TYPES.map((type) => ({
    type,
    steps: types.reduce((sum, defender) => sum + getSteps(type, defender), 0),
  }))
    .filter(({ steps }) => steps > 0)
    .sort((a, b) => b.steps - a.steps || a.type.localeCompare(b.type))
    .map(({ type, steps }) => ({ type, multiplier: STEP_MULTIPLIER ** steps }))
}
