
const pool = require('../config/db');
const googleClient = require('../config/google');
const jwt = require('jsonwebtoken');

const loginGoogle = async (req, res) => {
    try {
        const { credential } = req.body;

        if (!credential) {
            return res.status(400).json({
                mensaje: 'No se recibió la credencial de Google'
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error('Falta configurar JWT_SECRET');
        }

        // Verificar el ID Token de Google
        let ticket;

        try {
            ticket = await googleClient.verifyIdToken({
                idToken: credential,
                audience: process.env.GOOGLE_CLIENT_ID
            });
        } catch (error) {
            return res.status(401).json({
                mensaje: 'La credencial de Google no es válida o ha vencido'
            });
        }

        const payload = ticket.getPayload();

        if (!payload?.email || !payload?.email_verified) {
            return res.status(401).json({
                mensaje: 'El correo de Google no está verificado'
            });
        }

        const {
            sub: googleId,
            email,
            given_name: nombre = '',
            family_name: apellido = '',
            picture: fotoPerfil
        } = payload;

        // Buscar por identificador de Google o por correo
        const resultado = await pool.query(
            `SELECT *
             FROM public.usuario
             WHERE google_id = $1
                OR LOWER(email) = LOWER($2)`,
            [googleId, email]
        );

        let usuario;

        if (resultado.rows.length > 0) {

            // Si las dos búsquedas corresponden a usuarios diferentes,
            // no podemos vincularlos automáticamente.
            if (resultado.rows.length > 1) {
                return res.status(409).json({
                    mensaje: 'Existe un conflicto entre las cuentas'
                });
            }

            usuario = resultado.rows[0];

            // Evitar asociar un Google ID que ya pertenece a otra cuenta
            if (usuario.google_id && usuario.google_id !== googleId) {
                return res.status(409).json({
                    mensaje: 'La cuenta ya está vinculada a otro usuario de Google'
                });
            }

            // Vincular Google y completar los datos que estén vacíos
            const actualizado = await pool.query(
                `UPDATE public.usuario
                 SET google_id = COALESCE(google_id, $1),
                     foto_perfil = COALESCE(foto_perfil, $2)
                 WHERE id_usuario = $3
                 RETURNING *`,
                [googleId, fotoPerfil || null, usuario.id_usuario]
            );

            usuario = actualizado.rows[0];

        } else {

            // Crear un usuario nuevo
            const nuevoUsuario = await pool.query(
                `INSERT INTO public.usuario (
                    nombre,
                    apellido,
                    email,
                    telefono,
                    password_hash,
                    rol,
                    google_id,
                    proveedor_auth,
                    email_verificado,
                    foto_perfil
                )
                VALUES ($1, $2, $3, NULL, NULL, 'cliente',
                        $4, 'google', TRUE, $5)
                RETURNING *`,
                [
                    nombre,
                    apellido,
                    email,
                    googleId,
                    fotoPerfil || null
                ]
            );

            usuario = nuevoUsuario.rows[0];
        }

        // Generar JWT propio de nuestra aplicación
        const token = jwt.sign(
            {
                id: usuario.id_usuario,
                email: usuario.email,
                rol: usuario.rol
            },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        return res.status(200).json({
            token,
            usuario: {
                id: usuario.id_usuario,
                nombre: usuario.nombre,
                apellido: usuario.apellido,
                email: usuario.email,
                telefono: usuario.telefono,
                foto_perfil: usuario.foto_perfil,
                rol: usuario.rol
            }
        });

    } catch (error) {
        console.error('Error en login con Google:', error);

        return res.status(500).json({
            mensaje: 'Error interno al iniciar sesión con Google'
        });
    }
};

module.exports = {
    loginGoogle
};
