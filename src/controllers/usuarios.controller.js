const { findUser } = require("../models/usuarios.model");

// LOGIN
const login = async (req, res) => {
  const { username, password } = req.body;

  try {
    const [rows] = await findUser(username, password);

    if (rows.length === 0) {
      return res.status(401).json({ error: "Usuario o contraseña incorrectos" });
    }

    // No regresamos password
    const usuario = {
      id: rows[0].id,
      nombre: rows[0].nombre,
      username: rows[0].username,
      rol: rows[0].rol
    };

    res.json({ mensaje: "Acceso concedido", usuario });
  } catch (err) {
    console.error("ERROR EN LOGIN:", err);
    res.status(500).json({ error: "Error en login" });
}
};

module.exports = { login };
