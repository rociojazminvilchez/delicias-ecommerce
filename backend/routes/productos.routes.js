
const { Router } = require("express");
const productos = require("../controllers/productos.controller");
const subirImagenProducto = require("../middlewares/uploadProducto");

const router = Router();

router.get("/", productos.listarProductos);
router.get("/:id", productos.obtenerProducto);
router.post("/", subirImagenProducto, productos.crearProducto);
router.put("/:id", subirImagenProducto, productos.actualizarProducto);
router.patch("/:id/estado", productos.cambiarEstado);
router.delete("/:id", productos.eliminarProducto);

module.exports = router;