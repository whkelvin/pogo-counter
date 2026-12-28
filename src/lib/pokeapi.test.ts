import { afterEach, expect, test, vi } from "vitest"

import { fetchPokemonDetails, fetchPokemonList } from "@/lib/pokeapi"

afterEach(() => {
  vi.unstubAllGlobals()
})

/** Serves one response for one URL, and 404 for anything else. */
function serve(url: string, body: unknown) {
  vi.stubGlobal("fetch", async (requested: string) =>
    requested === url
      ? Response.json(body)
      : new Response("Not Found", { status: 404 })
  )
}

test("loads every Pokemon, without alternate forms", async () => {
  serve("https://pokeapi.co/api/v2/pokemon?limit=100000", {
    count: 1351,
    results: [
      { name: "bulbasaur", url: "https://pokeapi.co/api/v2/pokemon/1/" },
      { name: "pecharunt", url: "https://pokeapi.co/api/v2/pokemon/1025/" },
      {
        name: "deoxys-attack",
        url: "https://pokeapi.co/api/v2/pokemon/10001/",
      },
      {
        name: "charizard-mega-x",
        url: "https://pokeapi.co/api/v2/pokemon/10034/",
      },
    ],
  })

  expect(await fetchPokemonList()).toEqual([
    { name: "bulbasaur" },
    { name: "pecharunt" },
  ])
})

test.each([
  [
    "the official artwork",
    {
      front_default: "sprite.png",
      other: { "official-artwork": { front_default: "art.png" } },
    },
    "art.png",
  ],
  [
    "the sprite when there is no artwork",
    {
      front_default: "sprite.png",
      other: { "official-artwork": { front_default: null } },
    },
    "sprite.png",
  ],
  ["no picture when there is none", { front_default: null }, null],
])("loads types and %s", async (_, sprites, imageUrl) => {
  serve("https://pokeapi.co/api/v2/pokemon/bulbasaur", {
    name: "bulbasaur",
    types: [
      { slot: 1, type: { name: "grass" } },
      { slot: 2, type: { name: "poison" } },
    ],
    sprites,
  })

  expect(await fetchPokemonDetails("bulbasaur")).toEqual({
    name: "bulbasaur",
    types: ["grass", "poison"],
    imageUrl,
  })
})

test("fails when PokeAPI returns an error status", async () => {
  vi.stubGlobal("fetch", async () =>
    Response.json({ results: [] }, { status: 500 })
  )

  await expect(fetchPokemonList()).rejects.toThrow("500")
  await expect(fetchPokemonDetails("mew")).rejects.toThrow("500")
})
