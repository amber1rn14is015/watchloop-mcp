# WatchLoop MCP Server

[![Glama MCP Server Score](https://glama.ai/mcp/servers/amber1rn14is015/watchloop-mcp/badges/score.svg)](https://glama.ai/mcp/servers/amber1rn14is015/watchloop-mcp)
[![npm version](https://img.shields.io/npm/v/watchloop-mcp.svg)](https://www.npmjs.com/package/watchloop-mcp)
[![Official MCP Registry](https://img.shields.io/badge/MCP_Registry-io.github.amber1rn14is015%2Fwatchloop--mcp-blue)](https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.amber1rn14is015/watchloop-mcp)

Official Model Context Protocol (MCP) server for [WatchLoop](https://watchloop.live) — manage dead-man's-switch heartbeat loops and scheduled cron jobs directly from Claude Desktop, Cursor, Claude Code, VS Code, and other MCP-compatible AI assistants.

- **Glama Directory:** [WatchLoop on Glama](https://glama.ai/mcp/servers/amber1rn14is015/watchloop-mcp)
- **Official MCP Registry:** [io.github.amber1rn14is015/watchloop-mcp](https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.amber1rn14is015/watchloop-mcp)
- **npm Package:** [watchloop-mcp](https://www.npmjs.com/package/watchloop-mcp)

## Features

- **Heartbeat Loops (Dead Man's Switch):** List, create, update, pause, resume, delete, and inspect ping history for cron jobs, backups, and ETL pipelines.
- **HTTP Endpoint Checks:** Create and manually trigger active HTTP health checks.
- **Scheduled Cron Jobs:** Create, update, pause, resume, delete, run on-demand, and inspect execution logs for outbound cron jobs.
- **Executive Overview:** Summarize active, down, and paused monitors plus open incidents.

## Prerequisites

1. A [WatchLoop](https://watchloop.live) account (Free tier includes 5 loops forever).
2. A WatchLoop API key (`wl_...`), generated in **Dashboard → Settings → API keys**.

## Installation & Client Configuration

### Claude Desktop / Cursor / Windsurf

Add `watchloop` to your MCP configuration (`claude_desktop_config.json` or `.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "watchloop": {
      "command": "npx",
      "args": ["-y", "watchloop-mcp"],
      "env": {
        "WATCHLOOP_API_KEY": "wl_your_api_key_here"
      }
    }
  }
}
```

### Claude Code CLI

```bash
claude mcp add watchloop -e WATCHLOOP_API_KEY=wl_your_api_key_here -- npx -y watchloop-mcp
```

### Direct Streamable HTTP (Alternative)

WatchLoop also hosts a remote Streamable HTTP MCP endpoint at `https://watchloop.live/api/mcp` with `Authorization: Bearer wl_your_api_key_here`. See the [WatchLoop MCP documentation](https://watchloop.live/docs/mcp) for details.

## Environment Variables

| Variable | Required | Description |
| :--- | :--- | :--- |
| `WATCHLOOP_API_KEY` | Yes | Your WatchLoop API key (`wl_...`) |
| `WATCHLOOP_API_URL` | No | Override MCP API endpoint (default: `https://watchloop.live/api/mcp`) |

## Available Tools (19)

| Tool | Description |
| :--- | :--- |
| `get_overview` | Executive summary of loops, cron jobs, and open incidents |
| `list_loops` | List all heartbeat and HTTP check loops |
| `get_loop` | Get full details of a loop by ID or slug |
| `create_loop` | Create a new heartbeat or HTTP check loop |
| `update_loop` | Update an existing loop's schedule or settings |
| `delete_loop` | Permanently delete a loop and its history |
| `pause_loop` | Pause monitoring and alerts for a loop |
| `resume_loop` | Resume monitoring for a paused loop |
| `get_loop_pings` | Get recent ping timestamps, durations, and IPs |
| `trigger_loop_check` | Trigger an immediate HTTP check for an HTTP loop |
| `list_cron_jobs` | List all outbound scheduled cron jobs |
| `get_cron_job` | Get full details of a cron job |
| `create_cron_job` | Create a new scheduled cron job |
| `update_cron_job` | Update an existing cron job |
| `delete_cron_job` | Permanently delete a cron job |
| `pause_cron_job` | Pause a scheduled cron job |
| `resume_cron_job` | Resume a paused cron job |
| `run_cron_job` | Immediately execute a cron job and return its response |
| `get_cron_job_runs` | Get execution history and logs for a cron job |

## Development

```bash
npm install
npm test
```

## License

[MIT](LICENSE)
