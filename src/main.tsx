import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"

import "./index.css"
import App from "./App.tsx"
import { ThemeProvider } from "@/components/theme-provider.tsx"
import { fetchPokemonDetails, fetchPokemonList } from "@/lib/pokeapi"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Pokemon data rarely changes, so what is loaded stays fresh.
      staleTime: Infinity,
      // Show the error soon instead of retrying behind a loading state.
      retry: 1,
      // Fail when offline. The default waits silently for a connection.
      networkMode: "always",
    },
  },
})

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <App
          fetchPokemonList={fetchPokemonList}
          fetchPokemonDetails={fetchPokemonDetails}
        />
      </ThemeProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  </StrictMode>
)
