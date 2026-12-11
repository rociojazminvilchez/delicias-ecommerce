# Delicias E-commerce

Plataforma e-commerce fullstack que permite a los clientes realizar compras anticipadas seleccionando fecha y franja horaria de retiro, facilitando la organización de la producción y la gestión de pedidos mediante un panel de administración.

## Integrantes

- Camila Guglielmino
- Vanesa Ledesma
- Ayelén Raffin
- Rocío Vilchez

## Tecnologías

- React
- Vite
- Node.js
- PostgreSQL *(en desarrollo)*
- LocalStorage *(utilizado temporalmente para pruebas de autenticación y pedidos)*

## Estructura del proyecto

```text
delicias-ecommerce/
├── frontend/
├── backend/
├── database/
│   └── delicias.sql
└── README.md
```

## Instalación

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

```bash
cd backend
npm install
npm start
```

## Acceso de prueba

Usuario:

```text
admin@delicias.com
```

Contraseña:

```text
admin123
```

## Importante

La autenticación actual es temporal y fue implementada para pruebas y evaluación del sistema.

En futuras versiones será reemplazada por autenticación conectada a PostgreSQL.