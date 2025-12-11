const pool = require("../config/db");

// Crear venta (encabezado)
const insertarVenta = (conn, { id_usuario, subtotal, total, notas }) => {
  return conn.query(
    `INSERT INTO ventas (id_usuario, fecha, subtotal, total, notas)
     VALUES (?, NOW(), ?, ?, ?)`,
    [id_usuario, subtotal, total, notas]
  );
};

// Insertar detalle
const insertarDetalleVenta = (conn, { id_venta, id_producto, cantidad, precio_unitario }) => {
  return conn.query(
    `INSERT INTO venta_detalle (id_venta, id_producto, cantidad, precio_unitario)
     VALUES (?, ?, ?, ?)`,
    [id_venta, id_producto, cantidad, precio_unitario]
  );
};

// Descontar stock
const descontarStock = (conn, cantidad, id_producto) => {
  return conn.query(
    `UPDATE productos SET stock = stock - ? WHERE id = ?`,
    [cantidad, id_producto]
  );
};

// Obtener todas las ventas
const getVentas = () => {
  return pool.query(`SELECT * FROM ventas ORDER BY fecha DESC`);
};

// Obtener venta por ID
const getVentaById = (id) => {
  return pool.query(`SELECT * FROM ventas WHERE id = ?`, [id]);
};

// Obtener detalles de una venta
const getDetallesVenta = (id) => {
  return pool.query(
    `SELECT d.*, p.nombre
       FROM venta_detalle d
       JOIN productos p ON d.id_producto = p.id
      WHERE id_venta = ?`,
    [id]
  );
};

module.exports = {
  insertarVenta,
  insertarDetalleVenta,
  descontarStock,
  getVentas,
  getVentaById,
  getDetallesVenta
};
