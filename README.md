# AirSense Web

Proyecto web para **AirSense**, una plataforma ambiental que permite consultar calidad del aire, recibir recomendaciones, aprender reciclaje, revisar plantas recomendadas y registrar acciones ecológicas de usuarios.

## Desarrolladores

- Johan Torre
- Nahum Celis
- Jose Morales
- Francisco Ferrufino

## Tecnologías usadas

### Frontend

- HTML5
- CSS3
- JavaScript vanilla
- Diseño visual estilo Apple: limpio, minimalista, con tarjetas, sombras suaves y gradientes.

### Backend

- Node.js
- Express
- Express
- Base de datos local JSON sin dependencias nativas
- API REST

### Base de datos

- JSON local gratuito
- Archivo generado en `backend/database/airsense.json`
- No requiere instalar Visual Studio C++ ni compilar paquetes nativos

---

## Estructura del proyecto

```txt
airsense-web/
├── backend/
│   ├── database/
│   │   └── airsense.json         # se crea automáticamente
│   ├── src/
│   │   ├── airQualityService.js
│   │   ├── db.js
│   │   ├── seed.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── assets/
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   └── app.js
│   └── index.html
│
└── README.md
```

---

## Cómo ejecutar el proyecto

### 1. Instalar Node.js

Descarga Node.js desde su página oficial. Usa una versión LTS.

### 2. Abrir terminal en la carpeta del backend

```bash
cd backend
```

### 3. Instalar dependencias

```bash
npm install
```

### 4. Ejecutar el backend

```bash
npm run dev
```

La API quedará corriendo en:

```txt
http://localhost:3000
```

### 5. Abrir el frontend

Abre el archivo:

```txt
frontend/index.html
```

Puedes abrirlo con doble clic o con la extensión **Live Server** en Visual Studio Code.

---

## Rutas principales de la API

### Verificar que la API funciona

```http
GET /api/health
```

### Obtener calidad del aire por ciudad

```http
GET /api/air/:city
```

Ejemplo:

```http
GET /api/air/Maipú
```

Respuesta esperada:

```json
{
  "city": "Maipú",
  "aqi": 61,
  "status": "Regular",
  "mainPollutant": "PM2.5",
  "temperature": 19,
  "humidity": 53,
  "source": "simulated"
}
```

### Obtener recomendaciones según AQI

```http
GET /api/recommendations/:aqi
```

Ejemplo:

```http
GET /api/recommendations/61
```

### Ver plantas recomendadas

```http
GET /api/plants
```

### Ver guías de reciclaje

```http
GET /api/recycling
```

### Crear usuario

```http
POST /api/users
```

Body JSON:

```json
{
  "name": "Johan",
  "email": "johan@example.com",
  "city": "Santiago"
}
```

### Registrar acción ecológica

```http
POST /api/actions
```

Body JSON:

```json
{
  "userId": 1,
  "action": "Reciclé botellas plásticas",
  "category": "Reciclaje",
  "points": 15,
  "co2Saved": 0.4
}
```

### Ver progreso del usuario

```http
GET /api/users/:id/progress
```

---

## Colecciones de la base de datos JSON

### users

Guarda usuarios de AirSense.

Campos principales:

- id
- name
- email
- city
- created_at

### air_quality_records

Guarda consultas de calidad del aire realizadas desde la app.

Campos principales:

- id
- city
- aqi
- status
- main_pollutant
- temperature
- humidity
- source
- created_at

### recommendations

Guarda recomendaciones según rango AQI.

Campos principales:

- id
- min_aqi
- max_aqi
- title
- message
- icon

### plants

Guarda plantas recomendadas.

Campos principales:

- id
- name
- benefit
- care_level
- light
- water_frequency

### recycling_guides

Guarda guías de reciclaje.

Campos principales:

- id
- material
- description
- steps
- icon

### eco_actions

Guarda acciones ecológicas realizadas por usuarios.

Campos principales:

- id
- user_id
- action
- category
- points
- co2_saved
- created_at

---

## Importante sobre la calidad del aire

En esta versión MVP, la calidad del aire se genera con datos simulados por ciudad y por día. Esto sirve para presentar el proyecto y probar la base de datos/API sin depender de una API externa ni de servicios de pago.

Más adelante se puede conectar una API real como:

- WAQI
- OpenAQ
- AirVisual
- BreezoMeter

La parte preparada para cambiar eso está en:

```txt
backend/src/airQualityService.js
```

---

## Ideas para mejorar el proyecto

- Agregar login real con contraseña.
- Conectar una API real de calidad del aire.
- Crear vista de administrador.
- Agregar mapas con zonas contaminadas.
- Guardar historial del usuario.
- Hacer gráficos de progreso.
- Desplegar frontend en Vercel y backend en Render/Railway.
- Usar Supabase o PostgreSQL en la nube.

---

## Frase para presentar

AirSense es una plataforma web que transforma datos ambientales complejos en decisiones simples. Permite consultar la calidad del aire, recibir recomendaciones, aprender a reciclar, conocer plantas recomendadas y registrar acciones ecológicas para visualizar el impacto ambiental del usuario.
