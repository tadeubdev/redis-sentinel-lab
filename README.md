# Redis Sentinel

![Diagrama do ambiente](./diagramas/diagrama001.png)

Lab simples com:

- 1 Redis master
- 2 Redis replicas
- 3 Sentinels
- Cliente conectado via Sentinel

---

## Subindo o ambiente

```bash
docker compose up -d redis-master redis-replica-1 redis-replica-2
docker compose up -d sentinel-1 sentinel-2 sentinel-3
docker ps
```

Consultar o master via Sentinel:

```bash
docker exec -it sentinel-1 redis-cli -p 26379 sentinel get-master-addr-by-name mymaster
```

---

## Testando escrita

Conectar no master:

```bash
docker exec -it redis-master redis-cli
```

Testar:

```bash
set chave teste
get chave
```

---

## Testando failover (queda do master)

Parar o master:

```bash
docker stop redis-master
```

Acompanhar logs de um sentinel:

```bash
docker logs -f sentinel-1
```

Verificar novo master:

```bash
docker exec -it sentinel-1 redis-cli -p 26379 sentinel get-master-addr-by-name mymaster
```

Verificar papel das replicas:

```bash
docker exec -it redis-replica-1 redis-cli info replication
docker exec -it redis-replica-2 redis-cli info replication
```

Subir novamente o antigo master:

```bash
docker start redis-master
```

Confirmar que virou replica:

```bash
docker exec -it redis-master redis-cli info replication
```

---

## Testando partição de rede

Isolar master da rede:

```bash
docker network disconnect redis-net redis-master
```

Verificar logs do sentinel:

```bash
docker logs -f sentinel-1
```

Reconectar à rede:

```bash
docker network connect redis-net redis-master
```

---

## Testando min-replicas-to-write

Após failover, verificar no novo master:

```bash
docker exec -it <novo-master> redis-cli info replication
```

Se `connected_slaves:0`, escritas serão bloqueadas:

```bash
set chave teste
```

Mensagem esperada:

```
NOREPLICAS Not enough good replicas to write.
```

Quando a replica sincronizar, as escritas voltam a funcionar.

---

## Encerrando o ambiente

```bash
docker compose down -v
```