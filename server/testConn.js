const net = require('net');
const client = net.createConnection({ host: 'smtp.gmail.com', port: 465 }, () => {
  console.log('Connected to smtp.gmail.com:465');
  client.end();
});
client.on('error', (err) => {
  console.error('Connection error:', err);
});
client.setTimeout(5000, () => {
    console.log('Connection timed out');
    client.destroy();
});
