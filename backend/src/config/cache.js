import Redis from 'ioredis';

export const cache = new Redis({
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORTA,
  connectTimeout: 3000,
  maxRetriesPerRequest: 1, // falha rápido em vez de travar a requisição
});

cache.on('error', (erro) => console.error('Erro no Redis:', erro.message));
