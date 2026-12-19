import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

const backend = resolve(import.meta.dirname, '../Debt_back');
const configFor = (target: string): import('vite').UserConfig => ({
  server: { proxy: { '/api': target } },
  plugins: [
    react(),
    {
      name: 'local-debt-api',
      async configureServer(server) {
        if (!server.config.env.VITE_API_URL && existsSync(resolve(backend, 'src/server.ts'))) {
          const ready = () =>
            fetch(target + '/health', { method: 'HEAD', signal: AbortSignal.timeout(2000) }).then(
              (response) =>
                response.ok ? true : Promise.reject(new Error('API health check failed')),
              (error) => (error.cause?.code === 'ECONNREFUSED' ? false : Promise.reject(error)),
            );
          let child: ReturnType<typeof spawn> | undefined;
          let closed = false;
          function stop() {
            closed = true;
            child?.kill();
            process.off('exit', stop);
          }
          process.once('exit', stop);
          server.httpServer?.once('close', stop);

          async function start() {
            if (!(await ready()) && !closed) {
              const output = mkdtempSync(resolve(tmpdir(), 'debt-api-'));
              const cleanup = () => rmSync(output, { recursive: true, force: true });
              try {
                execFileSync(
                  process.execPath,
                  ['node_modules/typescript/bin/tsc', '--outDir', output],
                  {
                    cwd: backend,
                    stdio: 'inherit',
                  },
                );
              } catch (error) {
                cleanup();
                throw error;
              }
              const api = spawn(process.execPath, [resolve(output, 'server.js')], {
                cwd: backend,
                stdio: 'inherit',
                env: {
                  ...process.env,
                  PORT: new URL(target).port,
                  NODE_PATH: resolve(backend, 'node_modules'),
                },
              });
              child = api;
              api.once('error', console.error);
              api.once('close', () => {
                if (child === api) child = undefined;
                cleanup();
              });
              let healthy = false;
              for (let i = 0; i < 80 && !closed; i++) {
                await delay(125);
                healthy = await ready();
                if (healthy) break;
                if (api.exitCode !== null) break;
              }
              if (!healthy) {
                api.kill();
                throw new Error('Debt API failed to start on ' + target);
              }
            }
          }

          let starting: Promise<void> | undefined;
          const ensureApi = () =>
            starting ??
            (child && child.exitCode === null && !child.killed
              ? Promise.resolve()
              : (starting = start().finally(() => {
                  starting = undefined;
                })));
          server.middlewares.use('/api', (_req, _res, next) => {
            ensureApi().then(() => next(), next);
          });
          await ensureApi();
        }
      },
    },
  ],
});
export default defineConfig(({ mode }) =>
  configFor('http://127.0.0.1:' + (loadEnv(mode, backend, 'PORT').PORT || '4000')),
);
