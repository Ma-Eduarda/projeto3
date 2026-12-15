import os

from dotenv import load_dotenv

load_dotenv()  

from flask import Flask, jsonify  

from routes.pedidos import rotas  

app = Flask(__name__)


@app.after_request
def liberar_cors(resposta):
    resposta.headers['Access-Control-Allow-Origin'] = '*'
    resposta.headers['Access-Control-Allow-Headers'] = 'Content-Type'
    resposta.headers['Access-Control-Allow-Methods'] = 'GET,POST,DELETE,OPTIONS'
    return resposta


@app.get('/api/saude')
def saude():
    return jsonify({'ok': True})


app.register_blueprint(rotas, url_prefix='/api')

if __name__ == '__main__':
    porta = int(os.environ.get('PORTA') or 3000)
    app.run(host='0.0.0.0', port=porta)
