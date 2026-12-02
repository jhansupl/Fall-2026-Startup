const { WebSocketServer, WebSocket } = require('ws');
const cookie = require('cookie');
const uuid = require('uuid');
const DB = require('./database.js');

// Attaches a WebSocket listener at /ws to the HTTP server and relays each racer's progress to everyone else.
function peerProxy(httpServer) {
  const wss = new WebSocketServer({ noServer: true });

  // Only upgrade requests for /ws; the name comes from the signed-in user's auth cookie, never from the client.
  httpServer.on('upgrade', async (request, socket, head) => {
    if (request.url !== '/ws') return socket.destroy();
    const token = cookie.parse(request.headers.cookie || '').token;
    const user = await DB.getUserByToken(token);
    wss.handleUpgrade(request, socket, head, (ws) => {
      ws.id = uuid.v4();
      ws.racerName = user ? user.username : 'Guest';
      wss.emit('connection', ws);
    });
  });

  function broadcast(sender, message) {
    const data = JSON.stringify(message);
    wss.clients.forEach((client) => {
      if (client !== sender && client.readyState === WebSocket.OPEN) client.send(data);
    });
  }

  wss.on('connection', (ws) => {
    ws.isAlive = true;
    ws.on('pong', () => (ws.isAlive = true));

    ws.on('message', (data) => {
      let msg;
      try {
        msg = JSON.parse(data);
      } catch {
        return;
      }
      if (msg.type !== 'progress' || typeof msg.pct !== 'number') return;
      const pct = Math.max(0, Math.min(100, Math.round(msg.pct)));
      broadcast(ws, { type: 'progress', id: ws.id, name: ws.racerName, pct });
    });

    ws.on('close', () => broadcast(ws, { type: 'leave', id: ws.id }));
  });

  // Drop connections that stop answering pings.
  setInterval(() => {
    wss.clients.forEach((client) => {
      if (!client.isAlive) return client.terminate();
      client.isAlive = false;
      client.ping();
    });
  }, 10000);
}

module.exports = { peerProxy };
