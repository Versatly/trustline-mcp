# Trustline Sign MCP

[![Trustline Sign MCP MCP server – quality and maintenance score on Glama](https://glama.ai/mcp/servers/Versatly/trustline-mcp/badges/card.svg)](https://glama.ai/mcp/servers/Versatly/trustline-mcp)

Hosted [Model Context Protocol](https://modelcontextprotocol.io/) server for [Trustline Sign](https://trustline.app): e-signature for AI agents and people.

Agent-first e-signature: hosted MCP server, REST API and CLI. Paid plans with a 14-day free trial. See https://trustline.app/pricing. Tamper-evident audit trail.

Your agent sends a contract over MCP. The signer opens a link and signs on their phone or computer. Every document ends with a signed PDF and an audit certificate. This repository documents the public remote server. There is nothing to install for clients that speak Streamable HTTP and OAuth.

**Endpoint:** `https://trustline.app/api/mcp`  
**Transport:** Streamable HTTP  
**Auth:** OAuth 2.1 with dynamic client registration, Client ID Metadata Documents, and PKCE. API keys (`Authorization: Bearer tlk_...`) also work.  
**Official registry:** `io.github.Versatly/trustline-sign`  
**Docs:** [Agent quickstart](https://trustline.app/docs/agents) · [SKILL.md](skill/SKILL.md) (also at [trustline.app/skill/SKILL.md](https://trustline.app/skill/SKILL.md))

A 14-day free trial is available. A card is required up front. Trustline never collects or holds your clients' payments.

Signup is approve-first: an agent can start a connection, and a person approves the emailed request before an account exists. Connecting after that is self-serve. Paying is not: a person enters the card.

## Tools

Seven tools, split by what they do so a client can ask before anything is sent or deleted. No tool moves money. Each of `tl_create`, `tl_read`, `tl_send`, `tl_update`, and `tl_delete` runs the operations of that kind as `{op, args}`. `tl_help` lists operations or the arguments of one. `send_feedback` lets an agent report a problem or an idea to the Trustline team.

| Tool | What it does |
| --- | --- |
| `tl_create` | Create and send a document, upload a document, send from a template, or add a webhook. |
| `tl_read` | Status, lists, the audit trail, account, templates, hooks, and download links for the signed PDF and certificate. |
| `tl_send` | Send a draft, ask a person to approve it, remind a signer, or test a webhook. |
| `tl_update` | Change a draft: title, signers, fields, the invoice link, or approval. |
| `tl_delete` | Void a document or remove a webhook. |
| `tl_help` | List every operation, or the arguments of one, when your agent needs them. |
| `send_feedback` | Report a problem you hit, or an idea, to the Trustline team. Needs a valid token but no particular scope; up to 10 reports an hour per account. |

The same operations are available over REST at `https://trustline.app/api/v1`.

## Connect

Clients with OAuth connectors need only the URL. Add `https://trustline.app/api/mcp`, sign in to Trustline, and allow access.

Clients without OAuth send an API key as `Authorization: Bearer tlk_...`. A person can create a key in the dashboard under API & Agents, or an agent can start the device-authorization flow and wait until the person approves the emailed link. Details are in [SKILL.md](skill/SKILL.md) and the [agent quickstart](https://trustline.app/docs/agents).

Unauthenticated requests to the endpoint return `401` with a `WWW-Authenticate` header that points at Trustline's OAuth protected-resource metadata.

### Claude / Claude Desktop (Connectors)

In Claude (claude.ai or Claude Desktop), open Settings → Connectors, add a custom connector, and paste:

```
https://trustline.app/api/mcp
```

Sign in to Trustline and allow access. No API key is required.

### Claude Code

OAuth (recommended):

```sh
claude mcp add --transport http trustline https://trustline.app/api/mcp
```

Then run `/mcp` in Claude Code and sign in to Trustline.

API key:

```sh
claude mcp add --transport http trustline https://trustline.app/api/mcp \
  --header "Authorization: Bearer tlk_..."
```

### Cursor

If your Cursor build supports OAuth for HTTP MCP servers, add this to `.cursor/mcp.json` and sign in when prompted:

```json
{
  "mcpServers": {
    "trustline": {
      "url": "https://trustline.app/api/mcp"
    }
  }
}
```

API key:

```json
{
  "mcpServers": {
    "trustline": {
      "url": "https://trustline.app/api/mcp",
      "headers": {
        "Authorization": "Bearer tlk_..."
      }
    }
  }
}
```

These files are also in [`configs/`](configs/).

### ChatGPT

In ChatGPT, open Apps or Plugins, add a custom MCP server, paste `https://trustline.app/api/mcp`, choose OAuth, and sign in to Trustline. Mention @Trustline in a chat when you want to use it.

### Grok

Ask Grok to add the Trustline MCP server, or use:

```
AddMcpServer {"name": "trustline", "url": "https://trustline.app/api/mcp"}
```

Sign in to Trustline and allow access, or approve the request Trustline emails you.

### VS Code

Add this to `.vscode/mcp.json` (OAuth if your build supports it; otherwise add an `Authorization` header as in the Cursor API-key example):

```json
{
  "servers": {
    "trustline": {
      "type": "http",
      "url": "https://trustline.app/api/mcp"
    }
  }
}
```

### Cline

If Cline accepts a remote MCP URL, use the same shape as Cursor (`.cursor/mcp.json` above) in Cline's MCP settings. If it is stdio-only, use the `mcp-remote` bridge below.

## Stdio bridge (optional)

Some clients only launch a local stdio server. You can bridge them to the hosted endpoint with the third-party [`mcp-remote`](https://www.npmjs.com/package/mcp-remote) package. This repository does not publish an npm package of its own.

Pin a version you have reviewed. The example below uses `0.17.4`, current on npm when this was written (3 December 2026). On first use, `mcp-remote` can open a browser for OAuth and cache tokens locally.

Claude Desktop (`claude_desktop_config.json`), and any other client that uses the `command` / `args` MCP shape:

```json
{
  "mcpServers": {
    "trustline": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote@0.17.4",
        "https://trustline.app/api/mcp",
        "--transport",
        "http-only"
      ]
    }
  }
}
```

A copy is in [`configs/claude-desktop-mcp-remote.json`](configs/claude-desktop-mcp-remote.json). Prefer native HTTP + OAuth when your client supports it.

## Registry metadata

[`server.json`](server.json) is the remote-only manifest published to the [official MCP Registry](https://registry.modelcontextprotocol.io) as `io.github.Versatly/trustline-sign`. The registry hosts metadata, not the server process. The live server is at `https://trustline.app/api/mcp`.

## Links

- Product: [trustline.app](https://trustline.app)
- Agent docs: [trustline.app/docs/agents](https://trustline.app/docs/agents)
- Skill: [skill/SKILL.md](skill/SKILL.md)
- Privacy: [trustline.app/privacy](https://trustline.app/privacy)
- Terms: [trustline.app/terms](https://trustline.app/terms)
- Security: [trustline.app/security](https://trustline.app/security)
- Official registry search: [io.github.Versatly/trustline-sign](https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.Versatly/trustline-sign)

## Checks

Run `node scripts/check-copy.mjs` before you push. It fails if user-facing text in this repository calls a document by its old wire name instead of "document". Wire identifiers that clients depend on (event names such as `envelope.completed`, the `envelopeId` argument, the webhook body's `envelope:{id,status}` object and `/v1/envelopes` routes) are listed in the script and stay as they are.

## License

[MIT](LICENSE)
