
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

        // Verificar la credencial de Google
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const payload = ticket.getPayload();

        const {
            sub: googleId,
            given_name: nombre,
            family_name: apellido,
            email,
            email_verified: emailVerificado,
            picture: fotoPerfil
        } = payload;

        if (!email || !emailVerificado) {
            return res.status(401).json({
                mensaje: 'El correo de Google no está verificado'
            });
        }

        // Buscar primero por el identificador único de Google
        let resultado = await pool.query(
            `SELECT * FROM usuario WHERE google_id = $1`,
            [googleId]
        );

        let usuario;

        if (resultado.rows.length > 0) {
            usuario = resultado.rows[0];

            // Actualizar los datos del perfil
            const actualizado = await pool.query(
                `UPDATE usuario
                 SET email_verificado = TRUE,
                     foto_perfil = $1
                 WHERE id_usuario = $2
                 RETURNING *`,
                [fotoPerfil || null, usuario.id_usuario]
            );

            usuario = actualizado.rows[0];

        } else {
            // Comprobar si ya existe una cuenta con ese correo
            resultado = await pool.query(
                `SELECT * FROM usuario
                 WHERE LOWER(email) = LOWER($1)`,
                [email]
            );

            if (resultado.rows.length > 0) {
                return res.status(409).json({
                    mensaje: 'Ya existe una cuenta con este correo. Iniciá sesión con tu método habitual.'
                });
            }

            // Registrar un usuario nuevo
            const nuevoUsuario = await pool.query(
                `INSERT INTO usuario (
                    nombre,
                    apellido,
                    email,
                    password_hash,
                    rol,
                    google_id,
                    proveedor_auth,
                    email_verificado,
                    foto_perfil
                )
                VALUES ($1, $2, $3, NULL, 'cliente', $4, 'google', TRUE, $5)
                RETURNING *`,
                [
                    nombre || '',
                    apellido || '',
                    email,
                    googleId,
                    fotoPerfil || null
                ]
            );

            usuario = nuevoUsuario.rows[0];
        }

        // Generar token de autenticación
        const token = jwt.sign(
            {
                id: usuario.id_usuario,
                email: usuario.email,
                rol: usuario.rol
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        return res.status(200).json({
            mensaje: 'Inicio de sesión exitoso',
            token,
            usuario: {
                id: usuario.id_usuario,
                nombre: usuario.nombre,
                apellido: usuario.apellido,
                email: usuario.email,
                rol: usuario.rol,
                foto_perfil: usuario.foto_perfil
            }
        });

    } catch (error) {
        console.error('Error en login con Google:', error);

        return res.status(500).json({
            mensaje: 'Error al iniciar sesión con Google'
        });
    }
};

module.exports = {
    loginGoogle
};
