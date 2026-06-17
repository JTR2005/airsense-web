# Pruebas rápidas de la API AirSense

Con el backend corriendo en `http://localhost:3000`, puedes probar estas rutas en el navegador, Postman o Thunder Client.

## Health check

```http
GET http://localhost:3000/api/health
```

## Calidad del aire

```http
GET http://localhost:3000/api/air/Maipú
GET http://localhost:3000/api/air/Santiago
GET http://localhost:3000/api/air/Lo%20Prado
```

## Recomendaciones

```http
GET http://localhost:3000/api/recommendations/61
```

## Plantas

```http
GET http://localhost:3000/api/plants
```

## Reciclaje

```http
GET http://localhost:3000/api/recycling
```

## Crear usuario

```http
POST http://localhost:3000/api/users
Content-Type: application/json

{
  "name": "Johan",
  "email": "johan@example.com",
  "city": "Santiago"
}
```

## Crear acción ecológica

```http
POST http://localhost:3000/api/actions
Content-Type: application/json

{
  "userId": 1,
  "action": "Reciclé botellas plásticas",
  "category": "Reciclaje",
  "points": 15,
  "co2Saved": 0.4
}
```

## Ver progreso

```http
GET http://localhost:3000/api/users/1/progress
```
