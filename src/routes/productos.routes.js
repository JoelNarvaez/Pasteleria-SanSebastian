const express = require("express");
const {
  obtenerProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto
} = require("../controllers/productos.controller.js");

const router = express.Router();

// Listar todos los productos
router.get("/", obtenerProductos);

// Obtener un producto por ID
router.get("/:id", obtenerProducto);

// Registrar nuevo producto
router.post("/", crearProducto);

// Modificar producto existente
router.put("/:id", actualizarProducto);

// Eliminar producto
router.delete("/:id", eliminarProducto);

module.exports = router;
