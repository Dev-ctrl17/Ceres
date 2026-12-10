import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv } from 'vite';

const APP_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const fileEnv = loadEnv('production', APP_DIR, '');
const requiredVariables = [
  'VITE_SUPABASE_URL',
  'VITE_SUPABASE_ANON_KEY',
  'SUPABASE_URL',
  'SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
];
const missingVariables = requiredVariables.filter((name) => (
  !(process.env[name] ?? fileEnv[name])?.trim()
));

if (missingVariables.length > 0) {
  console.error(`[build] Missing required environment variables: ${missingVariables.join(', ')}`);
  process.exitCode = 1;
}
