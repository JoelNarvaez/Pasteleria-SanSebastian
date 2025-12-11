const express = require("express");
const {
  obtenerClientes,
  obtenerCliente,
  crearCliente,
  actualizarCliente,
  eliminarCliente
} = require("../controllers/clientes.controller.js");

const router = express.Router();

// Obtener todos los clientes
router.get("/", obtenerClientes);

// Obtener un solo cliente por ID
router.get("/:id", obtenerCliente);

// Registrar un nuevo cliente
router.post("/", crearCliente);

// Actualizar datos de un cliente existente
router.put("/:id", actualizarCliente);

// Eliminar un cliente
router.delete("/:id", eliminarCliente);

module.exports = router;
