-- =====================================================================
-- Delicias - Base de datos (PostgreSQL)
--
-- Crea todas las tablas y carga datos iniciales de prueba.
-- Se importa sobre una base vacía:
--   psql -U postgres -d delicias -f database/panaderia.sql
-- =====================================================================

SET client_encoding = 'UTF8';

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;  -- crypt() y gen_salt() para las contraseñas


-- ---------------------------------------------------------------------
-- Usuarios: clientes y administradores comparten tabla (columna rol)
-- password_hash guarda un hash bcrypt: se puede generar con crypt() en SQL
-- o con la librería bcrypt en Node; los dos formatos son compatibles.
-- ---------------------------------------------------------------------
CREATE TABLE usuario (
    id_usuario     SERIAL PRIMARY KEY,
    nombre         VARCHAR(80)  NOT NULL,
    apellido       VARCHAR(80)  NOT NULL,
    telefono       VARCHAR(20),
    email          VARCHAR(120) NOT NULL UNIQUE,
    password_hash  VARCHAR(255) NOT NULL,
    rol            VARCHAR(10)  NOT NULL DEFAULT 'cliente' CHECK (rol IN ('cliente', 'admin')),
    fecha_alta     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Enlaces temporales para "¿Olvidaste tu contraseña?"
CREATE TABLE recuperacion_password (
    id_recuperacion  SERIAL PRIMARY KEY,
    id_usuario       INTEGER      NOT NULL REFERENCES usuario(id_usuario) ON DELETE CASCADE,
    token_hash       VARCHAR(255) NOT NULL UNIQUE,
    expira           TIMESTAMP    NOT NULL,
    usado            BOOLEAN      NOT NULL DEFAULT FALSE,
    fecha_creacion   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------------
-- Catálogo
-- ---------------------------------------------------------------------
CREATE TABLE categoria (
    id_categoria   SERIAL PRIMARY KEY,
    nombre         VARCHAR(60) NOT NULL UNIQUE,
    slug           VARCHAR(60) NOT NULL UNIQUE   -- el valor que usa el frontend: /catalogo?categoria=pasteleria
);

-- precio es el precio base ("desde"); los precios por tamaño van en producto_variante
CREATE TABLE producto (
    id_producto         SERIAL PRIMARY KEY,
    id_categoria        INTEGER       NOT NULL REFERENCES categoria(id_categoria),
    nombre              VARCHAR(100)  NOT NULL,
    descripcion_corta   VARCHAR(255),                     -- la que se ve en el catálogo
    descripcion         TEXT,                             -- descripción larga
    precio              NUMERIC(10,2) NOT NULL CHECK (precio >= 0),
    presentacion        VARCHAR(50),                      -- presentación base, ej: 'Unidad', 'Entera'
    imagen_url          VARCHAR(255),
    estado              VARCHAR(10)   NOT NULL DEFAULT 'borrador'
                        CHECK (estado IN ('borrador', 'publicado')),   -- solo los publicados se ven en la tienda
    fecha_alta          TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    anticipacion_horas  INTEGER       NOT NULL DEFAULT 24 CHECK (anticipacion_horas >= 0),
    ingredientes        TEXT,
    alergenos           TEXT,
    sin_lacteos         BOOLEAN       NOT NULL DEFAULT FALSE,
    sin_azucar_refinada BOOLEAN       NOT NULL DEFAULT FALSE,
    sin_tacc            BOOLEAN       NOT NULL DEFAULT FALSE,
    destacado           BOOLEAN       NOT NULL DEFAULT FALSE   -- favoritos del Home
);

-- Tamaños o presentaciones, cada una con su precio
CREATE TABLE producto_variante (
    id_variante   SERIAL PRIMARY KEY,
    id_producto   INTEGER       NOT NULL REFERENCES producto(id_producto),
    nombre        VARCHAR(50)   NOT NULL,
    precio        NUMERIC(10,2) NOT NULL CHECK (precio >= 0),
    UNIQUE (id_producto, nombre),
    UNIQUE (id_variante, id_producto)   -- permite exigir que la variante sea del mismo producto
);

CREATE TABLE stock_diario (
    id_stock             SERIAL PRIMARY KEY,
    id_producto          INTEGER NOT NULL REFERENCES producto(id_producto),
    fecha                DATE    NOT NULL,
    cantidad_inicial     INTEGER NOT NULL CHECK (cantidad_inicial >= 0),
    cantidad_disponible  INTEGER NOT NULL CHECK (cantidad_disponible >= 0),
    UNIQUE (id_producto, fecha),
    CHECK (cantidad_disponible <= cantidad_inicial)
);


-- ---------------------------------------------------------------------
-- Retiro
-- ---------------------------------------------------------------------
-- Horarios habituales por día de la semana; el backend genera las franjas a partir de acá
CREATE TABLE horario_retiro (
    id_horario   SERIAL PRIMARY KEY,
    dia_semana   SMALLINT NOT NULL CHECK (dia_semana BETWEEN 0 AND 6),   -- 0 = domingo ... 6 = sábado
    hora_desde   TIME     NOT NULL,
    hora_hasta   TIME     NOT NULL,
    cupo_maximo  INTEGER  NOT NULL CHECK (cupo_maximo > 0),
    UNIQUE (dia_semana, hora_desde),
    CHECK (hora_hasta > hora_desde)
);

-- Días sin retiro (feriados, vacaciones)
CREATE TABLE dia_cerrado (
    fecha    DATE PRIMARY KEY,
    motivo   VARCHAR(120)
);

-- Franjas concretas de cada fecha, con su cupo (cupo_maximo = 0 cierra la franja)
CREATE TABLE franja_retiro (
    id_franja      SERIAL PRIMARY KEY,
    fecha          DATE    NOT NULL,
    hora_desde     TIME    NOT NULL,
    hora_hasta     TIME    NOT NULL,
    cupo_maximo    INTEGER NOT NULL CHECK (cupo_maximo >= 0),
    cupo_ocupado   INTEGER NOT NULL DEFAULT 0 CHECK (cupo_ocupado >= 0),
    UNIQUE (fecha, hora_desde),
    CHECK (hora_hasta > hora_desde),
    CHECK (cupo_ocupado <= cupo_maximo)
);


-- ---------------------------------------------------------------------
-- Carrito guardado en el servidor
-- (hoy el frontend guarda el carrito en el navegador; el equipo decide si se usa)
-- ---------------------------------------------------------------------
CREATE TABLE carrito (
    id_carrito      SERIAL PRIMARY KEY,
    id_usuario      INTEGER REFERENCES usuario(id_usuario),
    fecha_retiro    DATE,
    fecha_creacion  TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    estado          VARCHAR(15) NOT NULL DEFAULT 'activo'
                    CHECK (estado IN ('activo', 'convertido', 'abandonado'))
);

CREATE TABLE carrito_item (
    id_item      SERIAL PRIMARY KEY,
    id_carrito   INTEGER NOT NULL REFERENCES carrito(id_carrito) ON DELETE CASCADE,
    id_producto  INTEGER NOT NULL REFERENCES producto(id_producto),
    id_variante  INTEGER,
    nota         VARCHAR(80),            -- mensaje para la torta
    cantidad     INTEGER NOT NULL CHECK (cantidad > 0),
    FOREIGN KEY (id_variante, id_producto) REFERENCES producto_variante (id_variante, id_producto)
);

-- Mismo producto + tamaño + nota = una sola línea (se suma la cantidad)
CREATE UNIQUE INDEX uq_carrito_item
    ON carrito_item (id_carrito, id_producto, COALESCE(id_variante, 0), COALESCE(nota, ''));


-- ---------------------------------------------------------------------
-- Ventas
-- ---------------------------------------------------------------------
CREATE TABLE venta (
    id_venta            SERIAL PRIMARY KEY,
    id_usuario          INTEGER REFERENCES usuario(id_usuario),   -- NULL = compra como invitado
    id_franja           INTEGER NOT NULL REFERENCES franja_retiro(id_franja),
    fecha_venta         TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    total               NUMERIC(10,2) NOT NULL CHECK (total >= 0),
    codigo_retiro       VARCHAR(8)    NOT NULL UNIQUE,
    estado              VARCHAR(15)   NOT NULL DEFAULT 'pendiente'
                        CHECK (estado IN ('pendiente', 'confirmado', 'preparado', 'entregado', 'cancelado')),
    nombre_contacto     VARCHAR(160),
    telefono_contacto   VARCHAR(20),
    email_contacto      VARCHAR(120),
    motivo_cancelacion  VARCHAR(255),
    -- un invitado tiene que dejar al menos nombre y teléfono
    CHECK (id_usuario IS NOT NULL OR (nombre_contacto IS NOT NULL AND telefono_contacto IS NOT NULL))
);

-- precio_unitario guarda el precio al momento de la compra
CREATE TABLE venta_item (
    id_item          SERIAL PRIMARY KEY,
    id_venta         INTEGER NOT NULL REFERENCES venta(id_venta) ON DELETE CASCADE,
    id_producto      INTEGER NOT NULL REFERENCES producto(id_producto),
    id_variante      INTEGER,
    nota             VARCHAR(80),
    cantidad         INTEGER       NOT NULL CHECK (cantidad > 0),
    precio_unitario  NUMERIC(10,2) NOT NULL CHECK (precio_unitario >= 0),
    FOREIGN KEY (id_variante, id_producto) REFERENCES producto_variante (id_variante, id_producto)
);

-- Cada cambio de estado de una venta, para el panel de administración
CREATE TABLE venta_estado_historial (
    id_historial  SERIAL PRIMARY KEY,
    id_venta      INTEGER     NOT NULL REFERENCES venta(id_venta) ON DELETE CASCADE,
    estado        VARCHAR(15) NOT NULL
                  CHECK (estado IN ('pendiente', 'confirmado', 'preparado', 'entregado', 'cancelado')),
    id_usuario    INTEGER REFERENCES usuario(id_usuario),   -- quién hizo el cambio
    fecha         TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    comentario    VARCHAR(255)
);

CREATE TABLE pago (
    id_pago             SERIAL PRIMARY KEY,
    id_venta            INTEGER       NOT NULL REFERENCES venta(id_venta),
    monto               NUMERIC(10,2) NOT NULL CHECK (monto >= 0),
    metodo              VARCHAR(20)   NOT NULL,   -- ej: 'transferencia', 'efectivo', 'mercadopago'
    estado              VARCHAR(15)   NOT NULL DEFAULT 'pendiente'
                        CHECK (estado IN ('pendiente', 'pagado', 'rechazado')),
    fecha_pago          TIMESTAMP,
    referencia_externa  VARCHAR(100)
);

-- destino es un teléfono (whatsapp, sms) o un email, según el canal
CREATE TABLE notificacion (
    id_notificacion  SERIAL PRIMARY KEY,
    id_venta         INTEGER      NOT NULL REFERENCES venta(id_venta),
    canal            VARCHAR(10)  NOT NULL CHECK (canal IN ('whatsapp', 'sms', 'email')),
    destino          VARCHAR(120) NOT NULL,
    mensaje          TEXT         NOT NULL,
    estado_envio     VARCHAR(10)  NOT NULL DEFAULT 'pendiente'
                     CHECK (estado_envio IN ('pendiente', 'enviado', 'fallido')),
    fecha_envio      TIMESTAMP
);


-- ---------------------------------------------------------------------
-- Índices para las búsquedas frecuentes
-- ---------------------------------------------------------------------
CREATE INDEX ix_producto_categoria  ON producto (id_categoria);
CREATE INDEX ix_venta_usuario       ON venta (id_usuario);
CREATE INDEX ix_venta_franja        ON venta (id_franja);
CREATE INDEX ix_venta_item_venta    ON venta_item (id_venta);
CREATE INDEX ix_historial_venta     ON venta_estado_historial (id_venta);


-- =====================================================================
-- Datos iniciales de prueba
-- =====================================================================

-- Administrador de prueba: admin@delicias.com / admin123 (el mismo que muestra el login)
INSERT INTO usuario (nombre, apellido, email, password_hash, rol) VALUES
    ('Administrador', 'Delicias', 'admin@delicias.com', crypt('admin123', gen_salt('bf')), 'admin');

INSERT INTO categoria (nombre, slug) VALUES
    ('Pastelería',   'pasteleria'),
    ('Tortas',       'tortas'),
    ('Viennoiserie', 'viennoiserie'),
    ('Masa madre',   'masa-madre');

-- Los mismos productos que frontend/src/data/productos.json
-- Ya están a la venta, así que entran como publicados. Sus textos son cortos: van en descripcion_corta.
INSERT INTO producto (id_categoria, nombre, descripcion_corta, precio, imagen_url, estado, anticipacion_horas,
                      ingredientes, alergenos, sin_lacteos, sin_azucar_refinada, destacado)
SELECT c.id_categoria, p.nombre, p.descripcion, p.precio, p.imagen_url, 'publicado', p.anticipacion_horas,
       p.ingredientes, p.alergenos, p.sin_lacteos, p.sin_azucar_refinada, p.destacado
FROM (VALUES
    ('viennoiserie', 'Croissant de manteca', 'Laminado con manteca real, crocante por fuera y tierno por dentro.',
     2800, '/productos/croissant.jpg', 24, 'harina, manteca, levadura, sal', 'gluten, lácteos', FALSE, FALSE, TRUE),
    ('pasteleria', 'Cheesecake frutos rojos', 'Base de galleta, crema de queso y salsa de frutos rojos.',
     43000, '/productos/cheesecake-frutos-rojos.jpg', 24, 'queso crema, galletas, frutos rojos, azúcar', 'gluten, lácteos, huevo', FALSE, FALSE, TRUE),
    ('tortas', 'Torta de chocolate', 'Bizcocho de chocolate húmedo con ganache y decoración de autor.',
     24000, '/productos/torta-chocolate.jpg', 48, 'chocolate 55%, harina, huevos, manteca', 'gluten, lácteos, huevo', FALSE, FALSE, TRUE),
    ('pasteleria', 'Tarta frutal', 'Masa sablée, crema pastelera y frutas de estación.',
     30000, '/productos/tarta-frutal.jpg', 24, 'harina, manteca, huevos, frutas frescas', 'gluten, lácteos, huevo', FALSE, FALSE, TRUE),
    ('masa-madre', 'Hogaza masa madre', 'Fermentación lenta de 24 a 36 horas, corteza crocante y miga abierta.',
     6000, '/productos/hogaza-masa-madre.jpg', 36, 'harina, agua, masa madre, sal', 'gluten', TRUE, TRUE, TRUE),
    ('tortas', 'Torta flores', 'Torta de celebración decorada con flores comestibles.',
     60000, '/productos/torta-flores.jpg', 48, 'harina, huevos, crema, flores comestibles', 'gluten, lácteos, huevo', FALSE, FALSE, TRUE),
    ('viennoiserie', 'Pain au chocolat', 'Masa laminada con dos barras de chocolate semiamargo.',
     3100, '/productos/pain-au-chocolat.jpg', 24, 'harina, manteca, chocolate, levadura', 'gluten, lácteos', FALSE, FALSE, TRUE),
    ('masa-madre', 'Focaccia', 'Con aceite de oliva, tomates cherry y romero.',
     3800, '/productos/focaccia.jpg', 24, 'harina, aceite de oliva, masa madre, tomate, romero', 'gluten', TRUE, FALSE, TRUE),
    ('tortas', 'Torta rosé de fresas', 'Bizcocho de vainilla, crema chantilly y fresas frescas.',
     50000, '/productos/torta-fresas.jpg', 48, 'harina, huevos, crema, fresas', 'gluten, lácteos, huevo', FALSE, FALSE, FALSE),
    ('pasteleria', 'Brownie de chocolate vegano', 'Chocolate al 70%, aceite de oliva y frutos secos. Sin lácteos.',
     3600, '/productos/brownie-chocolate.jpg', 24, 'chocolate 70%, harina, aceite de oliva, nueces', 'gluten, frutos secos', TRUE, FALSE, FALSE)
) AS p (categoria, nombre, descripcion, precio, imagen_url, anticipacion_horas,
        ingredientes, alergenos, sin_lacteos, sin_azucar_refinada, destacado)
JOIN categoria c ON c.slug = p.categoria
ORDER BY p.nombre = 'Croissant de manteca' DESC;  -- solo para que el croissant quede con id 1, como en el JSON

INSERT INTO producto_variante (id_producto, nombre, precio)
SELECT pr.id_producto, v.nombre, v.precio
FROM (VALUES
    ('Croissant de manteca',        'Unidad',               2800),
    ('Cheesecake frutos rojos',     'Porción',              5400),
    ('Cheesecake frutos rojos',     'Entera (8 porciones)', 43000),
    ('Torta de chocolate',          '8 porciones',          24000),
    ('Torta de chocolate',          '12 porciones',         32000),
    ('Torta de chocolate',          '20 porciones',         48000),
    ('Tarta frutal',                '6 porciones',          20000),
    ('Tarta frutal',                '10 porciones',         30000),
    ('Hogaza masa madre',           'Unidad',               6000),
    ('Torta flores',                '8 porciones',          36000),
    ('Torta flores',                '12 porciones',         48000),
    ('Torta flores',                '20 porciones',         60000),
    ('Torta rosé de fresas',        '8 porciones',          25000),
    ('Torta rosé de fresas',        '12 porciones',         38000),
    ('Torta rosé de fresas',        '20 porciones',         50000),
    ('Brownie de chocolate vegano', 'Unidad',               3600)
) AS v (producto, nombre, precio)
JOIN producto pr ON pr.nombre = v.producto;

-- Horarios de lunes a sábado, los mismos que ofrece la pantalla de Retiro, con 10 lugares cada uno
INSERT INTO horario_retiro (dia_semana, hora_desde, hora_hasta, cupo_maximo)
SELECT d, h.desde, h.hasta, 10
FROM generate_series(1, 6) AS d
CROSS JOIN (VALUES
    (TIME '09:00', TIME '10:00'),
    (TIME '10:00', TIME '11:00'),
    (TIME '11:00', TIME '12:00'),
    (TIME '16:00', TIME '17:00'),
    (TIME '17:00', TIME '18:00')
) AS h (desde, hasta);

INSERT INTO dia_cerrado (fecha, motivo) VALUES
    ('2026-12-25', 'Navidad'),
    ('2027-01-01', 'Año Nuevo');

-- Franjas para los próximos 14 días a partir del día en que se importa el script,
-- generadas desde los horarios y sin los días cerrados
INSERT INTO franja_retiro (fecha, hora_desde, hora_hasta, cupo_maximo)
SELECT d::date, h.hora_desde, h.hora_hasta, h.cupo_maximo
FROM generate_series(CURRENT_DATE, CURRENT_DATE + 13, INTERVAL '1 day') AS d
JOIN horario_retiro h ON h.dia_semana = EXTRACT(DOW FROM d)
WHERE NOT EXISTS (SELECT 1 FROM dia_cerrado dc WHERE dc.fecha = d::date);

COMMIT;
