import json
import os
import time

import pika


def _conectar(com_limite_de_tempo=True):
    parametros = pika.URLParameters(os.environ['RABBIT_URL'])
    if com_limite_de_tempo:
        parametros.socket_timeout = 3
        parametros.blocked_connection_timeout = 3
    return pika.BlockingConnection(parametros)


def publicar_mensagem(nome_fila, conteudo):
    """Coloca uma mensagem na fila. Uma conexão por operação (o pika não é seguro entre threads)."""
    conexao = _conectar()
    try:
        canal = conexao.channel()
        canal.queue_declare(queue=nome_fila, durable=True)  # a fila sobrevive a um reinício do RabbitMQ
        canal.basic_publish(
            exchange='',
            routing_key=nome_fila,
            body=json.dumps(conteudo),
            properties=pika.BasicProperties(delivery_mode=2),  # mensagem persistente (gravada em disco)
        )
    finally:
        conexao.close()


def contar_mensagens_na_fila(nome_fila):
    conexao = _conectar()
    try:
        canal = conexao.channel()
        info = canal.queue_declare(queue=nome_fila, durable=True)
        return info.method.message_count
    finally:
        conexao.close()


def consumir_fila(nome_fila, tratar):
    """Worker: fica tentando conectar até o RabbitMQ estar no ar e processa a fila, um pedido por vez."""
    while True:
        try:
            conexao = _conectar(com_limite_de_tempo=False)
            canal = conexao.channel()
            canal.queue_declare(queue=nome_fila, durable=True)
            canal.basic_qos(prefetch_count=1)  # a cozinha pega um pedido por vez

            def ao_receber(canal_, metodo, propriedades, corpo):
                try:
                    tratar(json.loads(corpo))
                    canal_.basic_ack(delivery_tag=metodo.delivery_tag)  # confirma: o pedido sai da fila
                except Exception as erro:
                    # se o banco cair, o pedido volta para a fila e nada se perde
                    print(f'Falhou ao processar, devolvendo para a fila: {erro}', flush=True)
                    time.sleep(2)
                    canal_.basic_nack(delivery_tag=metodo.delivery_tag, requeue=True)

            canal.basic_consume(queue=nome_fila, on_message_callback=ao_receber)
            print('Conectado ao RabbitMQ, consumindo a fila.', flush=True)
            canal.start_consuming()
        except (pika.exceptions.AMQPError, OSError) as erro:
            print(f'RabbitMQ indisponível ({erro}), tentando de novo em 3s...', flush=True)
            time.sleep(3)
