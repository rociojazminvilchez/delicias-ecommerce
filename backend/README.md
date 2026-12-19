# Backend

Estructura del backend del proyecto: Node.js, Express y PostgreSQL.

Por ahora incluye solo la conexión a la base de datos (`config/db.js`).

## Configuración

Cada integrante usa su propia base de datos local.

1. Instalar PostgreSQL y crear una base vacía llamada `delicias`.
2. Importar `database/panaderia.sql` en esa base. Desde la raíz del proyecto:

   ```bash
   psql -U postgres -d delicias -f database/panaderia.sql
   ```

   El script crea las tablas y carga datos de prueba: los productos del catálogo, franjas de retiro para los próximos 14 días y un administrador (`admin@delicias.com` / `admin123`).

3. Dentro de `backend/`, copiar `.env.example` con el nombre `.env` y completar los datos propios. El `.env` no se sube al repositorio.
4. Instalar las dependencias y probar la conexión:

   ```bash
   cd backend
   npm install
   node config/test-db.js
   ```

   Si todo está bien, aparece `Conexión exitosa a PostgreSQL`.

El comando de prueba se corre desde `backend/`, porque el `.env` se busca en la carpeta actual.

## Cuando cambia `panaderia.sql`

El script se importa sobre una base vacía. Para actualizar una base que ya existe, se borra y se vuelve a crear (se pierde lo cargado a mano):

```bash
psql -U postgres -c "DROP DATABASE IF EXISTS delicias"
psql -U postgres -c "CREATE DATABASE delicias"
psql -U postgres -d delicias -f database/panaderia.sql
```

Si `DROP DATABASE` dice que la base está siendo utilizada, hay que cerrar las conexiones abiertas (por ejemplo, pgAdmin) y repetir.

## Uso de la conexión

Desde un archivo ubicado en `backend/`:

```js
const pool = require("./config/db");

const resultado = await pool.query("SELECT * FROM producto");
```
