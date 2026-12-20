-- =====================================================
-- MIGRACION 001: PRODUCTOS Y CATALOGO
-- Proyecto Delicias
-- =====================================================

BEGIN;

-- =====================================================
-- 1. TABLA PRODUCTO
-- =====================================================

-- Agregar eliminado para bajas logicas

ALTER TABLE producto
ADD COLUMN IF NOT EXISTS eliminado BOOLEAN NOT NULL DEFAULT FALSE;


-- Renombrar descripcion a descripcion_larga
-- Solo si todavia existe la columna anterior

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'producto'
          AND column_name = 'descripcion'
    )
    AND NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'producto'
          AND column_name = 'descripcion_larga'
    )
    THEN
        ALTER TABLE producto
        RENAME COLUMN descripcion TO descripcion_larga;
    END IF;
END $$;


-- Hacer obligatoria descripcion_corta

ALTER TABLE producto
ADD COLUMN IF NOT EXISTS descripcion_corta TEXT;

UPDATE producto
SET descripcion_corta = ''
WHERE descripcion_corta IS NULL;

ALTER TABLE producto
ALTER COLUMN descripcion_corta SET DEFAULT '',
ALTER COLUMN descripcion_corta SET NOT NULL;


-- Agrandar presentacion

ALTER TABLE producto
ALTER COLUMN presentacion TYPE VARCHAR(120);


-- =====================================================
-- 2. INGREDIENTES Y ALERGENOS
-- =====================================================

-- Convertir ingredientes de TEXT a TEXT[]
-- Solo si todavia es texto

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'producto'
          AND column_name = 'ingredientes'
          AND data_type <> 'ARRAY'
    ) THEN

        ALTER TABLE producto
        ALTER COLUMN ingredientes DROP DEFAULT;

        ALTER TABLE producto
        ALTER COLUMN ingredientes TYPE TEXT[]
        USING CASE
            WHEN ingredientes IS NULL
                 OR BTRIM(ingredientes) = ''
            THEN ARRAY[]::TEXT[]
            ELSE regexp_split_to_array(
                BTRIM(ingredientes), '\s*,\s*'
            )
        END;
    END IF;
END $$;

UPDATE producto
SET ingredientes = '{}'
WHERE ingredientes IS NULL;

ALTER TABLE producto
ALTER COLUMN ingredientes SET DEFAULT '{}',
ALTER COLUMN ingredientes SET NOT NULL;


-- Convertir alergenos de TEXT a TEXT[]

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'producto'
          AND column_name = 'alergenos'
          AND data_type <> 'ARRAY'
    ) THEN

        ALTER TABLE producto
        ALTER COLUMN alergenos DROP DEFAULT;

        ALTER TABLE producto
        ALTER COLUMN alergenos TYPE TEXT[]
        USING CASE
            WHEN alergenos IS NULL
                 OR BTRIM(alergenos) = ''
            THEN ARRAY[]::TEXT[]
            ELSE regexp_split_to_array(
                BTRIM(alergenos), '\s*,\s*'
            )
        END;
    END IF;
END $$;

UPDATE producto
SET alergenos = '{}'
WHERE alergenos IS NULL;

ALTER TABLE producto
ALTER COLUMN alergenos SET DEFAULT '{}',
ALTER COLUMN alergenos SET NOT NULL;


-- =====================================================
-- 3. COLUMNA INCLUSIVO
-- =====================================================

ALTER TABLE producto
ADD COLUMN IF NOT EXISTS inclusivo TEXT[] NOT NULL DEFAULT '{}';

-- Migrar los valores anteriores de las columnas booleanas

DO $$
DECLARE
    tiene_lacteos BOOLEAN;
    tiene_azucar BOOLEAN;
    tiene_tacc BOOLEAN;
BEGIN
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'producto'
          AND column_name = 'sin_lacteos'
    ) INTO tiene_lacteos;

    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'producto'
          AND column_name = 'sin_azucar_refinada'
    ) INTO tiene_azucar;

    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'producto'
          AND column_name = 'sin_tacc'
    ) INTO tiene_tacc;

    IF tiene_lacteos THEN
        UPDATE producto
        SET inclusivo = array_append(inclusivo, 'sin_lacteos')
        WHERE sin_lacteos IS TRUE
          AND NOT ('sin_lacteos' = ANY(inclusivo));
    END IF;

    IF tiene_azucar THEN
        UPDATE producto
        SET inclusivo = array_append(inclusivo, 'sin_azucar_refinada')
        WHERE sin_azucar_refinada IS TRUE
          AND NOT ('sin_azucar_refinada' = ANY(inclusivo));
    END IF;

    IF tiene_tacc THEN
        UPDATE producto
        SET inclusivo = array_append(inclusivo, 'sin_tacc')
        WHERE sin_tacc IS TRUE
          AND NOT ('sin_tacc' = ANY(inclusivo));
    END IF;
END $$;


-- Eliminar las columnas anteriores

ALTER TABLE producto
DROP COLUMN IF EXISTS sin_lacteos,
DROP COLUMN IF EXISTS sin_azucar_refinada,
DROP COLUMN IF EXISTS sin_tacc;


-- =====================================================
-- 4. TABLA PRODUCTO_VARIANTE
-- =====================================================

-- Agrandar nombre

ALTER TABLE producto_variante
ALTER COLUMN nombre TYPE VARCHAR(80);


-- Actualizar la clave foranea para borrado en cascada

DO $$
DECLARE
    fk RECORD;
BEGIN
    FOR fk IN
        SELECT c.conname, c.confdeltype
        FROM pg_constraint c
        WHERE c.conrelid = 'producto_variante'::regclass
          AND c.confrelid = 'producto'::regclass
          AND c.contype = 'f'
          AND c.conkey = ARRAY[
              (SELECT attnum
               FROM pg_attribute
               WHERE attrelid = 'producto_variante'::regclass
                 AND attname = 'id_producto')
          ]::SMALLINT[]
    LOOP
        IF fk.confdeltype <> 'c' THEN
            EXECUTE format(
                'ALTER TABLE producto_variante DROP CONSTRAINT %I',
                fk.conname
            );

            EXECUTE format(
                'ALTER TABLE producto_variante
                 ADD CONSTRAINT %I
                 FOREIGN KEY (id_producto)
                 REFERENCES producto(id_producto)
                 ON DELETE CASCADE',
                fk.conname
            );
        END IF;
    END LOOP;
END $$;

COMMIT;