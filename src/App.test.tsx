import { type ComponentProps } from "react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, expect, test, vi } from "vitest"

import { App } from "@/App"
import { fetchPokemonDetails, fetchPokemonList } from "@/lib/pokeapi"

afterEach(() => {
  vi.unstubAllGlobals()
})

const pikachu = {
  name: "pikachu",
  types: ["electric"],
  imageUrl: "https://example.test/pikachu.png",
}

function renderApp(props: Partial<ComponentProps<typeof App>> = {}) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  render(
    <QueryClientProvider client={queryClient}>
      <App
        fetchPokemonList={async () => [
          { name: "charmander" },
          { name: "charizard" },
          { name: "pikachu" },
        ]}
        fetchPokemonDetails={async () => pikachu}
        {...props}
      />
    </QueryClientProvider>
  )

  return userEvent.setup()
}

function listedNames() {
  return within(screen.getByRole("list"))
    .getAllByRole("button")
    .map((button) => button.textContent)
}

function failOnce<T>(result: T) {
  let failed = false

  return async () => {
    if (!failed) {
      failed = true
      throw new Error("offline")
    }
    return result
  }
}

test("FR1: lists every Pokemon without searching", async () => {
  renderApp()

  await screen.findByRole("button", { name: "Pikachu" })

  expect(listedNames()).toEqual(["Charmander", "Charizard", "Pikachu"])
})

test("FR2: filters as the user types, and clearing restores the list", async () => {
  const user = renderApp()
  await screen.findByRole("button", { name: "Pikachu" })

  await user.type(screen.getByRole("searchbox"), "char")
  expect(listedNames()).toEqual(["Charmander", "Charizard"])

  await user.clear(screen.getByRole("searchbox"))
  expect(listedNames()).toEqual(["Charmander", "Charizard", "Pikachu"])
})

test("FR3: opens the details, then returns to the same search", async () => {
  const user = renderApp()
  await screen.findByRole("button", { name: "Pikachu" })
  await user.type(screen.getByRole("searchbox"), "pika")

  await user.click(screen.getByRole("button", { name: "Pikachu" }))

  const sheet = await screen.findByRole("dialog", { name: "Pikachu" })
  expect(await within(sheet).findByRole("img")).toHaveAttribute(
    "src",
    pikachu.imageUrl
  )
  expect(within(sheet).getByText("electric")).toBeInTheDocument()

  await user.click(within(sheet).getByRole("button", { name: "Close" }))

  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  )
  expect(screen.getByRole("searchbox")).toHaveValue("pika")
  expect(listedNames()).toEqual(["Pikachu"])
})

test("FR3: shows a placeholder when there is no picture", async () => {
  const user = renderApp({
    fetchPokemonDetails: async () => ({ ...pikachu, imageUrl: null }),
  })

  await user.click(await screen.findByRole("button", { name: "Pikachu" }))

  expect(await screen.findByText("No picture available")).toBeInTheDocument()
})

test("FR3: shows a placeholder when the picture fails to load", async () => {
  const user = renderApp()
  await user.click(await screen.findByRole("button", { name: "Pikachu" }))

  fireEvent.error(await screen.findByRole("img"))

  expect(screen.getByText("No picture available")).toBeInTheDocument()
})

test("FR5: says when the list and the details are loading", async () => {
  let finishList: (list: { name: string }[]) => void = () => {}
  const user = renderApp({
    fetchPokemonList: () => new Promise((resolve) => (finishList = resolve)),
    fetchPokemonDetails: () => new Promise(() => {}),
  })
  expect(screen.getByText("Loading Pokémon…")).toBeInTheDocument()

  finishList([{ name: "pikachu" }])
  await user.click(await screen.findByRole("button", { name: "Pikachu" }))

  expect(screen.queryByText("Loading Pokémon…")).not.toBeInTheDocument()
  expect(await screen.findByText("Loading details…")).toBeInTheDocument()
})

test("FR5: says when nothing matches", async () => {
  const user = renderApp()
  await screen.findByRole("button", { name: "Pikachu" })

  await user.type(screen.getByRole("searchbox"), "xyz")

  expect(screen.getByText("No Pokémon match your search.")).toBeInTheDocument()
})

test("FR5: the list can be retried after a failure", async () => {
  const user = renderApp({ fetchPokemonList: failOnce([{ name: "pikachu" }]) })
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Could not load the Pokémon list."
  )

  await user.click(screen.getByRole("button", { name: "Try again" }))

  expect(
    await screen.findByRole("button", { name: "Pikachu" })
  ).toBeInTheDocument()
})

test("FR5: the details can be retried after a failure", async () => {
  const user = renderApp({ fetchPokemonDetails: failOnce(pikachu) })
  await user.click(await screen.findByRole("button", { name: "Pikachu" }))
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Could not load this Pokémon."
  )

  await user.click(screen.getByRole("button", { name: "Try again" }))

  expect(await screen.findByText("electric")).toBeInTheDocument()
})

test("integration: the app works with PokeAPI responses", async () => {
  // Only the network is faked. The app and the PokeAPI module are real.
  const responses: Record<string, unknown> = {
    "https://pokeapi.co/api/v2/pokemon?limit=100000": {
      results: [
        { name: "bulbasaur", url: "https://pokeapi.co/api/v2/pokemon/1/" },
        { name: "mr-mime", url: "https://pokeapi.co/api/v2/pokemon/122/" },
      ],
    },
    "https://pokeapi.co/api/v2/pokemon/mr-mime": {
      name: "mr-mime",
      types: [{ type: { name: "psychic" } }, { type: { name: "fairy" } }],
      sprites: {
        front_default: "https://example.test/sprite.png",
        other: {
          "official-artwork": {
            front_default: "https://example.test/art.png",
          },
        },
      },
    },
  }
  vi.stubGlobal("fetch", async (url: string) =>
    url in responses
      ? Response.json(responses[url])
      : new Response("Not Found", { status: 404 })
  )
  const user = renderApp({ fetchPokemonList, fetchPokemonDetails })

  await screen.findByRole("button", { name: "Bulbasaur" })
  await user.type(screen.getByRole("searchbox"), "mr mime")
  await user.click(screen.getByRole("button", { name: "Mr Mime" }))

  const sheet = await screen.findByRole("dialog", { name: "Mr Mime" })
  expect(await within(sheet).findByText("psychic")).toBeInTheDocument()
  expect(within(sheet).getByText("fairy")).toBeInTheDocument()
  expect(within(sheet).getByRole("img")).toHaveAttribute(
    "src",
    "https://example.test/art.png"
  )
})
