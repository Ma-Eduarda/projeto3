import os
from contextlib import contextmanager

import psycopg2
import psycopg2.extras


@contextmanager
def conexao_banco():
    conexao = psycopg2.connect(
        host=os.environ.get('PG_HOST'),
        port=os.environ.get('PG_PORTA', 5432),
        user=os.environ.get('PG_USUARIO'),
        password=os.environ.get('PG_SENHA'),
        dbname=os.environ.get('PG_BANCO'),
        connect_timeout=3,  
    )
    try:
        yield conexao
        conexao.commit()
    except Exception:
        conexao.rollback()
        raise
    finally:
        conexao.close()


def consultar(sql, parametros=None):
    with conexao_banco() as conexao:
        with conexao.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cursor:
            cursor.execute(sql, parametros)
            return cursor.fetchall()


def executar(sql, parametros=None):
    with conexao_banco() as conexao:
        with conexao.cursor() as cursor:
            cursor.execute(sql, parametros)
            return cursor.rowcount
