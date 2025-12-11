const express = require("express");
const {
  abrirTurno,
  cerrarTurno,
  obtenerTurnoActual,
  obtenerTurnos
} = require("../controllers/turnos.controller.js");

const router = express.Router();

// Ruta para abrir un turno
router.post("/abrir", abrirTurno);

// Ruta para cerrar un turno por ID
router.put("/cerrar/:id", cerrarTurno);

// Ruta que devuelve el turno actualmente abierto
router.get("/abierto", obtenerTurnoActual);

// Ruta que devuelve todos los turnos registrados
router.get("/", obtenerTurnos);

module.exports = router;
