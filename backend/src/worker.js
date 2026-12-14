import 'dotenv/config';
import { consumirFila } from './config/fila.js';
import { NOME_FILA, processarRequisicao } from './services/pedidos.js';

consumirFila(NOME_FILA, processarRequisicao);
console.log('Cozinha (worker) aguardando pedidos na fila...');
