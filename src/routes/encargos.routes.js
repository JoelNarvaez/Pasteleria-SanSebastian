const express = require("express");
const {
  obtenerEncargos,
  obtenerEncargo,
  crearEncargo,
  actualizarEncargo,
  eliminarEncargo
} = require("../controllers/encargos.controller.js");

const router = express.Router();

// LISTAR TODOS
router.get("/", obtenerEncargos);

// OBTENER UNO
router.get("/:id", obtenerEncargo);

// CREAR
router.post("/", crearEncargo);

// ACTUALIZAR
router.put("/:id", actualizarEncargo);

// ELIMINAR
router.delete("/:id", eliminarEncargo);

module.exports = router;
