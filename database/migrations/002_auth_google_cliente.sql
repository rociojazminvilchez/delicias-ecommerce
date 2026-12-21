-- =====================================================
-- MIGRACION 002: AUTENTICACIÓN DE GOOGLE
-- Proyecto Delicias
-- =====================================================

BEGIN;
-- =====================================================
-- 1. Agregar campos para autenticación con Google
-- =====================================================

ALTER TABLE public.usuario
    ADD COLUMN google_id VARCHAR(255),
    ADD COLUMN proveedor_auth VARCHAR(20) NOT NULL DEFAULT 'local',
    ADD COLUMN email_verificado BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN foto_perfil TEXT;

-- =====================================================
-- 2. Permitir contraseñas nulas para usuarios exclusivamente Google
-- =====================================================

ALTER TABLE public.usuario
ALTER COLUMN password_hash DROP NOT NULL;

-- =====================================================
-- 3. Restricción para los proveedores permitidos
-- =====================================================
ALTER TABLE public.usuario
    ADD CONSTRAINT chk_usuario_proveedor_auth
    CHECK (proveedor_auth IN ('local', 'google'));

-- =====================================================
-- 4. Los usuarios locales deben tener contraseña
-- =====================================================
ALTER TABLE public.usuario
    ADD CONSTRAINT chk_usuario_password
    CHECK (
        proveedor_auth <> 'local'
        OR password_hash IS NOT NULL
    );

-- =====================================================
-- 5. Identificador Google único
-- =====================================================
CREATE UNIQUE INDEX uq_usuario_google_id
    ON public.usuario (google_id)
    WHERE google_id IS NOT NULL;

-- =====================================================
-- 6. Índice para búsquedas por correo
-- =====================================================
CREATE INDEX idx_usuario_email
    ON public.usuario (LOWER(email));

COMMIT;