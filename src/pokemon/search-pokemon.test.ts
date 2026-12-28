import { expect, test } from "vitest"

import { searchPokemon } from "./search-pokemon.ts"
import type { Pokemon } from "./types.ts"

function search(names: string[], query: string) {
  const pokemon = names.map((name): Pokemon => ({
    id: name,
    name,
    types: ["normal"],
  }))
  return searchPokemon(pokemon, query).map(({ name }) => name)
}

test("finds any part of the name in any case", () => {
  expect(search(["Raichu", "Alolan Raichu", "Pikachu"], "AICH")).toEqual([
    "Raichu",
    "Alolan Raichu",
  ])
})

test("puts exact matches first, then prefixes, then the rest", () => {
  expect(search(["Mega Mewtwo X", "Mewtwo", "Mew"], "mew")).toEqual([
    "Mew",
    "Mewtwo",
    "Mega Mewtwo X",
  ])
})

test.each([
  ["farfetch'd", "Farfetch’d"],
  ["flabebe", "Flabébé"],
  ["mr mime", "Mr. Mime"],
  ["ho oh", "Ho-Oh"],
  ["nidoran♀", "Nidoran♀"],
])("%s finds %s", (query, name) => {
  expect(search([name, "Nidoran♂"], query)).toEqual([name])
})

test("finds nothing for an empty query or an unknown name", () => {
  expect(search(["Mew"], "  ")).toEqual([])
  expect(search(["Mew"], "agumon")).toEqual([])
})
