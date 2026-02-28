const Redis = require('ioredis');

const redis = new Redis({
  sentinels: [
    { host: '127.0.0.1', port: 26379 },
    { host: '127.0.0.1', port: 26380 },
    { host: '127.0.0.1', port: 26381 },
  ],
  name: 'mymaster'
});

(async () => {
  await redis.set('chave4', 'funcionando');
  const value = await redis.get('chave4');
  console.log(value);
})();
