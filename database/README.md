# Database
Scripts y documentación de base de datos.

# Base de datos Delicias

Base de datos PostgreSQL del proyecto Delicias E-commerce.

## Archivos

- panaderia.sql: estructura completa de la base de datos.
- migrations/001_productos_catalogo.sql: migración del catálogo.
- seed_productos.sql: categorías, productos y variantes.

## Crear la base de datos

Ejecutar panaderia.sql sobre una base de datos vacía.

## Ejecutar migraciones

Desde la raíz del proyecto:

```bash
psql -U postgres -d nombre_base -v ON_ERROR_STOP=1 -f database/migrations/001_productos_catalogo.sql
```

## Cargar productos iniciales

```bash
psql -U postgres -d nombre_base -v ON_ERROR_STOP=1 -f database/seed_productos.sql
```

## Importante

Reemplazar nombre_base por el nombre real de la base de datos.

Ejecutar primero las migraciones y después los datos iniciales.

La migración actualiza la estructura de las tablas existentes.
El seed carga las cuatro categorías, los diez productos y sus variantes.