import amqp from 'amqplib';

let promessaCanal = null;
let modoWorker = false;

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

async function conectar() {
  const conexao = await amqp.connect(process.env.RABBIT_URL);
  conexao.on('error', (erro) => console.error('Erro no RabbitMQ:', erro.message));
  conexao.on('close', () => {
    promessaCanal = null;
    if (modoWorker) {
      // o container/pod reinicia sozinho e volta a consumir a fila
      console.error('Conexão com o RabbitMQ caiu. Reiniciando o worker...');
      process.exit(1);
    }
  });
  const canal = await conexao.createChannel();
  canal.on('error', (erro) => console.error('Erro no canal:', erro.message));
  canal.prefetch(1); // a cozinha pega um pedido por vez
  return canal;
}

function obterCanal() {
  if (!promessaCanal) {
    promessaCanal = conectar().catch((erro) => {
      promessaCanal = null;
      throw erro;
    });
  }
  return promessaCanal;
}

export async function publicarMensagem(nomeFila, conteudo) {
  const canal = await obterCanal();
  await canal.assertQueue(nomeFila, { durable: true });
  canal.sendToQueue(nomeFila, Buffer.from(JSON.stringify(conteudo)), { persistent: true });
}

export async function contarMensagensNaFila(nomeFila) {
  const canal = await obterCanal();
  const info = await canal.assertQueue(nomeFila, { durable: true });
  return info.messageCount;
}

// Worker: fica tentando conectar até o RabbitMQ estar no ar
export async function consumirFila(nomeFila, tratar) {
  modoWorker = true;
  while (true) {
    try {
      const canal = await obterCanal();
      await canal.assertQueue(nomeFila, { durable: true });
      await canal.consume(nomeFila, async (mensagem) => {
        if (!mensagem) return;
        try {
          await tratar(JSON.parse(mensagem.content.toString()));
          canal.ack(mensagem);
        } catch (erro) {
          // se o banco cair, o pedido volta para a fila e nada se perde
          console.error('Falhou ao processar, devolvendo para a fila:', erro.message);
          await esperar(2000);
          canal.nack(mensagem, false, true);
        }
      });
      console.log('Conectado ao RabbitMQ, consumindo a fila.');
      return;
    } catch (erro) {
      console.log('RabbitMQ indisponível, tentando de novo em 3s...');
      await esperar(3000);
    }
  }
}
