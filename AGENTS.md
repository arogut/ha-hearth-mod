# Project rules

## Goal

Hearth is a Home Assistant dashboard for wall tablets, phones and desktops. Keep it:

- **Modern:** follow current web development best practices.
- **Responsive:** every screen size and orientation works, with touch, mouse and keyboard.
- **Platform-agnostic:** depend on web standards, not on one browser, operating system or device.
- **Fluent:** the UI is quick to respond, consistent, accessible and smooth to use.

## Docs

Read the page that covers your task before changing code, and update it when behavior changes.

| Read                                                  | Before                                                    |
| ----------------------------------------------------- | --------------------------------------------------------- |
| [Architecture](docs/architecture.md)                  | changing layers, imports or state ownership               |
| [Component conventions](src/lib/Hearth/README.md)     | adding or changing a card or widget                       |
| [Design rules](docs/design.md)                        | any visual, interaction or motion change                  |
| [Development](docs/development.md)                    | setting up, running checks or adding translatable strings |
| [Configuration](docs/configuration.md)                | changing settings, URL options, env variables or YAML     |
| [Alerts](docs/alerts.md)                              | changing alerts, sounds or notifications                  |
| [Agent API and MCP](docs/agents.md)                   | changing the API, MCP server or schema                    |
| [Releasing](docs/release.md)                          | releasing, versioning or editing the changelog            |
| [Translation scripts](scripts/translations/README.md) | regenerating Home Assistant translations                  |

Run the [checks](docs/development.md#checks) that cover your change before you finish.

## Commits

Commit messages and PR titles follow [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): description`, with the scope optional. Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.

## OpenSpec

Changes are planned with [OpenSpec](https://github.com/Fission-AI/OpenSpec) in `openspec/`. The workflows are skills in `.agents/skills/`. If your agent does not load skills, read `.agents/skills/openspec/SKILL.md` first.
