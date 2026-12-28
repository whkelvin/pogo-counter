import {
  onlineManager,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, expect, test } from "vitest"

import { RaidCounter } from "./raid-counter.tsx"
import type { Pokemon } from "./types.ts"

const POKEMON: Pokemon[] = [
  { id: "charizard", name: "Charizard", types: ["fire", "flying"] },
  { id: "raichu", name: "Raichu", types: ["electric"] },
  { id: "raichu-alola", name: "Alolan Raichu", types: ["electric", "psychic"] },
]

function renderRaidCounter(loadPokemon: () => Promise<Pokemon[]>) {
  const client = new QueryClient({
    defaultOptions: { queries: { retryDelay: 0 } },
  })
  render(
    <QueryClientProvider client={client}>
      <RaidCounter loadPokemon={loadPokemon} />
    </QueryClientProvider>
  )
  return userEvent.setup()
}

function listItems(name: string) {
  return within(screen.getByRole("list", { name }))
    .getAllByRole("listitem")
    .map((item) => item.textContent)
}

afterEach(() => {
  onlineManager.setOnline(true)
})

test("shows types and counters of the selected Pokémon", async () => {
  const user = renderRaidCounter(async () => POKEMON)

  await user.type(await screen.findByRole("combobox"), "char")
  await user.click(screen.getByRole("option", { name: "Charizard" }))

  expect(screen.getByRole("heading", { name: "Charizard" })).toBeVisible()
  expect(listItems("Types")).toEqual(["Fire", "Flying"])
  expect(listItems("Counters")).toEqual([
    "Rock 2.56x",
    "Electric 1.6x",
    "Water 1.6x",
  ])
})

test("replaces the selection, using only the keyboard", async () => {
  const user = renderRaidCounter(async () => POKEMON)
  await screen.findByRole("combobox")

  await user.tab()
  await user.keyboard("char{Enter}")
  expect(screen.getByRole("heading", { name: "Charizard" })).toBeVisible()

  await user.keyboard("raichu{ArrowDown}{Enter}")
  expect(screen.getByRole("heading", { name: "Alolan Raichu" })).toBeVisible()
  expect(screen.queryByRole("heading", { name: "Charizard" })).toBeNull()
  expect(listItems("Types")).toEqual(["Electric", "Psychic"])
})

test("points screen readers at the option that Enter would choose", async () => {
  const user = renderRaidCounter(async () => POKEMON)
  const search = await screen.findByRole("combobox")
  function expectActive(name: string) {
    const option = screen.getByRole("option", { name, selected: true })
    expect(search).toHaveAttribute("aria-activedescendant", option.id)
  }

  await user.type(search, "raichu")
  expectActive("Raichu")

  await user.keyboard("{ArrowDown}")
  expectActive("Alolan Raichu")

  await user.keyboard("{Backspace}")
  expectActive("Raichu")

  await user.clear(search)
  expect(search).not.toHaveAttribute("aria-activedescendant")
})

test("announces the number of matches", async () => {
  const user = renderRaidCounter(async () => POKEMON)

  await user.type(await screen.findByRole("combobox"), "raichu")

  expect(screen.getByRole("status")).toHaveTextContent("2 matches")
})

test("says so when nothing matches", async () => {
  const user = renderRaidCounter(async () => POKEMON)

  await user.type(await screen.findByRole("combobox"), "agumon")

  expect(screen.getByRole("status")).toHaveTextContent(
    "No Pokémon match “agumon”."
  )
  expect(screen.queryByRole("option")).toBeNull()
})

test("shows at most 50 results and says how many there are", async () => {
  const many = Array.from({ length: 51 }, (_, index): Pokemon => ({
    id: `unown-${index}`,
    name: `Unown ${index}`,
    types: ["psychic"],
  }))
  const user = renderRaidCounter(async () => many)

  await user.type(await screen.findByRole("combobox"), "unown")

  expect(screen.getAllByRole("option")).toHaveLength(50)
  expect(screen.getByRole("status")).toHaveTextContent("Showing 50 of 51")
})

test("shows loading, then an error, and can retry", async () => {
  let online = false
  const user = renderRaidCounter(async () => {
    if (!online) throw new Error("offline")
    return POKEMON
  })
  expect(screen.getByRole("status")).toHaveTextContent("Loading Pokémon")

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Pokémon could not be loaded"
  )

  online = true
  await user.click(screen.getByRole("button", { name: "Try again" }))
  expect(await screen.findByRole("combobox")).toBeVisible()
  expect(screen.queryByRole("alert")).toBeNull()
})

test("still loads when the browser reports that it is offline", async () => {
  onlineManager.setOnline(false)
  renderRaidCounter(async () => POKEMON)

  expect(await screen.findByRole("combobox")).toBeVisible()
})
