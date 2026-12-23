# Focus — Docs

Implementation docs for the current state of the app. The original product vision lives in `../focus-web-app-mvp-spec.md`.

| Doc | What it covers |
| --- | --- |
| [features.md](features.md) | Everything the app does today, feature by feature |
| [logic.md](logic.md) | Timer engine, state machine, stores, persistence, audio, stats |
| [architecture.md](architecture.md) | File structure, component tree, data flow |
| [audio-credits.md](audio-credits.md) | Where every sound comes from and its license |

## Spec vs shipped

The spec describes the target product; these are the deliberate gaps in the current code:

- **Single page.** `/`, `/focus`, `/history`, `/settings` collapsed into `/`; History and Settings are dialogs.
- **One-tap Play.** Play starts the sound and an Open session; "Set a timer" opens the setup sheet. Sound and scene are chosen separately, not as pairs.
- **Scenes and music unlock with focus time** (Journey), which the MVP spec did not have.
- **Sound is one music track plus one ambient layer.** There is no search, playlist or upload.
- **Zen Mode** (fade the chrome) is an addition not in the spec.

For the agent-oriented quick reference (commands, conventions, gotchas) see `../AGENTS.md`.
