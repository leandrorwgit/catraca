const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const pidFile = path.join(root, 'data', 'server.pid');
fs.mkdirSync(path.dirname(pidFile), { recursive: true });
if (fs.existsSync(pidFile)) {
  const pid = Number(fs.readFileSync(pidFile, 'utf8'));
  try { process.kill(pid, 0); console.log(`Catraca já está em execução (PID ${pid}).`); process.exit(0); } catch { fs.rmSync(pidFile); }
}
const child = spawn(process.execPath, [path.join(root, 'server.js')], { cwd: root, detached: true, stdio: 'ignore', env: process.env });
child.unref();
fs.writeFileSync(pidFile, String(child.pid));
console.log(`Catraca iniciada (PID ${child.pid}) em http://localhost:${process.env.PORT || 3000}`);
