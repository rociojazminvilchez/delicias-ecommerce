const pool = require("../config/db");
const fs = require("fs");
const path = require("path");

const ESTADOS_VALIDOS = ["borrador", "publicado"];

// Consulta base: trae el producto, su categoría y sus variantes como lista
const SELECT_PRODUCTO = `
  SELECT
    p.*,
    c.nombre AS categoria,
    c.slug   AS categoria_slug,
    COALESCE(
      (SELECT json_agg(
                json_build_object(
                  'id_variante', v.id_variante,
                  'nombre',      v.nombre,
                  'precio',      v.precio
                ) ORDER BY v.precio
              )
       FROM producto_variante v
       WHERE v.id_producto = p.id_producto),
      '[]'::json
    ) AS variantes
  FROM producto p
  JOIN categoria c ON c.id_categoria = p.id_categoria
`;

// PostgreSQL devuelve NUMERIC como texto: lo pasamos a número
function formatearProducto(fila) {
  return {
    ...fila,
    precio: Number(fila.precio),
    variantes: fila.variantes.map((v) => ({ ...v, precio: Number(v.precio) })),
  };
}

// Valida que el :id de la URL sea un entero positivo
function leerId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "El id debe ser un número entero positivo." });
    return null;
  }
  return id;
}

// GET /api/categorias
async function listarCategorias(req, res) {
  const resultado = await pool.query(
    "SELECT id_categoria, nombre, slug FROM categoria ORDER BY nombre"
  );
  res.json(resultado.rows);
}

// GET /api/productos
async function listarProductos(req, res) {
  const { incluirBorradores, estado, categoria, inclusivo, busqueda } = req.query;

  const condiciones = ["p.eliminado = false"];
  const valores = [];

  // Agrega una condición con su valor, numerando $1, $2, $3...
  function agregar(condicion, valor) {
    valores.push(valor);
    condiciones.push(condicion.replace("?", `$${valores.length}`));
  }

  if (estado) {
    if (!ESTADOS_VALIDOS.includes(estado)) {
      return res.status(400).json({ error: "El estado debe ser 'borrador' o 'publicado'." });
    }
    agregar("p.estado = ?", estado);
  } else if (incluirBorradores !== "true") {
    agregar("p.estado = ?", "publicado");
  }

  if (categoria) {
    // Acepta el id (3) o el slug (pasteleria)
    if (/^\d+$/.test(categoria)) {
      agregar("p.id_categoria = ?", Number(categoria));
    } else {
      agregar("c.slug = ?", categoria);
    }
  }

  if (inclusivo) {
    agregar("? = ANY(p.inclusivo)", inclusivo);
  }

  if (busqueda) {
    agregar("(p.nombre ILIKE ? OR p.descripcion_corta ILIKE ?)", `%${busqueda}%`);
    // el mismo valor se usa dos veces: reemplazamos el segundo "?" por el mismo número
    condiciones[condiciones.length - 1] = condiciones[condiciones.length - 1].replace(
      "?",
      `$${valores.length}`
    );
  }

  const sql = `${SELECT_PRODUCTO} WHERE ${condiciones.join(" AND ")} ORDER BY p.nombre`;
  const resultado = await pool.query(sql, valores);

  res.json(resultado.rows.map(formatearProducto));
}

// GET /api/productos/:id
async function obtenerProducto(req, res) {
  const id = leerId(req, res);
  if (id === null) return;

  const resultado = await pool.query(
    `${SELECT_PRODUCTO} WHERE p.id_producto = $1 AND p.eliminado = false`,
    [id]
  );

  if (resultado.rows.length === 0) {
    return res.status(404).json({ error: "Producto no encontrado." });
  }

  res.json(formatearProducto(resultado.rows[0]));
}
// ---------- Ayudantes para leer lo que llega del formulario ----------

function leerTexto(valor) {
  if (valor === undefined || valor === null) return null;
  const texto = String(valor).trim();
  return texto === "" ? null : texto;
}

function leerBooleano(valor) {
  return valor === true || valor === "true";
}

function limpiarLista(lista) {
  return lista.map((x) => String(x).trim()).filter((x) => x !== "");
}

// Acepta '["harina","manteca"]' o "harina, manteca". Devuelve null si es inválida.
function leerLista(valor) {
  if (Array.isArray(valor)) return limpiarLista(valor);
  const texto = leerTexto(valor);
  if (!texto) return [];
  if (texto.startsWith("[")) {
    try {
      const lista = JSON.parse(texto);
      return Array.isArray(lista) ? limpiarLista(lista) : null;
    } catch {
      return null;
    }
  }
  return limpiarLista(texto.split(","));
}

