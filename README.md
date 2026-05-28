# POC — API Gateway con Kong (PlataformaPay Colombia)

## Requisito único: Docker Desktop

Descárgalo en https://www.docker.com/products/docker-desktop/ si no lo tienes.

---

## Estructura del proyecto

```
poc-api-gateway/
├── docker-compose.yml          ← orquesta Kong + 3 microservicios
├── kong.yml                    ← config declarativa del gateway (rutas, plugins, JWT)
├── test.ps1                    ← script de pruebas (PowerShell)
└── services/
    ├── auth-service/           ← genera tokens JWT
    ├── payment-service/        ← CRUD de pagos (protegido por JWT)
    └── account-service/        ← consulta de cuentas (protegido por JWT)
```

---

## Cómo correrlo

### 1. Abrir PowerShell o Terminal en esta carpeta

```powershell
cd "C:\Users\Acer\OneDrive\Documentos\Claude\Projects\Diplmado\poc-api-gateway"
```

### 2. Levantar todo con un solo comando

```powershell
docker compose up --build
```

La primera vez tarda ~2 minutos (descarga imagen de Kong y construye los servicios).
Cuando veas `[payment-service] Corriendo en puerto 3001` ya está listo.

### 3. Ejecutar el script de pruebas (en otra terminal)

```powershell
.\test.ps1
```

---

## Endpoints disponibles (a través del Gateway)

Todos los requests van al puerto **8000** (Kong Proxy).

| Método | Endpoint | Auth requerida | Descripción |
|--------|----------|---------------|-------------|
| POST | `/api/v1/auth/login` | No | Obtiene un JWT |
| GET | `/api/v1/payments` | Sí (JWT) | Lista pagos |
| POST | `/api/v1/payments` | Sí (JWT) | Crea un pago |
| GET | `/api/v1/payments/:id` | Sí (JWT) | Detalle de pago |
| GET | `/api/v1/accounts` | Sí (JWT) | Lista cuentas |

---

## Pruebas manuales con curl

### Obtener token
```bash
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"juan@plataformapay.co","password":"cualquier"}'
```

### Listar pagos (con token)
```bash
curl http://localhost:8000/api/v1/payments \
  -H "Authorization: Bearer <TOKEN_AQUI>"
```

### Crear pago
```bash
curl -X POST http://localhost:8000/api/v1/payments \
  -H "Authorization: Bearer <TOKEN_AQUI>" \
  -H "Content-Type: application/json" \
  -d '{"amount":50000,"from":"user_123","to":"merchant_456"}'
```

### Sin token (debe devolver 401)
```bash
curl http://localhost:8000/api/v1/payments
# Respuesta: {"message":"Unauthorized"}
```

---

## Lo que demuestra este POC

| Característica | Cómo se ve |
|---------------|-----------|
| **Punto único de entrada** | Todo va a `localhost:8000`, los servicios internos no son accesibles directamente |
| **JWT centralizado** | Kong valida el token antes de que llegue al microservicio |
| **Rate limiting** | Login: max 10/min. Pagos: max 60/min. Si superas el límite: 429 |
| **Routing inteligente** | `/api/v1/payments` va a payment-service, `/api/v1/accounts` va a account-service |
| **Logs centralizados** | Todos los accesos se ven en los logs de Kong |

---

## Inspección del gateway

Admin API de Kong disponible en http://localhost:8001

```bash
# Ver todos los servicios configurados
curl http://localhost:8001/services

# Ver todas las rutas
curl http://localhost:8001/routes

# Ver plugins activos
curl http://localhost:8001/plugins
```

---

## Detener todo

```powershell
docker compose down
```
