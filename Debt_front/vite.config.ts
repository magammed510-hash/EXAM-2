import { execFileSync, spawn } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const backend = resolve(import.meta.dirname, '../Debt_back')
  const port = loadEnv(mode, backend, 'PORT').PORT || '4000'
  const target = 'http://127.0.0.1:' + port

  return {
    server: { proxy: { '/api': target } },
    plugins: [
      react(),
      {
        name: 'local-debt-api',
        async configureServer(server) {
          if (server.config.env.VITE_API_URL || !existsSync(resolve(backend, 'src/server.ts')))
            return

          async function ready() {
            try {
              const response = await fetch(target + '/health', {
                method: 'HEAD',
                signal: AbortSignal.timeout(2000),
              })
              if (!response.ok) throw new Error('API health check failed')
              return true
            } catch (error) {
              if ((error as { cause?: NodeJS.ErrnoException }).cause?.code === 'ECONNREFUSED')
                return false
              throw error
            }
          }

          let child: ReturnType<typeof spawn> | undefined
          let closed = false
          function stop() {
            closed = true
            child?.kill()
            process.off('exit', stop)
          }
          process.once('exit', stop)
          server.httpServer?.once('close', stop)

          async function start() {
            if (await ready()) return
            if (closed) return
            const output = mkdtempSync(resolve(tmpdir(), 'debt-api-'))
            const cleanup = () => rmSync(output, { recursive: true, force: true })
            try {
              execFileSync(
                process.execPath,
                ['node_modules/typescript/bin/tsc', '--outDir', output],
                {
                  cwd: backend,
                  stdio: 'inherit',
                },
              )
            } catch (error) {
              cleanup()
              throw error
            }
            const api = spawn(process.execPath, [resolve(output, 'server.js')], {
              cwd: backend,
              stdio: 'inherit',
              env: {
                ...process.env,
                PORT: port,
                NODE_PATH: resolve(backend, 'node_modules'),
              },
            })
            child = api
            api.once('error', console.error)
            api.once('close', () => {
              if (child === api) child = undefined
              cleanup()
            })
            for (let i = 0; i < 80 && !closed; i++) {
              await delay(125)
              if (await ready()) return
              if (api.exitCode !== null) break
            }
            api.kill()
            throw new Error('Debt API failed to start on ' + target)
          }

          let starting: Promise<void> | undefined
          function ensureApi() {
            if (starting) return starting
            if (child && child.exitCode === null && !child.killed) return Promise.resolve()
            starting = start().finally(() => {
              starting = undefined
            })
            return starting
          }

          server.middlewares.use('/api', (_req, _res, next) => {
            ensureApi().then(() => next(), next)
          })
          await ensureApi()
        },
      },
    ],
  }
})
