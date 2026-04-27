# Figma MCP setup (CareerStart)

Бұл проектте Cursor үшін project-level MCP конфигі қосылды:

- `.cursor/mcp.json`
- `figma` (remote, сайт арқылы)
- URL: `https://mcp.figma.com/mcp`

## 1) Remote MCP (ұсынылатын)

`.cursor/mcp.json` ішіндегі remote сервер:

- server id: `figma`
- transport url: `https://mcp.figma.com/mcp`

### Не істеу керек

1. Cursor-ды reload/restart жаса.
2. MCP tools тізімінде `figma` сервері көрінуі керек.
3. Алғашқы қолданғанда Cursor Figma-ға авторизация сұраса, login/approve жаса.

## Тексеру

- Cursor MCP tools тізімінде `figma` көрінуі керек.
- Егер көрінбесе:
  - `.cursor/mcp.json` JSON синтаксисін тексер
  - Cursor-ды толық жабып, қайта аш
  - Қажет болса Cursor чатта `/add-plugin figma` командасын іске қос