// Espera '[{"id_variante":3,"nombre":"Chica","precio":8000}, ...]'. Devuelve null si es inválida.
function leerVariantes(valor) {
  let lista = valor;
  if (typeof valor === "string") {
    if (valor.trim() === "") return [];
    try {
      lista = JSON.parse(valor);
    } catch {
      return null;
    }
  }
  if (lista === undefined || lista === null) return [];
  if (!Array.isArray(lista)) return null;

  const variantes = [];
  for (const v of lista) {
    const nombre = leerTexto(v?.nombre);
    const precio = Number(v?.precio);
    if (!nombre || !Number.isFinite(precio) || precio < 0) return null;
    const idVariante = Number(v.id_variante);
    variantes.push({
      id_variante: Number.isInteger(idVariante) && idVariante > 0 ? idVariante : null,
      nombre,
      precio,
    });
  }
  return variantes;
}

// Lee y valida todos los campos. Devuelve { errores, datos }.
function leerDatosProducto(body) {
  const errores = [];

  const nombre = leerTexto(body.nombre);
  if (!nombre) errores.push("El nombre es obligatorio.");

  const idCategoria = Number(body.id_categoria);
  if (!Number.isInteger(idCategoria) || idCategoria <= 0) {
    errores.push("La categoría es obligatoria.");
  }

  const precio = Number(body.precio);
  if (leerTexto(body.precio) === null || !Number.isFinite(precio) || precio < 0) {
    errores.push("El precio debe ser un número mayor o igual a 0.");
  }

  const anticipacion =
    leerTexto(body.anticipacion_horas) === null ? 24 : Number(body.anticipacion_horas);
  if (!Number.isInteger(anticipacion) || anticipacion < 0) {
    errores.push("La anticipación debe ser un número entero de horas.");
  }

  const estado = leerTexto(body.estado) || "borrador";
  if (!ESTADOS_VALIDOS.includes(estado)) {
    errores.push("El estado debe ser 'borrador' o 'publicado'.");
  }

  const ingredientes = leerLista(body.ingredientes);
  const alergenos = leerLista(body.alergenos);
  const inclusivo = leerLista(body.inclusivo);
  if (ingredientes === null || alergenos === null || inclusivo === null) {
    errores.push("Ingredientes, alérgenos e inclusivo deben ser listas válidas.");
  }

  const variantes = leerVariantes(body.variantes);
  if (variantes === null) {
    errores.push("Cada variante debe tener nombre y precio válidos.");
  }

  return {
    errores,
    datos: {
      id_categoria: idCategoria,
      nombre,
      descripcion_corta: leerTexto(body.descripcion_corta) || "",
      descripcion_larga: leerTexto(body.descripcion_larga),
      precio,
      presentacion: leerTexto(body.presentacion),
      estado,
      anticipacion_horas: anticipacion,
      ingredientes,
      alergenos,
      inclusivo,
      destacado: leerBooleano(body.destacado),
      variantes,
    },
  };
}

// Borra un archivo de imagen del disco (si no existe, no pasa nada)
function borrarImagen(imagenUrl) {
  if (!imagenUrl || !imagenUrl.startsWith("/uploads/productos/")) return;
  fs.unlink(path.join(__dirname, "..", imagenUrl), () => {});
}

// Traduce errores conocidos de PostgreSQL a mensajes entendibles
function mensajeErrorBase(err) {
  if (err.code === "23503") {
    return "La categoría no existe, o intentaste quitar una variante que ya tiene ventas.";
  }
  if (err.code === "23505") return "Hay dos variantes con el mismo nombre.";
  return null;
}

// Deja las variantes del producto igual a la lista recibida:
// borra las que ya no están, actualiza las que tienen id y crea las nuevas
async function sincronizarVariantes(client, idProducto, variantes) {
  const idsQueQuedan = variantes.filter((v) => v.id_variante).map((v) => v.id_variante);

  await client.query(
    "DELETE FROM producto_variante WHERE id_producto = $1 AND NOT (id_variante = ANY($2::int[]))",
    [idProducto, idsQueQuedan]
  );

  for (const v of variantes) {
    if (v.id_variante) {
      await client.query(
        "UPDATE producto_variante SET nombre = $1, precio = $2 WHERE id_variante = $3 AND id_producto = $4",
        [v.nombre, v.precio, v.id_variante, idProducto]
      );
    } else {
      await client.query(
        "INSERT INTO producto_variante (id_producto, nombre, precio) VALUES ($1, $2, $3)",
        [idProducto, v.nombre, v.precio]
      );
    }
  }
}

// ---------- Endpoints de escritura ----------

