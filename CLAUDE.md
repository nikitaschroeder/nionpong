# nionpong coding rules

These apply to all new code and to any code you change.

## General

- Follow SOLID: one responsibility per class, component and service. Depend on
  abstractions where there is more than one implementation or a test needs one.
- No spaghetti code: small functions, clear names, early returns, no duplicated
  logic, no hidden shared state.
- One class, component or service per file.

## Frontend (Angular)

- Every page and every component on a page gets its own folder with its own
  `.ts`, `.html`, `.css` and `.spec.ts` files. No inline templates or styles.
- Group folders by feature (`src/app/<feature>/...`). Put components used by
  several features in `src/app/shared/`.
- Component styles go in the component's `.css`. `styles.css` holds only global
  styles.
- Pages compose components. Data access (HTTP, SignalR) lives in services, and
  presentational components only use inputs and outputs.
- No RxJS `tap` and no `.subscribe()`. Use signals, `computed`, `httpResource`,
  `toSignal` or the `async` pipe for reading, and `async`/`await` with
  `firstValueFrom` for one-off commands.

## Backend (.NET)

- Group by feature. Keep endpoints, business logic, data access and models in
  separate classes and files; `Program.cs` only wires things up.
- Name services `I{Noun}{Verb}Service` (e.g. `ICupLightUpService`), each with a
  single `Invoke` method that does one thing. A second action is a second
  service, so every caller depends only on what it uses and tests can fake
  each action on its own.
