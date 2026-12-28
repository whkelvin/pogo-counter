---
name: react-best-practices
description: How React components, hooks and their tests are written in this project. Use when designing, writing, changing, testing or reviewing React code.
---

# React best practices

## Pass dependencies in

A component must be testable with fakes, without mocking modules. It receives anything that reaches outside the component from its caller.

**Pass in:** network calls, browser storage, the clock, random values, analytics and navigation.

**Import as normal:** child components, pure functions, types, constants and React itself. Injecting these adds clutter and no benefit.

```tsx
// Good: a test can pass in a fake
type InviteFormProps = { inviteUser: (email: string) => Promise<void> };

export function InviteForm({ inviteUser }: InviteFormProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sent" | "failed">("idle");

  async function submit(event: FormEvent) {
    event.preventDefault();
    try {
      await inviteUser(email);
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <form onSubmit={submit}>
      <label>
        Email <input value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <button>Invite</button>
      {status !== "idle" && <p role="status">{status}</p>}
    </form>
  );
}

// Bad: a test has to mock the module
import { inviteUser } from "../api/users";
```

- Use props by default. Use context when a dependency would pass through several components that do not use it.
- Ask for the narrowest thing: `inviteUser`, not the whole API client.
- Name props after what they do for the component, not the library behind them.
- Make the dependency required. A default that points to the real one lets a test call it by accident.
- Custom hooks follow the same rule, and take dependencies as arguments.
- Create the real ones in one place, such as the page, route or app entry, and pass them down.

## Test with fakes

```tsx
test("tells the user when the invite fails", async () => {
  const inviteUser = async () => {
    throw new Error("offline");
  };
  render(<InviteForm inviteUser={inviteUser} />);

  fireEvent.click(screen.getByRole("button", { name: "Invite" }));

  expect((await screen.findByRole("status")).textContent).toBe("failed");
});
```

- Do not use `vi.mock` or `jest.mock` on the project's own modules. If a test needs it, pass the dependency in instead.
- Check what the user sees, not internal state or which functions were called.
- Fakes do not prove that the real parts work together. Cover that with integration tests or by running the app.
