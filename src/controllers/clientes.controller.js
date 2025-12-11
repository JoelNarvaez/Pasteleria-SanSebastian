const {
  getClientes,
  getClienteById,
  createCliente,
  updateCliente,
  deleteCliente
} = require("../models/clientes.model");

// Obtener todos los clientes
const obtenerClientes = async (req, res) => {
  try {
    const [rows] = await getClientes();
    res.json(rows);
  } catch {
    res.status(500).json({ error: "Error obteniendo clientes" });
  }
};

// Obtener un cliente
const obtenerCliente = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await getClienteById(id);

    if (rows.length === 0)
      return res.status(404).json({ error: "Cliente no encontrado" });

    res.json(rows[0]);
  } catch {
    res.status(500).json({ error: "Error obteniendo cliente" });
  }
};

// Crear cliente
const crearCliente = async (req, res) => {
  const { nombre, telefono } = req.body;

  try {
    const [result] = await createCliente(nombre, telefono);
    res.json({ mensaje: "Cliente registrado", id: result.insertId });
  } catch {
    res.status(500).json({ error: "Error creando cliente" });
  }
};

// Actualizar cliente
const actualizarCliente = async (req, res) => {
  const { id } = req.params;
  const { nombre, telefono } = req.body;

  try {
    await updateCliente(id, nombre, telefono);
    res.json({ mensaje: "Cliente actualizado" });
  } catch {
    res.status(500).json({ error: "Error actualizando cliente" });
  }
};

// Eliminar cliente
const eliminarCliente = async (req, res) => {
  const { id } = req.params;

  try {
    await deleteCliente(id);
    res.json({ mensaje: "Cliente eliminado" });
  } catch {
    res.status(500).json({ error: "Error eliminando cliente" });
  }
};

module.exports = {
  obtenerClientes,
  obtenerCliente,
  crearCliente,
  actualizarCliente,
  eliminarCliente
};
