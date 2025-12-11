const express = require("express");
const {
  reporteDia,
  reporteProductos,
  reporteRango
} = require("../controllers/reportes.controller.js");

const router = express.Router();

// Reporte de ventas del día
router.get("/dia", reporteDia);

// Reporte de productos más vendidos
router.get("/productos", reporteProductos);

// Reporte por rango de fechas
router.get("/rango", reporteRango);

module.exports = router;
