import { expect, test } from "vitest"

import { filterPokemon, formatPokemonName } from "@/lib/pokemon"

const pokemon = [
  { name: "charmander" },
  { name: "charizard" },
  { name: "pikachu" },
  { name: "mr-mime" },
]

function search(query: string) {
  return filterPokemon(pokemon, query).map(({ name }) => name)
}

test.each([
  ["pikachu", "Pikachu"],
  ["mr-mime", "Mr Mime"],
])("shows %s as %s", (name, expected) => {
  expect(formatPokemonName(name)).toBe(expected)
})

test.each([
  ["start of the name", "char", ["charmander", "charizard"]],
  ["middle of the name", "kach", ["pikachu"]],
  ["any case", "CHAR", ["charmander", "charizard"]],
  ["surrounding spaces", "  pika ", ["pikachu"]],
  ["a space for a hyphen", "mr mime", ["mr-mime"]],
  ["a hyphen", "mr-mime", ["mr-mime"]],
  ["no match", "xyz", []],
])("searches by %s", (_, query, expected) => {
  expect(search(query)).toEqual(expected)
})

test("an empty search returns everything", () => {
  expect(filterPokemon(pokemon, "")).toEqual(pokemon)
})
