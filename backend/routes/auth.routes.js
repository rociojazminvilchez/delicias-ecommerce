
const express = require('express');
const router = express.Router();

const { loginGoogle } = require('../controllers/auth.controller');

// Inicio de sesión con Google
router.post('/google', loginGoogle);

module.exports = router;
