const {
  getProductos,
  getProductoById,
  createProducto,
  updateProducto,
  deleteProducto
} = require("../models/productos.model");

// GET todos
const obtenerProductos = async (req, res) => {
  try {
    const [rows] = await getProductos();
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: "Error obteniendo productos" });
  }
};

// GET uno
const obtenerProducto = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await getProductoById(id);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    res.json(rows[0]);
  } catch {
    res.status(500).json({ error: "Error obteniendo producto" });
  }
};

// POST crear
const crearProducto = async (req, res) => {
  try {
    const [result] = await createProducto(req.body);
    res.json({ id: result.insertId, mensaje: "Producto creado" });
  } catch (error) {
    res.status(500).json({ error: "Error creando producto" });
  }
};

// PUT actualizar
const actualizarProducto = async (req, res) => {
  const { id } = req.params;

  try {
    await updateProducto(id, req.body);
    res.json({ mensaje: "Producto actualizado" });
  } catch {
    res.status(500).json({ error: "Error actualizando producto" });
  }
};

// DELETE eliminar
const eliminarProducto = async (req, res) => {
  const { id } = req.params;

  try {
    await deleteProducto(id);
    res.json({ mensaje: "Producto eliminado" });
  } catch {
    res.status(500).json({ error: "Error eliminando producto" });
  }
};

module.exports = {
  obtenerProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto
};
