import type { Pokemon } from "./types.ts"

/** Ignores case, accents, spaces and punctuation. Keeps ♀ and ♂. */
function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[^\p{L}\p{N}♀♂]/gu, "")
    .toLowerCase()
}

/** Matches by name: exact first, then prefix, then anywhere in the name. */
export function searchPokemon(pokemon: Pokemon[], query: string): Pokemon[] {
  const search = normalize(query)
  if (search === "") return []

  const exact: Pokemon[] = []
  const prefix: Pokemon[] = []
  const other: Pokemon[] = []

  for (const entry of pokemon) {
    const name = normalize(entry.name)
    if (name === search) exact.push(entry)
    else if (name.startsWith(search)) prefix.push(entry)
    else if (name.includes(search)) other.push(entry)
  }

  return [...exact, ...prefix, ...other]
}
