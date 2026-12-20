# Contributing

SAFARIX is an academic project owned by its authors (see [LICENSE](./LICENSE)). This guide is for
team members and approved collaborators.

## Workflow

1. Create a branch from `main`: `git checkout -b feature/short-description`.
2. Make small, focused changes. Do not mix refactoring with behaviour changes.
3. Run the relevant checks (below) before committing.
4. Open a pull request and describe what changed and how you tested it.

## Commit messages

Use a short prefix and an imperative summary:

```
feat: add refund status filter to admin payments
fix: prevent duplicate seat hold on retry
docs: update setup steps
chore: update dependencies
test: cover cancellation fee tiers
```

## Checks before you commit

```bash
cd backend       && npm run test:ci
cd passenger-web && npm test && VITE_API_BASE_URL=https://example.invalid/api/v1 npm run build
cd admin-portal  && npm test && VITE_API_BASE_URL=https://example.invalid/api/v1 npm run build
```

The same checks, plus a committed-secrets check and a dependency audit, run in GitHub Actions on
every push and pull request.

## Rules

- **Never commit secrets.** `.env` files are ignored; add new variable names (with empty values and a short comment) to the matching `.env.example`.
- Do not commit `node_modules`, build output (`dist/`, `build/`), logs, database dumps, personal data or AI assistant/coding-tool files.
- Keep business logic changes covered by a test where the area already has tests.
- Follow the existing code style of the app you are changing.
- Update the README or docs when setup, scripts or environment variables change.
