const pool = require("../config/db");

// Obtener el turno abierto
const getTurnoAbierto = () => {
  return pool.query(
    "SELECT * FROM turnos WHERE estado = 'abierto' LIMIT 1"
  );
};

// Abrir turno
const abrirTurnoDB = (id_usuario, monto_inicial) => {
  return pool.query(
    `INSERT INTO turnos (id_usuario, fecha_apertura, estado, monto_inicial)
     VALUES (?, NOW(), 'abierto', ?)`,
    [id_usuario, monto_inicial]
  );
};

// Cerrar turno
const cerrarTurnoDB = (id, monto_final) => {
  return pool.query(
    `UPDATE turnos
        SET fecha_cierre = NOW(),
            monto_final = ?,
            estado = 'cerrado'
      WHERE id = ?`,
    [monto_final, id]
  );
};

// Obtener turno abierto (para frontend)
const selectTurnoAbierto = () => {
  return pool.query(
    "SELECT * FROM turnos WHERE estado = 'abierto' LIMIT 1"
  );
};

// Listar todos los turnos
const getAllTurnos = () => {
  return pool.query(`
    SELECT t.*, u.nombre AS empleado
      FROM turnos t
      JOIN usuarios u ON u.id = t.id_usuario
     ORDER BY t.id DESC
  `);
};

module.exports = {
  getTurnoAbierto,
  abrirTurnoDB,
  cerrarTurnoDB,
  selectTurnoAbierto,
  getAllTurnos
};
