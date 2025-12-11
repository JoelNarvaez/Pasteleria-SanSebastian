const pool = require("../config/db");

// Obtener todos los clientes
const getClientes = () => {
  return pool.query("SELECT * FROM clientes");
};

// Obtener cliente por ID
const getClienteById = (id) => {
  return pool.query("SELECT * FROM clientes WHERE id = ?", [id]);
};

// Crear cliente
const createCliente = (nombre, telefono) => {
  return pool.query(
    "INSERT INTO clientes (nombre, telefono) VALUES (?, ?)",
    [nombre, telefono]
  );
};

// Actualizar cliente
const updateCliente = (id, nombre, telefono) => {
  return pool.query(
    "UPDATE clientes SET nombre=?, telefono=? WHERE id=?",
    [nombre, telefono, id]
  );
};

// Eliminar cliente
const deleteCliente = (id) => {
  return pool.query("DELETE FROM clientes WHERE id=?", [id]);
};

module.exports = {
  getClientes,
  getClienteById,
  createCliente,
  updateCliente,
  deleteCliente
};
