const fs = require("fs");
const path = require("path");
const multer = require("multer");

// Carpeta donde se guardan las imágenes (se crea sola si no existe)
const CARPETA = path.join(__dirname, "..", "uploads", "productos");
fs.mkdirSync(CARPETA, { recursive: true });

// Tipos permitidos y la extensión que le ponemos a cada uno
const TIPOS_PERMITIDOS = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, CARPETA),
  filename: (req, file, cb) => {
    // No usamos el nombre original: generamos uno único
    const extension = TIPOS_PERMITIDOS[file.mimetype];
    const aleatorio = Math.round(Math.random() * 1e6);
    cb(null, `producto-${Date.now()}-${aleatorio}${extension}`);
  },
});

function fileFilter(req, file, cb) {
  if (TIPOS_PERMITIDOS[file.mimetype]) {
    cb(null, true);
  } else {
    cb(new Error("Formato de imagen no permitido. Usá JPG, PNG o WEBP."));
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

// Recibe un archivo en el campo "imagen" y, si hay error, responde 400
function subirImagenProducto(req, res, next) {
  upload.single("imagen")(req, res, (err) => {
    if (!err) return next();

    if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ error: "La imagen no puede superar los 5 MB." });
    }

    return res.status(400).json({ error: err.message });
  });
}

module.exports = subirImagenProducto;