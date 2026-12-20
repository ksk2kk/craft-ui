#!/usr/bin/env node
// PostToolUse deterministic UI & motion craft guard for Antigravity and Claude Code.
// Automatically audits every edited .vue/.tsx/.jsx/.css/.scss/.html file and injects exact violations back to the agent.
// Zero external dependencies; always emits valid protojson/Claude hook JSON on stdout.
import { existsSync, readFileSync } from 'node:fs'
import { isAbsolute, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { auditSource } from '../skills/craft-ui/scripts/audit-ui-craft.mjs'

const UI_FILE_RE = /\.(?:vue|tsx|jsx|css|scss|html)$/i

export function extractTargetPath(payload) {
  if (!payload || typeof payload !== 'object') return { host: 'unknown', filePath: '', cwd: '' }

  if (payload.toolCall && typeof payload.toolCall === 'object') {
    if (payload.error) return { host: 'antigravity', filePath: '', cwd: '' }
    let args = payload.toolCall.args
    if (typeof args === 'string') {
      try {
        args = JSON.parse(args)
      } catch {
        args = {}
      }
    }
    if (!args || typeof args !== 'object') return { host: 'antigravity', filePath: '', cwd: '' }
    const fp = args.Path || args.TargetFile || args.file_path || args.path || ''
    const cwd = payload.cwd || (Array.isArray(payload.workspacePaths) ? payload.workspacePaths[0] : '') || ''
    return { host: 'antigravity', filePath: typeof fp === 'string' ? fp : '', cwd }
  }

  if (payload.tool_input && typeof payload.tool_input === 'object') {
    const fp = payload.tool_input.file_path || payload.tool_input.path || ''
    const cwd = payload.cwd || ''
    return { host: 'claude', filePath: typeof fp === 'string' ? fp : '', cwd }
  }

  return { host: 'unknown', filePath: '', cwd: '' }
}

export function evaluatePostEditPayload(payload) {
  const { host, filePath, cwd } = extractTargetPath(payload)
  if (!filePath || !UI_FILE_RE.test(filePath)) return {}

  const absPath = isAbsolute(filePath) ? filePath : resolve(cwd || process.cwd(), filePath)
  if (!existsSync(absPath)) return {}

  const raw = readFileSync(absPath, 'utf8')
  const rel = cwd ? relative(cwd, absPath) : filePath
  const violations = auditSource(rel, raw)
  if (violations.length === 0) return {}

  const shown = violations
    .slice(0, 15)
    .map((v) => `  ${v.file}:${v.line} [${v.rule}] ${v.detail}`)
    .join('\n')
  const more = violations.length > 15 ? `\n  ...and ${violations.length - 15} more` : ''
  const msg =
    `[craft-ui PostToolUse guard] File saved, BUT ${violations.length} UI/motion craft violation(s) MUST be fixed before continuing:\n` +
    `${shown}${more}\n` +
    `Fix the root cause or justify an intentional exception with /* craft-ui-ok: reason */.`

  if (host === 'antigravity') {
    return { overwriteResult: msg }
  }
  if (host === 'claude') {
    return {
      decision: 'block',
      reason: `[craft-ui] ${violations.length} UI craft violation(s) in ${rel}`,
      hookSpecificOutput: {
        hookEventName: 'PostToolUse',
        additionalContext: msg,
      },
    }
  }
  return { reason: msg }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const chunks = []
  process.stdin.on('data', (c) => chunks.push(c))
  process.stdin.on('end', () => {
    const raw = Buffer.concat(chunks).toString('utf8').trim()
    if (!raw) {
      process.stdout.write('{}\n')
      return
    }
    try {
      const payload = JSON.parse(raw)
      process.stdout.write(`${JSON.stringify(evaluatePostEditPayload(payload))}\n`)
    } catch {
      process.stdout.write('{}\n')
    }
  })
}
