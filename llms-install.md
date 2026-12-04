# Install Trustline Sign (instructions for AI agents)

Trustline Sign is a hosted remote MCP server. There is nothing to clone, build, or run locally.

1. Add an MCP server named `trustline` with this URL and the Streamable HTTP transport:

   ```
   https://trustline.app/api/mcp
   ```

2. Authenticate with OAuth. The first request returns `401` with a `WWW-Authenticate` header that points at the OAuth metadata. Your client registers itself, opens the Trustline sign-in page in a browser, and the person clicks Allow once.

   If your client cannot do OAuth, send an API key instead: `Authorization: Bearer tlk_...`. A person creates the key in the Trustline dashboard under API & Agents.

3. Call `tl_help` to list the operations. Use `tl_read` for status, lists, and downloads; `tl_create` to create and send an envelope; `tl_send`, `tl_update`, and `tl_delete` for the rest.

Docs: https://trustline.app/docs/agents
