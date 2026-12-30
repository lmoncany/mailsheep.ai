# Connect an agent to Mailsheep

The MCP server is your instance's API origin plus `/mcp`. The dashboard shows the exact URL under **Settings → MCP**. The examples use `https://api.example.com/mcp`: put yours in its place.

Sign-in uses OAuth, so there is no key to copy. In the browser, choose one team or **All teams**, tick the permissions to grant, and choose how long the agent stays connected. Revoke access under **Settings → Connected apps**.

For an agent that runs unattended, start with the read permissions only. Add `receiving:reply`, `broadcasts:write` or `emails:send` when you trust it.

## Hermes Agent

```sh
hermes mcp add mailsheep --url https://api.example.com/mcp --auth oauth
```

If Hermes runs on a server without a browser, open the link it prints on your own computer and approve. The page it ends on shows a connection error, which is expected. Copy that page's full address and paste it back into Hermes.

To sign in again, for example to add a permission: `hermes mcp login mailsheep`.

Install the skill from the repository's default branch:

```sh
hermes skills install lmoncany/mailsheep.app/skills/mailsheep
```

## Claude

On the web, desktop or phone: **Settings → Connectors → Add custom connector**, then paste the URL.

Claude Code:

```sh
claude mcp add --transport http --scope user mailsheep https://api.example.com/mcp
```

Then run `/mcp` to sign in. For the skill, copy `skills/mailsheep` into `~/.claude/skills/`.

## Cursor

`~/.cursor/mcp.json`:

```json
{ "mcpServers": { "mailsheep": { "url": "https://api.example.com/mcp" } } }
```

## VS Code

`.vscode/mcp.json`:

```json
{ "servers": { "mailsheep": { "type": "http", "url": "https://api.example.com/mcp" } } }
```

## Other agents

Any client that supports remote MCP servers (Streamable HTTP) with OAuth sign-in can use the URL. If the client reads the open `SKILL.md` format, copy the `skills/mailsheep` folder into its skills directory. Otherwise, paste the content of `SKILL.md` into its instructions.
