import json
import os
import time

import pika


def conectar(com_limite_de_tempo=True):
    parametros = pika.URLParameters(os.environ['RABBIT_URL'])
    if com_limite_de_tempo:
        parametros.socket_timeout = 3
        parametros.blocked_connection_timeout = 3
    return pika.BlockingConnection(parametros)


def publicar_mensagem(fila, conteudo):
    conexao = conectar()
    try:
        canal = conexao.channel()
        canal.queue_declare(queue= fila, durable=True)  
        canal.basic_publish(
            exchange='',
            routing_key=fila,
            body=json.dumps(conteudo),
            properties=pika.BasicProperties(delivery_mode=2),  
        )
    finally:
        conexao.close()


def contar_mensagens_na_fila(fila):
    conexao = conectar()
    try:
        canal = conexao.channel()
        info = canal.queue_declare(queue= fila, durable=True)
        return info.method.message_count
    finally:
        conexao.close()



def consumir_fila(fila, tratar):
    while True:
        try:
            conexao = conectar(com_limite_de_tempo=False)
            canal = conexao.channel()
            canal.queue_declare(queue=fila, durable=True)
            canal.basic_qos(prefetch_count=1)  

            def ao_receber(canal_, metodo, propriedades, corpo):
                try:
                    tratar(json.loads(corpo))
                    canal_.basic_ack(delivery_tag=metodo.delivery_tag)  
                except Exception as erro:
                    print(f'Falhou ao processar, devolvendo para a fila: {erro}', flush=True)
                    time.sleep(2)
                    canal_.basic_nack(delivery_tag=metodo.delivery_tag, requeue=True)

            canal.basic_consume(queue=fila, on_message_callback=ao_receber)
            print('Conectado ao RabbitMQ, consumindo a fila.', flush=True)
            canal.start_consuming()
        except (pika.exceptions.AMQPError, OSError) as erro:
            print(f'RabbitMQ indisponível ({erro}), tentando de novo em 3s...', flush=True)
            time.sleep(3)
