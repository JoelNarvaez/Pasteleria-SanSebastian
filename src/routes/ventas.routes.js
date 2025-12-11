const express = require("express");
const {
  crearVenta,
  obtenerVentas,
  obtenerVenta
} = require("../controllers/ventas.controller.js");

const router = express.Router();

// Registrar nueva venta
router.post("/", crearVenta);

// Listar todas las ventas
router.get("/", obtenerVentas);

// Obtener una venta por ID
router.get("/:id", obtenerVenta);

module.exports = router;
