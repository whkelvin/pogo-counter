import { expect, test } from "vitest"

import { createLoadPokemon } from "./load-pokemon.ts"

const raichu = { id: "raichu", name: "Raichu", types: ["electric"] }

test("returns the list", async () => {
  const load = createLoadPokemon(async () => Response.json([raichu]))

  await expect(load()).resolves.toEqual([raichu])
})

test.each([
  ["a failed status", () => Response.json([raichu], { status: 500 })],
  ["an HTML page", () => new Response("<!doctype html>")],
  ["an empty list", () => Response.json([])],
  ["an unknown type", () => Response.json([{ ...raichu, types: ["sound"] }])],
  ["a missing type", () => Response.json([{ ...raichu, types: [] }])],
])("rejects %s", async (_, respond) => {
  const load = createLoadPokemon(async () => respond())

  await expect(load()).rejects.toThrow()
})
