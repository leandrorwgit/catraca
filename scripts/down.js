const fs = require('node:fs');
const path = require('node:path');
const pidFile = path.resolve(__dirname, '../data/server.pid');
if (!fs.existsSync(pidFile)) { console.log('Catraca já está parada.'); process.exit(0); }
const pid = Number(fs.readFileSync(pidFile, 'utf8'));
try { process.kill(pid, 'SIGTERM'); console.log(`Catraca encerrada (PID ${pid}).`); } catch { console.log('Processo já estava encerrado.'); }
fs.rmSync(pidFile, { force: true });
