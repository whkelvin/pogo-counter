import { isPokemonType, type Pokemon } from "../src/pokemon/types.ts"

type ApiType = { type: { name: string } }

type ApiForm = {
  name: string
  is_default: boolean
  pokemonformnames: { name: string; pokemon_name: string }[]
  /** Empty when the form has the same types as its Pokémon. */
  pokemonformtypes: ApiType[]
}

export type ApiPokemon = {
  is_default: boolean
  pokemon_species_id: number
  pokemontypes: ApiType[]
  pokemonforms: ApiForm[]
  pokemonspecy: { pokemonspeciesnames: { name: string }[] }
}

type Candidate = {
  id: string
  isBase: boolean
  speciesName: string
  formName: string | undefined
  types: string[]
}

function toCandidates(pokemon: ApiPokemon): Candidate[] {
  const speciesName = pokemon.pokemonspecy.pokemonspeciesnames[0]?.name
  if (!speciesName) {
    throw new Error(`Species ${pokemon.pokemon_species_id} has no English name`)
  }

  return pokemon.pokemonforms.map((form) => {
    const names = form.pokemonformnames[0]
    const apiTypes =
      form.pokemonformtypes.length > 0
        ? form.pokemonformtypes
        : pokemon.pokemontypes

    return {
      id: form.name,
      isBase: pokemon.is_default && form.is_default,
      speciesName,
      formName: names?.pokemon_name || names?.name,
      types: apiTypes.map(({ type }) => type.name),
    }
  })
}

function typeKey(types: string[]) {
  return types.toSorted().join("/")
}

function toPokemon({ id, types }: Candidate, name: string): Pokemon {
  if (types.length === 0 || !types.every(isPokemonType)) {
    throw new Error(`${id} has unexpected types: ${types.join(", ")}`)
  }
  return { id, name, types }
}

function getFormName({ id, formName, speciesName }: Candidate) {
  if (!formName) throw new Error(`${id} has no English name`)
  // Silvally's forms are only called "Type: Fire" and so on.
  if (formName.startsWith("Type: ")) {
    return `${formName.slice("Type: ".length)} ${speciesName}`
  }
  return formName
}

function isMegaOrPrimal(id: string) {
  return /-(mega|primal)(-|$)/.test(id)
}

/**
 * One entry per species, plus each form that has different types or is a Mega
 * or Primal form. Throws when entries could not be told apart by name.
 */
export function buildPokemonList(apiPokemon: ApiPokemon[]): Pokemon[] {
  const bySpecies = Map.groupBy(apiPokemon, (entry) => entry.pokemon_species_id)
  const byName = new Map<string, Pokemon>()

  function add(entry: Pokemon) {
    const existing = byName.get(entry.name)
    if (!existing) {
      byName.set(entry.name, entry)
    } else if (typeKey(existing.types) !== typeKey(entry.types)) {
      throw new Error(
        `${existing.id} and ${entry.id} are both called ${entry.name}`
      )
    }
  }

  for (const [speciesId, entries] of [...bySpecies].sort(([a], [b]) => a - b)) {
    const candidates = entries.flatMap(toCandidates)
    const base = candidates.find(({ isBase }) => isBase)
    if (!base) throw new Error(`Species ${speciesId} has no default form`)

    add(toPokemon(base, base.speciesName))

    for (const form of candidates) {
      if (form.isBase || !form.types.every(isPokemonType)) continue
      const differs = typeKey(form.types) !== typeKey(base.types)
      if (differs || isMegaOrPrimal(form.id)) {
        add(toPokemon(form, getFormName(form)))
      }
    }
  }

  return [...byName.values()]
}
