import { useState } from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, test } from "vitest"

import { Button } from "@/components/ui/button"

function ClickCounter({ disabled = false }: { disabled?: boolean }) {
  const [count, setCount] = useState(0)

  return (
    <Button disabled={disabled} onClick={() => setCount(count + 1)}>
      Clicked {count}
    </Button>
  )
}

test("responds to clicks", async () => {
  const user = userEvent.setup()
  render(<ClickCounter />)

  await user.click(screen.getByRole("button"))

  expect(screen.getByRole("button")).toHaveTextContent("Clicked 1")
})

test("ignores clicks when disabled", async () => {
  const user = userEvent.setup()
  render(<ClickCounter disabled />)

  await user.click(screen.getByRole("button"))

  expect(screen.getByRole("button")).toBeDisabled()
  expect(screen.getByRole("button")).toHaveTextContent("Clicked 0")
})
