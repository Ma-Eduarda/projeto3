import os

import redis

cache = redis.Redis(
    host=os.environ.get('REDIS_HOST'),
    port=int(os.environ.get('REDIS_PORTA') or 6379),
    password=os.environ.get('REDIS_SENHA') or None,  
    socket_connect_timeout=3,  
    socket_timeout=3,
    decode_responses=True,
)
