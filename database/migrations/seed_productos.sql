-- ============================================================
-- SEED: CATEGORIAS, PRODUCTOS Y VARIANTES
-- Proyecto Delicias
-- ============================================================

BEGIN;

-- ============================================================
-- 1. CATEGORIAS
-- ============================================================

INSERT INTO categoria (nombre, slug) VALUES
    ('Pastelería',   'pasteleria'),
    ('Tortas',       'tortas'),
    ('Viennoiserie', 'viennoiserie'),
    ('Masa madre',   'masa-madre')
ON CONFLICT DO NOTHING;


-- ============================================================
-- 2. PRODUCTOS
-- ============================================================

-- Los mismos productos que frontend/src/data/productos.json
-- Se cargan como publicados.
-- Las descripciones van en descripcion_corta.
-- Ingredientes, alergenos e inclusivo son arrays TEXT[].

INSERT INTO producto (
    id_categoria,
    nombre,
    descripcion_corta,
    precio,
    imagen_url,
    estado,
    anticipacion_horas,
    ingredientes,
    alergenos,
    inclusivo,
    destacado
)

SELECT
    c.id_categoria,
    p.nombre,
    p.descripcion,
    p.precio,
    p.imagen_url,
    'publicado',
    p.anticipacion_horas,

    string_to_array(p.ingredientes, ', '),
    string_to_array(p.alergenos, ', '),

    ARRAY_REMOVE(ARRAY[
        CASE
            WHEN p.sin_lacteos THEN 'sin_lacteos'
        END,
        CASE
            WHEN p.sin_azucar_refinada THEN 'sin_azucar_refinada'
        END
    ], NULL),

    p.destacado

FROM (VALUES

    ('viennoiserie', 'Croissant de manteca',
     'Laminado con manteca real, crocante por fuera y tierno por dentro.',
     2800, '/productos/croissant.jpg', 24,
     'harina, manteca, levadura, sal',
     'gluten, lácteos',
     FALSE, FALSE, TRUE),

    ('pasteleria', 'Cheesecake frutos rojos',
     'Base de galleta, crema de queso y salsa de frutos rojos.',
     43000, '/productos/cheesecake-frutos-rojos.jpg', 24,
     'queso crema, galletas, frutos rojos, azúcar',
     'gluten, lácteos, huevo',
     FALSE, FALSE, TRUE),

    ('tortas', 'Torta de chocolate',
     'Bizcocho de chocolate húmedo con ganache y decoración de autor.',
     24000, '/productos/torta-chocolate.jpg', 48,
     'chocolate 55%, harina, huevos, manteca',
     'gluten, lácteos, huevo',
     FALSE, FALSE, TRUE),

    ('pasteleria', 'Tarta frutal',
     'Masa sablée, crema pastelera y frutas de estación.',
     30000, '/productos/tarta-frutal.jpg', 24,
     'harina, manteca, huevos, frutas frescas',
     'gluten, lácteos, huevo',
     FALSE, FALSE, TRUE),

    ('masa-madre', 'Hogaza masa madre',
     'Fermentación lenta de 24 a 36 horas, corteza crocante y miga abierta.',
     6000, '/productos/hogaza-masa-madre.jpg', 36,
     'harina, agua, masa madre, sal',
     'gluten',
     TRUE, TRUE, TRUE),

    ('tortas', 'Torta flores',
     'Torta de celebración decorada con flores comestibles.',
     60000, '/productos/torta-flores.jpg', 48,
     'harina, huevos, crema, flores comestibles',
     'gluten, lácteos, huevo',
     FALSE, FALSE, TRUE),

    ('viennoiserie', 'Pain au chocolat',
     'Masa laminada con dos barras de chocolate semiamargo.',
     3100, '/productos/pain-au-chocolat.jpg', 24,
     'harina, manteca, chocolate, levadura',
     'gluten, lácteos',
     FALSE, FALSE, TRUE),

    ('masa-madre', 'Focaccia',
     'Con aceite de oliva, tomates cherry y romero.',
     3800, '/productos/focaccia.jpg', 24,
     'harina, aceite de oliva, masa madre, tomate, romero',
     'gluten',
     TRUE, FALSE, TRUE),

    ('tortas', 'Torta rosé de fresas',
     'Bizcocho de vainilla, crema chantilly y fresas frescas.',
     50000, '/productos/torta-fresas.jpg', 48,
     'harina, huevos, crema, fresas',
     'gluten, lácteos, huevo',
     FALSE, FALSE, FALSE),

    ('pasteleria', 'Brownie de chocolate vegano',
     'Chocolate al 70%, aceite de oliva y frutos secos. Sin lácteos.',
     3600, '/productos/brownie-chocolate.jpg', 24,
     'chocolate 70%, harina, aceite de oliva, nueces',
     'gluten, frutos secos',
     TRUE, FALSE, FALSE)

) AS p (
    categoria,
    nombre,
    descripcion,
    precio,
    imagen_url,
    anticipacion_horas,
    ingredientes,
    alergenos,
    sin_lacteos,
    sin_azucar_refinada,
    destacado
)

JOIN categoria c
    ON c.slug = p.categoria

WHERE NOT EXISTS (
    SELECT 1
    FROM producto existente
    WHERE existente.nombre = p.nombre
)

-- Prioriza el croissant para que sea el primero
-- en una base de datos vacía.
ORDER BY
    (p.nombre = 'Croissant de manteca') DESC;


-- ============================================================
-- 3. VARIANTES DE PRODUCTOS
-- ============================================================

INSERT INTO producto_variante (
    id_producto,
    nombre,
    precio
)

SELECT
    pr.id_producto,
    v.nombre,
    v.precio

FROM (VALUES

    ('Croissant de manteca', 'Unidad', 2800),

    ('Cheesecake frutos rojos', 'Porción', 5400),
    ('Cheesecake frutos rojos', 'Entera (8 porciones)', 43000),

    ('Torta de chocolate', '8 porciones', 24000),
    ('Torta de chocolate', '12 porciones', 32000),
    ('Torta de chocolate', '20 porciones', 48000),

    ('Tarta frutal', '6 porciones', 20000),
    ('Tarta frutal', '10 porciones', 30000),

    ('Hogaza masa madre', 'Unidad', 6000),

    ('Torta flores', '8 porciones', 36000),
    ('Torta flores', '12 porciones', 48000),
    ('Torta flores', '20 porciones', 60000),

    ('Torta rosé de fresas', '8 porciones', 25000),
    ('Torta rosé de fresas', '12 porciones', 38000),
    ('Torta rosé de fresas', '20 porciones', 50000),

    ('Brownie de chocolate vegano', 'Unidad', 3600)

) AS v (
    producto,
    nombre,
    precio
)

JOIN producto pr
    ON pr.nombre = v.producto

WHERE NOT EXISTS (
    SELECT 1
    FROM producto_variante existente
    WHERE existente.id_producto = pr.id_producto
      AND existente.nombre = v.nombre
);

COMMIT;