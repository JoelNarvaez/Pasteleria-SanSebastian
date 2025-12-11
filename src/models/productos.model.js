const pool = require("../config/db");

// Obtener todos los productos
const getProductos = () => {
  return pool.query("SELECT * FROM productos");
};

// Obtener producto por ID
const getProductoById = (id) => {
  return pool.query("SELECT * FROM productos WHERE id = ?", [id]);
};

// Crear producto
const createProducto = (data) => {
  const { nombre, descripcion, precio, stock, tamano } = data;

  return pool.query(
    `INSERT INTO productos (nombre, descripcion, precio, stock, tamano)
     VALUES (?, ?, ?, ?, ?)`,
    [nombre, descripcion, precio, stock, tamano]
  );
};

// Actualizar producto
const updateProducto = (id, data) => {
  const { nombre, descripcion, precio, stock, tamano } = data;

  return pool.query(
    `UPDATE productos 
        SET nombre=?, descripcion=?, precio=?, stock=?, tamano=?
      WHERE id=?`,
    [nombre, descripcion, precio, stock, tamano, id]
  );
};

// Eliminar producto
const deleteProducto = (id) => {
  return pool.query("DELETE FROM productos WHERE id = ?", [id]);
};

module.exports = {
  getProductos,
  getProductoById,
  createProducto,
  updateProducto,
  deleteProducto
};
