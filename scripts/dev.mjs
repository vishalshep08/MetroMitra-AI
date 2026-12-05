import { spawn } from 'node:child_process';

const isWindows = process.platform === 'win32';
const npxCmd = isWindows ? 'npx.cmd' : 'npx';

const serverProc = spawn(npxCmd, ['tsx', 'watch', 'server/index.ts'], {
  stdio: 'inherit',
  env: { ...process.env, PORT: process.env.PORT || '8787' },
});

const clientProc = spawn(npxCmd, ['vite'], {
  stdio: 'inherit',
  env: process.env,
});

function shutdown(signal) {
  serverProc.kill(signal);
  clientProc.kill(signal);
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
