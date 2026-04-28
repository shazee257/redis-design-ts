const net = require('net');

function sendCommand(...args) {
  return new Promise((resolve) => {
    const client = net.connect(6379, '127.0.0.1');
    const cmd = args.map(a => `$${a.length}\r\n${a}`).join('\r\n');
    client.write(`*${args.length}\r\n${cmd}\r\n`);
    client.on('data', (data) => {
      resolve(data.toString().trim());
      client.end();
    });
  });
}

(async () => {
  console.log('PING:', await sendCommand('PING'));
  console.log('SET:', await sendCommand('SET', 'name', 'Alice'));
  console.log('GET:', await sendCommand('GET', 'name'));
  console.log('EXISTS:', await sendCommand('EXISTS', 'name'));
  console.log('DEL:', await sendCommand('DEL', 'name'));
  console.log('GET after DEL:', await sendCommand('GET', 'name'));
})();
