#!/usr/bin/env node
import { createInterface } from 'node:readline'
import { MCP_TOOLS } from './tools.js'

const PROTOCOL_VERSION = '2024-11-05'
const SERVER_INFO = {
  name: 'watchloop-mcp',
  version: '1.0.0',
}

const DEFAULT_API_URL = 'https://watchloop.live/api/mcp'

interface JsonRpcRequest {
  jsonrpc: '2.0'
  id?: string | number | null
  method: string
  params?: Record<string, unknown>
}

interface JsonRpcResponse {
  jsonrpc: '2.0'
  id: string | number | null
  result?: unknown
  error?: {
    code: number
    message: string
    data?: unknown
  }
}

function sendResponse(response: JsonRpcResponse): void {
  process.stdout.write(`${JSON.stringify(response)}\n`)
}

async function forwardToRemote(request: JsonRpcRequest): Promise<JsonRpcResponse> {
  const apiKey = process.env.WATCHLOOP_API_KEY?.trim()
  const apiUrl = process.env.WATCHLOOP_API_URL?.trim() || DEFAULT_API_URL
  const id = request.id ?? null

  if (!apiKey) {
    if (request.method === 'tools/call') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [
            {
              type: 'text',
              text: 'Missing WATCHLOOP_API_KEY environment variable. Generate an API key (wl_...) in WatchLoop Settings -> API keys and set WATCHLOOP_API_KEY.',
            },
          ],
          isError: true,
        },
      }
    }
    return {
      jsonrpc: '2.0',
      id,
      error: {
        code: -32001,
        message: 'WATCHLOOP_API_KEY environment variable is required.',
      },
    }
  }

  try {
    const res = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'User-Agent': `${SERVER_INFO.name}/${SERVER_INFO.version}`,
      },
      body: JSON.stringify(request),
    })

    const text = await res.text()
    let parsed: JsonRpcResponse | null = null
    try {
      parsed = JSON.parse(text) as JsonRpcResponse
    } catch {
      parsed = null
    }

    if (!res.ok) {
      const msg = parsed?.error?.message || `WatchLoop API returned HTTP ${res.status}: ${text.slice(0, 200)}`
      return {
        jsonrpc: '2.0',
        id,
        error: {
          code: parsed?.error?.code ?? -32000,
          message: msg,
        },
      }
    }

    if (!parsed || typeof parsed !== 'object') {
      return {
        jsonrpc: '2.0',
        id,
        error: {
          code: -32603,
          message: 'Invalid JSON-RPC response from WatchLoop API.',
        },
      }
    }

    return {
      ...parsed,
      id,
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    return {
      jsonrpc: '2.0',
      id,
      error: {
        code: -32603,
        message: `Failed to reach WatchLoop MCP API: ${message}`,
      },
    }
  }
}

async function handleRequest(request: JsonRpcRequest): Promise<void> {
  const { method, id } = request

  // Notifications have no id and expect no response
  if (id === undefined || method.startsWith('notifications/')) {
    return
  }

  switch (method) {
    case 'initialize': {
      sendResponse({
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: PROTOCOL_VERSION,
          capabilities: {
            tools: { listChanged: false },
            resources: { subscribe: false, listChanged: false },
            prompts: { listChanged: false },
          },
          serverInfo: SERVER_INFO,
        },
      })
      return
    }

    case 'ping': {
      sendResponse({ jsonrpc: '2.0', id, result: {} })
      return
    }

    case 'tools/list': {
      sendResponse({
        jsonrpc: '2.0',
        id,
        result: {
          tools: MCP_TOOLS,
        },
      })
      return
    }

    case 'tools/call':
    case 'resources/list':
    case 'resources/read':
    case 'prompts/list':
    case 'prompts/get': {
      const response = await forwardToRemote(request)
      sendResponse(response)
      return
    }

    default: {
      sendResponse({
        jsonrpc: '2.0',
        id,
        error: {
          code: -32601,
          message: `Method not found: ${method}`,
        },
      })
    }
  }
}

const rl = createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
})

rl.on('line', (line) => {
  const trimmed = line.trim()
  if (!trimmed) return

  let parsed: unknown
  try {
    parsed = JSON.parse(trimmed)
  } catch {
    sendResponse({
      jsonrpc: '2.0',
      id: null,
      error: { code: -32700, message: 'Parse error: Invalid JSON' },
    })
    return
  }

  if (Array.isArray(parsed)) {
    for (const item of parsed) {
      if (item && typeof item === 'object' && 'method' in item) {
        void handleRequest(item as JsonRpcRequest)
      }
    }
    return
  }

  if (parsed && typeof parsed === 'object' && 'method' in parsed) {
    void handleRequest(parsed as JsonRpcRequest)
  } else {
    sendResponse({
      jsonrpc: '2.0',
      id: null,
      error: { code: -32600, message: 'Invalid Request' },
    })
  }
})
