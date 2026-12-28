const { Router } = require("express");
const { listarCategorias } = require("../controllers/productos.controller");

const router = Router();

// GET /api/categorias
router.get("/", listarCategorias);

module.exports = router;
