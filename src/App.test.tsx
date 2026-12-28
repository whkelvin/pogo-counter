import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, test } from "vitest"

import { App } from "@/App"
import { createLoadPokemon } from "@/pokemon/load-pokemon"
import pokemonFile from "../public/pokemon.json?raw"

// Runs the whole app on the data file that ships with it.
async function renderApp() {
  const loadPokemon = createLoadPokemon(async () => new Response(pokemonFile))
  render(
    <QueryClientProvider client={new QueryClient()}>
      <App loadPokemon={loadPokemon} />
    </QueryClientProvider>
  )
  return {
    user: userEvent.setup(),
    search: await screen.findByRole("combobox"),
  }
}

test.each([
  ["Charizard", ["Fire", "Flying"]],
  ["Raichu", ["Electric"]],
  ["Alolan Raichu", ["Electric", "Psychic"]],
  ["Mega Charizard X", ["Fire", "Dragon"]],
  ["Mega Blastoise", ["Water"]],
  ["Primal Groudon", ["Ground", "Fire"]],
  ["Fire Silvally", ["Fire"]],
  ["Pecharunt", ["Poison", "Ghost"]],
])("finds %s with its types", async (name, types) => {
  const { user, search } = await renderApp()

  await user.type(search, name)
  await user.click(screen.getByRole("option", { name }))

  const list = screen.getByRole("list", { name: "Types" })
  expect(
    within(list)
      .getAllByRole("listitem")
      .map((item) => item.textContent)
  ).toEqual(types)
})

test("ships every species under a unique name", async () => {
  const pokemon = await createLoadPokemon(
    async () => new Response(pokemonFile)
  )()

  expect(pokemon.length).toBeGreaterThanOrEqual(1025)
  expect(new Set(pokemon.map(({ name }) => name)).size).toBe(pokemon.length)
  expect(new Set(pokemon.map(({ id }) => id)).size).toBe(pokemon.length)
})
