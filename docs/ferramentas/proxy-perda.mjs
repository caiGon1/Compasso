// Proxy de teste: 127.0.0.1:5174 -> 127.0.0.1:5173.
// Quando "armado" para um caminho, deixa o POST chegar ao servidor, espera a resposta
// completa e destrói a conexão com o navegador sem repassá-la (resposta perdida na rede).
// Controle fora da página: GET /__proxy/arm?path=/api/complete e GET /__proxy/log.
import http from 'node:http';
import net from 'node:net';
const UP = { host: '127.0.0.1', port: 5173 };
let armed = null;
const log = [];
const server = http.createServer((req, res) => {
  if (req.url.startsWith('/__proxy/arm')) {
    armed = new URL(req.url, 'http://x').searchParams.get('path');
    res.end('armado para ' + armed + '\n');
    return;
  }
  if (req.url === '/__proxy/log') {
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify(log, null, 1));
    return;
  }
  const up = http.request({ ...UP, method: req.method, path: req.url, headers: req.headers }, (ur) => {
    if (armed && req.method === 'POST' && req.url === armed) {
      armed = null;
      const chunks = [];
      ur.on('data', (c) => chunks.push(c));
      ur.on('end', () => {
        log.push({ quando: new Date().toISOString(), url: req.url, statusDoServidor: ur.statusCode, corpoDoServidor: Buffer.concat(chunks).toString().slice(0, 400), acao: 'resposta descartada; conexão com o navegador destruída' });
        req.socket.destroy();
      });
      return;
    }
    res.writeHead(ur.statusCode, ur.headers);
    ur.pipe(res);
  });
  up.on('error', () => { if (!res.headersSent) res.writeHead(502); res.end(); });
  req.pipe(up);
});
server.on('upgrade', (req, sock, head) => {
  const u = net.connect(UP.port, UP.host, () => {
    u.write(`${req.method} ${req.url} HTTP/1.1\r\n` + Object.entries(req.headers).map(([k, v]) => `${k}: ${v}`).join('\r\n') + '\r\n\r\n');
    u.write(head);
    u.pipe(sock);
    sock.pipe(u);
  });
  u.on('error', () => sock.destroy());
  sock.on('error', () => u.destroy());
});
server.listen(5174, '127.0.0.1', () => console.log('proxy em http://127.0.0.1:5174'));
