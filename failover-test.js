const Redis = require('ioredis');

const redis = new Redis({
  sentinels: [
    { host: '127.0.0.1', port: 26379 },
    { host: '127.0.0.1', port: 26380 },
    { host: '127.0.0.1', port: 26381 },
  ],
  name: 'mymaster',
  enableOfflineQueue: false,
  commandTimeout: 2000,
  sentinelRetryStrategy: (times) => Math.min(times * 200, 2000),
  reconnectOnError: (err) => {
    if (err.message.includes('READONLY')) return true;
    if (err.message.includes('ETIMEDOUT')) return true;
    return false;
  },
});

let counter = 0;
let outageStart = null;

redis.on('connect', () => {
  console.log('Connected');
  if (outageStart) {
    const downtime = Date.now() - outageStart;
    console.log('Recovered after', downtime, 'ms');
    outageStart = null;
  }
});

redis.on('reconnecting', () => console.log('Reconnecting...'));
redis.on('end', () => console.log('Connection ended'));
redis.on('ready', () => console.log('READY'));
redis.on('close', () => console.log('CLOSE'));

redis.on('error', (err) => {
  if (!outageStart) {
    outageStart = Date.now();
    console.log('OUTAGE START');
  }
});

setInterval(async () => {
  try {
    counter++;
    await redis.set('contador', counter);
    const value = await redis.get('contador');
    console.log('OK:', value);
  } catch (err) {
    console.log('Write failed:', err.message);
  }
}, 300);