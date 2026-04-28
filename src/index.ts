import * as net from 'net';
import { RespParser } from './parser';
import { handleCommand } from './commands';

const PORT = 6379;
const HOST = '127.0.0.1';

const server = net.createServer((socket) => {
  const parser = new RespParser();
  let buffer = '';

  socket.on('data', (data) => {
    buffer += data.toString();
    processBuffer();
  });

  function processBuffer() {
    parser.append(buffer);
    buffer = '';
    let cmd: string[] | null;
    while ((cmd = parser.parse() as string[] | null) !== null) {
      if (cmd && Array.isArray(cmd)) {
        const response = handleCommand(cmd);
        socket.write(response);
      }
    }
  }

  socket.on('error', (err) => {
    console.error('Socket error:', err.message);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Redis server running on ${HOST}:${PORT}`);
});

process.on('SIGINT', () => {
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
