import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const serverPath = resolve(__dirname, '../dist/index.js')

test('stdio JSON-RPC initialize and tools/list handshake', async () => {
  const child = spawn('node', [serverPath], {
    stdio: ['pipe', 'pipe', 'pipe'],
  })

  let stdout = ''
  let stderr = ''
  child.stdout.on('data', (chunk) => {
    stdout += chunk.toString()
  })
  child.stderr.on('data', (chunk) => {
    stderr += chunk.toString()
  })

  const initReq = JSON.stringify({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'handshake-test', version: '1.0.0' },
    },
  })

  const initializedNotif = JSON.stringify({
    jsonrpc: '2.0',
    method: 'notifications/initialized',
  })

  const listReq = JSON.stringify({
    jsonrpc: '2.0',
    id: 2,
    method: 'tools/list',
    params: {},
  })

  child.stdin.write(`${initReq}\n${initializedNotif}\n${listReq}\n`)
  child.stdin.end()

  await new Promise((resolvePromise, rejectPromise) => {
    child.on('error', rejectPromise)
    child.on('close', (code) => {
      if (code !== 0) {
        rejectPromise(new Error(`Process exited with code ${code}: ${stderr}`))
      } else {
        resolvePromise(undefined)
      }
    })
  })

  const lines = stdout
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line))

  assert.equal(lines.length, 2, `Expected 2 JSON-RPC responses, got ${lines.length}`)

  const [initRes, listRes] = lines
  assert.equal(initRes.id, 1)
  assert.equal(initRes.result.protocolVersion, '2024-11-05')
  assert.equal(initRes.result.serverInfo.name, 'watchloop-mcp')

  assert.equal(listRes.id, 2)
  assert.ok(Array.isArray(listRes.result.tools))
  assert.equal(listRes.result.tools.length, 19)

  for (const tool of listRes.result.tools) {
    assert.ok(tool.name, 'Tool missing name')
    assert.ok(tool.description, `Tool ${tool.name} missing description`)
    assert.ok(tool.annotations, `Tool ${tool.name} missing annotations`)
    assert.equal(typeof tool.annotations.title, 'string')
    assert.equal(typeof tool.annotations.readOnlyHint, 'boolean')
    assert.equal(typeof tool.annotations.destructiveHint, 'boolean')
    assert.equal(typeof tool.annotations.idempotentHint, 'boolean')
    assert.equal(typeof tool.annotations.openWorldHint, 'boolean')
  }
})
