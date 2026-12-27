const { randomBytes } = require('node:crypto');
const { spawn, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const net = require('node:net');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');

const project = path.resolve(__dirname, '..');
const local = path.join(project, '.local');
const backend = path.join(project, 'backend');
const frontend = path.join(project, 'frontend');
const mongoUri = 'mongodb://127.0.0.1:27027/club_orbite';

function listening(port) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host: '127.0.0.1', port });
    socket.setTimeout(400);
    for (const event of ['error', 'timeout', 'connect']) {
      socket.once(event, () => {
        socket.destroy();
        resolve(event === 'connect');
      });
    }
  });
}

async function launch(command, args, cwd, port, logName) {
  const log = fs.openSync(path.join(local, logName + '.log'), 'a');
  const process = spawn(command, args, { cwd, detached: true, windowsHide: true, stdio: ['ignore', log, log] });
  fs.closeSync(log);
  let launchError;
  process.on('error', (error) => { launchError = error; });
  process.unref();
  for (let attempt = 0; attempt < 80; attempt++) {
    if (await listening(port)) return;
    if (launchError || process.exitCode !== null) break;
    await delay(250);
  }
  throw new Error('Le processus ne démarre pas. Consulte .local/' + logName + '.log.');
}

function install(cwd, packageName) {
  if (fs.existsSync(path.join(cwd, 'node_modules', packageName, 'package.json'))) return;
  const result = spawnSync('npm.cmd ci', { cwd, stdio: 'inherit', shell: true });
  if (result.status !== 0) throw new Error('Échec de npm ci dans ' + cwd);
}

function mongoExecutable() {
  for (const directory of (process.env.PATH || '').split(path.delimiter)) {
    const executable = path.join(directory, 'mongod.exe');
    if (fs.existsSync(executable)) return executable;
  }
  const root = path.join(process.env.ProgramFiles, 'MongoDB', 'Server');
  if (fs.existsSync(root)) {
    for (const version of fs.readdirSync(root).sort().reverse()) {
      const executable = path.join(root, version, 'bin', 'mongod.exe');
      if (fs.existsSync(executable)) return executable;
    }
  }
  throw new Error('MongoDB Server est introuvable. Consulte la section Atlas du README.');
}

async function main() {
  fs.mkdirSync(local, { recursive: true });
  const envFile = path.join(backend, '.env');
  if (!fs.existsSync(envFile)) {
    fs.writeFileSync(envFile, [
      'MONGODB_URI=' + mongoUri,
      'JWT_SECRET=' + randomBytes(48).toString('hex'),
      'CLIENT_ORIGIN=http://localhost:5173',
      'PORT=5055',
    ].join('\n') + '\n', { flag: 'wx' });
  }
  const env = require('node:util').parseEnv(fs.readFileSync(envFile, 'utf8'));
  if (env.PORT && env.PORT !== '5055') throw new Error('Pour un autre port, utilise les commandes du README.');
  if (env.MONGODB_URI === mongoUri && !(await listening(27027))) {
    const data = path.join(local, 'mongodb');
    fs.mkdirSync(data, { recursive: true });
    await launch(mongoExecutable(), ['--bind_ip', '127.0.0.1', '--port', '27027', '--dbpath', data], project, 27027, 'mongodb');
  }

  install(backend, 'express');
  install(frontend, 'vite');
  if (!(await listening(5055))) await launch(process.execPath, ['server.js'], backend, 5055, 'api');
  const health = await fetch('http://127.0.0.1:5055/api/health', { signal: AbortSignal.timeout(5000) });
  if (!health.ok || (await health.json()).service !== 'Club Orbite API') {
    throw new Error('Vérifie le port 5055 et le journal .local/api.log.');
  }
  if (!(await listening(5173))) {
    await launch(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--strictPort'], frontend, 5173, 'vite');
  }
  const page = await fetch('http://127.0.0.1:5173/', { signal: AbortSignal.timeout(5000) });
  if (!(await page.text()).includes('<title>Club Orbite')) throw new Error('Une autre application utilise le port 5173.');
  console.log('Club Orbite est prêt sur http://localhost:5173');
  console.log('API : http://localhost:5055/api/health');
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
