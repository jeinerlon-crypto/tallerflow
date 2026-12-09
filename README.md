# TallerFlow · Tablero de pedidos para talleres de confección

Sistema que digitaliza el flujo de pedidos de un taller de confección: cada pedido entra, pasa por las áreas del taller (corte, producción, bodega) y se ve avanzar **en tiempo real** en un tablero Kanban.

> Versión demo con datos inventados de un sistema que diseñé y desarrollé para una empresa real, donde hoy lo usan todas las áreas del taller.

## El problema

En el taller los pedidos se manejaban a mano, entre papeles y mensajes de WhatsApp. Se perdía tiempo buscando en qué área iba cada pedido, había errores al transcribir medidas y no quedaba registro de quién hizo qué.

## La solución

- **Tablero Kanban por áreas:** Nuevo → A corte → Producción → Listo, más Despacho/Bodega. Cada ítem avanza con un clic.
- **Tiempo real con WebSockets:** cuando alguien mueve un pedido, todas las pantallas del taller se actualizan al instante.
- **Roles:** cada área (corte, producción, despacho) ve solo su columna; el administrador ve todo.
- **Trazabilidad:** cada ítem guarda quién lo recibió, cortó, produjo y despachó, y a qué hora.
- **Formulario de pedidos inteligente:** producto → material → medida estándar o sobremedida, con reglas del negocio.
- **Satélites:** control del material que se confecciona fuera del taller (envíos, recepciones parciales y novedades).
- **Registros de corte y producción** por operaria.
- **Seguridad:** login con JWT, contraseñas con BCrypt y recuperación con pregunta secreta.

## Arquitectura

```mermaid
flowchart LR
    A[Tienda / catálogo<br>para clientes] -- POST /api/pedidos --> B[API REST<br>Spring Boot]
    C[Tablero React<br>tablets del taller] -- REST + JWT --> B
    B -- WebSocket STOMP --> C
    B --> D[(MySQL)]
```

## Tecnologías

| Capa | Tecnologías |
|---|---|
| Backend | Java 21, Spring Boot, Spring Data JPA, Spring Security + JWT, WebSockets (STOMP/SockJS), Swagger |
| Frontend | React, Vite, react-hot-toast |
| Base de datos | MySQL |
| Infraestructura | Docker, Docker Compose, Nginx |

El backend sigue una arquitectura en capas: `model` → `repository` → `service` → `controller`.

## Cómo correrlo

### Opción 1: con Docker (recomendada)

Necesitas [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```bash
cp .env.example .env        # y cambia los valores
docker compose up --build
```

- Tablero: http://localhost:5173
- API y documentación: http://localhost:8080/doc/swagger-ui.html

### Opción 2: sin Docker

Necesitas Java 21, Node 20 y MySQL corriendo en el puerto 3306.

```bash
# Backend
cd backend
export DB_PASSWORD=tu_clave_mysql
export JWT_SECRET=una-clave-larga-de-al-menos-32-caracteres
./mvnw spring-boot:run

# Frontend (en otra terminal)
cd frontend
cp .env.example .env
npm install
npm run dev
```

### Usuarios de prueba

La primera vez se cargan pedidos, clientes y usuarios de ejemplo. Contraseña de todos: `demo1234`

| Usuario | Rol | Qué ve |
|---|---|---|
| `admin` | ADMIN | Todo: tablero, usuarios, satélites, registros |
| `corte` | CORTE | Columna "A corte" y registro de corte |
| `produccion` | PRODUCCION | Columna "Producción" y registro de producción |
| `despacho` | DESPACHO | Columna "Despacho / Bodega" |

Abre dos navegadores con usuarios distintos y mueve un pedido: verás el cambio en tiempo real en el otro.

## Estructura

```
backend/    API en Spring Boot (config, controller, service, repository, model)
frontend/   Tablero en React + Vite (views, forms, modals, satellites, hooks)
docker-compose.yml
```

## Autor

**Jeiner Camacho** · Desarrollador Full Stack Junior · Medellín, Colombia
[Portafolio](https://github.com/jeinerlon-crypto/portafolio.git) · [GitHub](https://github.com/jeinerlon-crypto)
