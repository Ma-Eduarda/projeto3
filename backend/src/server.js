import 'dotenv/config';
import express from 'express';
import rotas from './routes/pedidos.js';

const app = express();
app.use(express.json());

// CORS simples, para o front poder chamar a API de outro endereço se precisar
app.use((req, res, proximo) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  res.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  proximo();
});

app.get('/api/saude', (req, res) => res.json({ ok: true }));
app.use('/api', rotas);

const porta = process.env.PORTA || 3000;
app.listen(porta, '0.0.0.0', () => console.log(`API rodando na porta ${porta}`));
