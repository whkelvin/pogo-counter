import "@testing-library/jest-dom/vitest"
import { cleanup } from "@testing-library/react"
import { afterEach } from "vitest"

// Testing Library only cleans up by itself when test globals are enabled.
afterEach(() => {
  cleanup()
})

// jsdom has no layout, so it lacks these APIs that cmdk needs.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Element.prototype.scrollIntoView ??= () => {}