// POST /api/productos
async function crearProducto(req, res) {
  const imagenUrl = req.file ? `/uploads/productos/${req.file.filename}` : null;
  const { errores, datos } = leerDatosProducto(req.body || {});

  if (errores.length > 0) {
    borrarImagen(imagenUrl);
    return res.status(400).json({ error: errores.join(" ") });
  }

  // En un producto nuevo, ninguna variante puede traer id
  const variantesNuevas = datos.variantes.map((v) => ({ ...v, id_variante: null }));

  const client = await pool.connect();
  let idProducto;

  try {
    await client.query("BEGIN");

    const resultado = await client.query(
      `INSERT INTO producto
         (id_categoria, nombre, descripcion_corta, descripcion_larga, precio, presentacion,
          imagen_url, estado, anticipacion_horas, ingredientes, alergenos, inclusivo, destacado)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       RETURNING id_producto`,
      [
        datos.id_categoria, datos.nombre, datos.descripcion_corta, datos.descripcion_larga,
        datos.precio, datos.presentacion, imagenUrl, datos.estado, datos.anticipacion_horas,
        datos.ingredientes, datos.alergenos, datos.inclusivo, datos.destacado,
      ]
    );
    idProducto = resultado.rows[0].id_producto;

    await sincronizarVariantes(client, idProducto, variantesNuevas);
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    borrarImagen(imagenUrl);
    const mensaje = mensajeErrorBase(err);
    if (mensaje) return res.status(400).json({ error: mensaje });
    throw err;
  } finally {
    client.release();
  }

  const creado = await pool.query(`${SELECT_PRODUCTO} WHERE p.id_producto = $1`, [idProducto]);
  res.status(201).json(formatearProducto(creado.rows[0]));
}

// PUT /api/productos/:id
async function actualizarProducto(req, res) {
  const nuevaImagen = req.file ? `/uploads/productos/${req.file.filename}` : null;

  const id = leerId(req, res);
  if (id === null) {
    borrarImagen(nuevaImagen);
    return;
  }

  const { errores, datos } = leerDatosProducto(req.body || {});
  if (errores.length > 0) {
    borrarImagen(nuevaImagen);
    return res.status(400).json({ error: errores.join(" ") });
  }

  const client = await pool.connect();
  let imagenAnterior;

  try {
    await client.query("BEGIN");

    const actual = await client.query(
      "SELECT imagen_url FROM producto WHERE id_producto = $1 AND eliminado = false FOR UPDATE",
      [id]
    );
    if (actual.rows.length === 0) {
      await client.query("ROLLBACK");
      borrarImagen(nuevaImagen);
      return res.status(404).json({ error: "Producto no encontrado." });
    }
    imagenAnterior = actual.rows[0].imagen_url;

    await client.query(
      `UPDATE producto SET
         id_categoria = $1, nombre = $2, descripcion_corta = $3, descripcion_larga = $4,
         precio = $5, presentacion = $6, imagen_url = $7, estado = $8,
         anticipacion_horas = $9, ingredientes = $10, alergenos = $11,
         inclusivo = $12, destacado = $13
       WHERE id_producto = $14`,
      [
        datos.id_categoria, datos.nombre, datos.descripcion_corta, datos.descripcion_larga,
        datos.precio, datos.presentacion, nuevaImagen || imagenAnterior, datos.estado,
        datos.anticipacion_horas, datos.ingredientes, datos.alergenos, datos.inclusivo,
        datos.destacado, id,
      ]
    );

    await sincronizarVariantes(client, id, datos.variantes);
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    borrarImagen(nuevaImagen);
    const mensaje = mensajeErrorBase(err);
    if (mensaje) return res.status(400).json({ error: mensaje });
    throw err;
  } finally {
    client.release();
  }

  // Si se subió una imagen nueva, la vieja ya no se usa: la borramos del disco
  if (nuevaImagen && imagenAnterior) borrarImagen(imagenAnterior);

  const actualizado = await pool.query(`${SELECT_PRODUCTO} WHERE p.id_producto = $1`, [id]);
  res.json(formatearProducto(actualizado.rows[0]));
}

// PATCH /api/productos/:id/estado
async function cambiarEstado(req, res) {
  const id = leerId(req, res);
  if (id === null) return;

  const estado = req.body?.estado;
  if (!ESTADOS_VALIDOS.includes(estado)) {
    return res.status(400).json({ error: "El estado debe ser 'borrador' o 'publicado'." });
  }

  const resultado = await pool.query(
    `UPDATE producto SET estado = $1
     WHERE id_producto = $2 AND eliminado = false
     RETURNING id_producto, estado`,
    [estado, id]
  );

  if (resultado.rows.length === 0) {
    return res.status(404).json({ error: "Producto no encontrado." });
  }
  res.json(resultado.rows[0]);
}

// DELETE /api/productos/:id  (baja lógica)
async function eliminarProducto(req, res) {
  const id = leerId(req, res);
  if (id === null) return;

  const resultado = await pool.query(
    `UPDATE producto SET eliminado = true, estado = 'borrador'
     WHERE id_producto = $1 AND eliminado = false
     RETURNING id_producto`,
    [id]
  );

  if (resultado.rows.length === 0) {
    return res.status(404).json({ error: "Producto no encontrado." });
  }
  res.json({ mensaje: "Producto eliminado.", id_producto: id });
}
module.exports = {
  listarCategorias,
  listarProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  cambiarEstado,
  eliminarProducto,
};