const express = require("express");
const { login } = require("../controllers/usuarios.controller.js");

const router = express.Router();

// Ruta para iniciar sesión
router.post("/login", login);

module.exports = router;
