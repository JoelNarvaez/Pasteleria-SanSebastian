const pool = require("../config/db");

// INSERTAR ENCARGO (ENCABEZADO)
const insertEncargo = (datos) => {
  const { id_cliente, fecha_entrega, notas, estado, subtotal, total, anticipo } = datos;

  return pool.query(
    `INSERT INTO encargos (id_cliente, fecha_entrega, notas, estado, subtotal, total, anticipo)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id_cliente, fecha_entrega, notas, estado, subtotal, total, anticipo]
  );
};

// INSERTAR DETALLE DE ENCARGO
const insertDetalle = (id_encargo, detalle) => {
  const { id_producto, cantidad, precio_unitario } = detalle;

  return pool.query(
    `INSERT INTO encargo_detalle (id_encargo, id_producto, cantidad, precio_unitario)
     VALUES (?, ?, ?, ?)`,
    [id_encargo, id_producto, cantidad, precio_unitario]
  );
};

// DESCONTAR STOCK
const descontarStock = (cantidad, id_producto) => {
  return pool.query(
    `UPDATE productos SET stock = stock - ? WHERE id = ?`,
    [cantidad, id_producto]
  );
};

// =======================================
// REGRESAR STOCK
// =======================================
const regresarStock = (cantidad, id_producto) => {
  return pool.query(
    `UPDATE productos SET stock = stock + ? WHERE id = ?`,
    [cantidad, id_producto]
  );
};

// OBTENER TODOS LOS ENCARGOS
const getEncargos = () => {
  return pool.query("SELECT * FROM encargos ORDER BY fecha_encargo DESC");
};

// OBTENER ENCARGO POR ID
const getEncargoById = (id) => {
  return pool.query("SELECT * FROM encargos WHERE id = ?", [id]);
};

// OBTENER DETALLES DE UN ENCARGO
const getDetallesByEncargo = (id) => {
  return pool.query(
    `SELECT d.*, p.nombre 
       FROM encargo_detalle d
       JOIN productos p ON d.id_producto = p.id
      WHERE id_encargo = ?`,
    [id]
  );
};

// OBTENER DETALLES SIN JOIN (para stock)
const getDetallesSinJoin = (id_encargo) => {
  return pool.query(
    "SELECT * FROM encargo_detalle WHERE id_encargo = ?",
    [id_encargo]
  );
};

// ACTUALIZAR ENCARGO
const updateEncargo = (id, datos) => {
  const { id_cliente, fecha_entrega, notas, estado, subtotal, total, anticipo } = datos;

  // AGREGAR ESTOS LOGS
  console.log("=== MODELO updateEncargo ===");
  console.log("ID:", id);
  console.log("id_cliente:", id_cliente);
  console.log("fecha_entrega:", fecha_entrega);
  console.log("notas:", notas);
  console.log("estado:", estado);
  console.log("subtotal:", subtotal);
  console.log("total:", total);
  console.log("anticipo:", anticipo);

  const query = `UPDATE encargos 
        SET id_cliente=?, fecha_entrega=?, notas=?, estado=?, subtotal=?, total=?, anticipo=?
      WHERE id=?`;
  
  const params = [id_cliente, fecha_entrega, notas, estado, subtotal, total, anticipo, id];
  
  console.log("Query:", query);
  console.log("Params:", params);

  return pool.query(query, params);
};

// ELIMINAR DETALLES
const deleteDetalles = (id_encargo) => {
  return pool.query("DELETE FROM encargo_detalle WHERE id_encargo = ?", [id_encargo]);
};

// ELIMINAR ENCARGO
const deleteEncargo = (id_encargo) => {
  return pool.query("DELETE FROM encargos WHERE id = ?", [id_encargo]);
};

module.exports = {
  insertEncargo,
  insertDetalle,
  descontarStock,
  regresarStock,
  getEncargos,
  getEncargoById,
  getDetallesByEncargo,
  getDetallesSinJoin,
  updateEncargo,
  deleteDetalles,
  deleteEncargo
};