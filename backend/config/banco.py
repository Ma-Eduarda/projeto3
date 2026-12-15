import os
from contextlib import contextmanager

import psycopg2
import psycopg2.extras


@contextmanager
def conexao_banco():
    """Abre uma conexão com o Postgres, confirma (commit) no fim e fecha.
    Uma conexão por operação: simples e continua funcionando se o banco reiniciar."""
    conexao = psycopg2.connect(
        host=os.environ.get('PG_HOST'),
        port=os.environ.get('PG_PORTA', 5432),
        user=os.environ.get('PG_USUARIO'),
        password=os.environ.get('PG_SENHA'),
        dbname=os.environ.get('PG_BANCO'),
        connect_timeout=3,  # não ficar travado se o banco estiver fora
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
    """Executa um SELECT e devolve uma lista de dicionários."""
    with conexao_banco() as conexao:
        with conexao.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cursor:
            cursor.execute(sql, parametros)
            return cursor.fetchall()


def executar(sql, parametros=None):
    """Executa INSERT, UPDATE ou DELETE e devolve quantas linhas foram afetadas."""
    with conexao_banco() as conexao:
        with conexao.cursor() as cursor:
            cursor.execute(sql, parametros)
            return cursor.rowcount
