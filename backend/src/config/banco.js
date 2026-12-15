import pg from 'pg';

export const banco = new pg.Pool({
  host: process.env.PG_HOST,
  port: process.env.PG_PORTA,
  user: process.env.PG_USUARIO,
  password: process.env.PG_SENHA,
  database: process.env.PG_BANCO,
  connectionTimeoutMillis: 3000, // não ficar travado se o banco estiver fora
});

banco.on('error', (erro) => console.error('Erro no Postgres:', erro.message));
