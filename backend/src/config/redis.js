// const Redis = require('ioredis');
// const env = require('./env');

// const publisher = new Redis(env.redisUrl);
// const subscriber = new Redis(env.redisUrl);

// publisher.on('error', (err) => console.error('Redis publisher error', err));
// subscriber.on('error', (err) => console.error('Redis subscriber error', err));

const publisher = { publish: async () => {}, on: () => {} };
const subscriber = { subscribe: () => {}, on: () => {} };

module.exports = { publisher, subscriber };
