# Agent Run Panel

Production-style React demo for the JcurveIQ Frontend Engineer take-home. The app simulates a live multi-agent run with dependencies, parallel execution lanes, retries, streaming task output, cancellation, run-level failure, and a prominent final synthesis panel.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Start the Vite dev server:

```bash
npm run dev
```

3. Open the local URL printed by Vite.

4. Optional production checks:

```bash
npm run check
npm run build
```

## How To Run

- The app opens in an empty state.
- Click `Run success fixture` to stream the successful scenario.
- Click `Run error fixture` to stream the failure scenario.
- Click `Clear panel` to return to the empty state.

## How To Switch Fixtures

- Use the control panel at the top of the page.
- `Run success fixture` loads `src/mock/fixtures/run_success.json`.
- `Run error fixture` loads `src/mock/fixtures/run_error.json`.
- Press the same fixture button again to replay it from the start.

## Security Note

- No API key is required for this project.
- The app is intentionally backend-free and mock-driven, so production secrets should not be placed in the frontend bundle or committed to the repo.

## Project Structure

```text
src/
  components/
  hooks/
  mock/
    fixtures/
    emitter.ts
  types/
```

## Known Limitations

- The stream is intentionally mocked with timed events, so it does not simulate transport issues like out-of-order delivery or reconnection.
- Task dependency visualization is badge-based rather than a full graph canvas to keep the component readable for non-technical users.
- Fixture data is handcrafted for realism, but it is still deterministic and does not branch dynamically.
