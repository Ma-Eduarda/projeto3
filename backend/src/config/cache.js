import Redis from 'ioredis';

export const cache = new Redis({
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORTA,
  password: process.env.REDIS_SENHA || undefined, // opcional: só se o Redis tiver senha
  connectTimeout: 3000,
  maxRetriesPerRequest: 1, // falha rápido em vez de travar a requisição
});

cache.on('error', (erro) => console.error('Erro no Redis:', erro.message));
