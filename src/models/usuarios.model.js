const pool = require("../config/db");

// Buscar usuario por username y password
const findUser = (username, password) => {
  return pool.query(
    "SELECT * FROM usuarios WHERE username = ? AND password = ?",
    [username, password]
  );
};

module.exports = {
  findUser
};
