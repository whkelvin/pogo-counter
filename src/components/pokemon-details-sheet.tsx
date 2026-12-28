import { useState } from "react"
import { useQuery } from "@tanstack/react-query"

import { LoadError } from "@/components/load-error"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { formatPokemonName, type PokemonDetails } from "@/lib/pokemon"

type FetchPokemonDetails = (name: string) => Promise<PokemonDetails>

type PokemonDetailsSheetProps = {
  /** The Pokemon to show. The sheet is closed when this is null. */
  name: string | null
  onClose: () => void
  fetchPokemonDetails: FetchPokemonDetails
}

export function PokemonDetailsSheet({
  name,
  onClose,
  fetchPokemonDetails,
}: PokemonDetailsSheetProps) {
  // Keeps the last Pokemon on screen while the sheet animates out.
  const [shownName, setShownName] = useState(name)
  if (name !== null && name !== shownName) {
    setShownName(name)
  }

  return (
    <Sheet
      open={name !== null}
      onOpenChange={(open) => {
        if (!open) {
          onClose()
        }
      }}
    >
      <SheetContent
        side="bottom"
        className="max-h-[85svh] overflow-y-auto rounded-t-xl"
      >
        {shownName !== null && (
          <>
            <SheetHeader className="items-center">
              <SheetTitle className="text-xl">
                {formatPokemonName(shownName)}
              </SheetTitle>
              <SheetDescription className="sr-only">
                Picture and types
              </SheetDescription>
            </SheetHeader>
            <div className="flex min-h-72 flex-col items-center justify-center px-4 pb-8">
              <Details
                key={shownName}
                name={shownName}
                fetchPokemonDetails={fetchPokemonDetails}
              />
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

function Details({
  name,
  fetchPokemonDetails,
}: {
  name: string
  fetchPokemonDetails: FetchPokemonDetails
}) {
  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: ["pokemon", "details", name],
    queryFn: () => fetchPokemonDetails(name),
  })

  if (data) {
    return (
      <div className="flex flex-col items-center gap-4">
        <Picture url={data.imageUrl} alt={formatPokemonName(data.name)} />
        <ul aria-label="Types" className="flex flex-wrap gap-2">
          {data.types.map((type) => (
            <li
              key={type}
              className="rounded-full bg-secondary px-3 py-1 font-medium text-secondary-foreground capitalize"
            >
              {type}
            </li>
          ))}
        </ul>
      </div>
    )
  }

  if (isError && !isFetching) {
    return (
      <LoadError
        message="Could not load this Pokémon."
        onRetry={() => void refetch()}
      />
    )
  }

  return <output>Loading details…</output>
}

function Picture({ url, alt }: { url: string | null; alt: string }) {
  const [failed, setFailed] = useState(false)

  if (url === null || failed) {
    return (
      <div className="flex size-48 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        No picture available
      </div>
    )
  }

  return (
    <img
      src={url}
      alt={alt}
      className="size-48 object-contain"
      onError={() => setFailed(true)}
    />
  )
}
