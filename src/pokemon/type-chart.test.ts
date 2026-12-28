import { expect, test } from "vitest"

import { getCounters } from "./type-chart.ts"
import type { PokemonType } from "./types.ts"

function describeCounters(...types: PokemonType[]) {
  return getCounters(types).map(
    ({ type, multiplier }) => `${type} ${multiplier.toFixed(2)}`
  )
}

test("lists counters strongest first, then alphabetically", () => {
  expect(describeCounters("fire", "flying")).toEqual([
    "rock 2.56",
    "electric 1.60",
    "water 1.60",
  ])
})

test("lists counters of a Pokémon with one type", () => {
  expect(describeCounters("electric")).toEqual(["ground 1.60"])
})

test("leaves out types whose strength is cancelled by the second type", () => {
  // Ground: 1.6 against steel, but double resisted by flying.
  expect(describeCounters("steel", "flying")).toEqual([
    "electric 1.60",
    "fire 1.60",
  ])
  // Fire: 1.6 against grass, 0.625 against water, so exactly 1.
  expect(describeCounters("water", "grass")).toEqual([
    "bug 1.60",
    "flying 1.60",
    "poison 1.60",
  ])
})
