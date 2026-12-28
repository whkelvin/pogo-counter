import { expect, test } from "vitest"

import { type ApiPokemon, buildPokemonList } from "./build-pokemon-list.ts"

type Form = { id: string; name?: string; types?: string[]; isDefault?: boolean }

function toApiTypes(types: string[] = []) {
  return types.map((name) => ({ type: { name } }))
}

function apiPokemon(
  speciesId: number,
  speciesName: string,
  types: string[],
  forms: Form[],
  isDefault = true
): ApiPokemon {
  return {
    is_default: isDefault,
    pokemon_species_id: speciesId,
    pokemontypes: toApiTypes(types),
    pokemonforms: forms.map((form) => ({
      name: form.id,
      is_default: form.isDefault ?? true,
      pokemonformnames: form.name
        ? [{ name: form.name, pokemon_name: form.name }]
        : [],
      pokemonformtypes: toApiTypes(form.types),
    })),
    pokemonspecy: { pokemonspeciesnames: [{ name: speciesName }] },
  }
}

const raichu = apiPokemon(26, "Raichu", ["electric"], [{ id: "raichu" }])

function raichuForm(form: Form, types: string[]) {
  return apiPokemon(26, "Raichu", types, [form], false)
}

test("adds forms with different types, after their base species", () => {
  const list = buildPokemonList([
    apiPokemon(27, "Sandshrew", ["ground"], [{ id: "sandshrew" }]),
    raichu,
    raichuForm({ id: "raichu-alola", name: "Alolan Raichu" }, [
      "electric",
      "psychic",
    ]),
  ])

  expect(list).toEqual([
    { id: "raichu", name: "Raichu", types: ["electric"] },
    {
      id: "raichu-alola",
      name: "Alolan Raichu",
      types: ["electric", "psychic"],
    },
    { id: "sandshrew", name: "Sandshrew", types: ["ground"] },
  ])
})

test("adds same-type forms only when they are Mega or Primal", () => {
  const list = buildPokemonList([
    raichu,
    raichuForm({ id: "raichu-party", name: "Party Raichu" }, ["electric"]),
    raichuForm({ id: "raichu-mega-x", name: "Mega Raichu X" }, ["electric"]),
    raichuForm({ id: "raichu-primal", name: "Primal Raichu" }, ["electric"]),
  ])

  expect(list.map(({ name }) => name)).toEqual([
    "Raichu",
    "Mega Raichu X",
    "Primal Raichu",
  ])
})

test("uses a form's own types, names Silvally and drops unknown types", () => {
  const list = buildPokemonList([
    apiPokemon(
      773,
      "Silvally",
      ["normal"],
      [
        { id: "silvally-normal", name: "Type: Normal" },
        {
          id: "silvally-fire",
          name: "Type: Fire",
          types: ["fire"],
          isDefault: false,
        },
        {
          id: "silvally-unknown",
          name: "Type: ???",
          types: ["unknown"],
          isDefault: false,
        },
      ]
    ),
  ])

  expect(list).toEqual([
    { id: "silvally-normal", name: "Silvally", types: ["normal"] },
    { id: "silvally-fire", name: "Fire Silvally", types: ["fire"] },
  ])
})

test("merges forms with the same name and types", () => {
  const list = buildPokemonList([
    raichu,
    raichuForm({ id: "raichu-male-mega", name: "Mega Raichu" }, ["electric"]),
    raichuForm({ id: "raichu-female-mega", name: "Mega Raichu" }, ["electric"]),
  ])

  expect(list.map(({ id }) => id)).toEqual(["raichu", "raichu-male-mega"])
})

test("stops when names are missing or ambiguous", () => {
  expect(() =>
    buildPokemonList([raichu, raichuForm({ id: "raichu-x" }, ["fire"])])
  ).toThrow("raichu-x has no English name")

  expect(() =>
    buildPokemonList([
      raichu,
      raichuForm({ id: "raichu-x", name: "Raichu" }, ["fire"]),
    ])
  ).toThrow("both called Raichu")
})
