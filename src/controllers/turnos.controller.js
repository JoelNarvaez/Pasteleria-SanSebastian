const {
  getTurnoAbierto,
  abrirTurnoDB,
  cerrarTurnoDB,
  getAllTurnos
} = require("../models/turnos.model");

// ABRIR TURNO
const abrirTurno = async (req, res) => {
  const { id_usuario, monto_inicial } = req.body;

  try {
    const [[existeTurno]] = await getTurnoAbierto();

    if (existeTurno) {
      return res.status(400).json({ message: "Ya hay un turno abierto" });
    }

    await abrirTurnoDB(id_usuario, monto_inicial);

    res.json({ message: "Turno abierto correctamente" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error abriendo turno" });
  }
};

// CERRAR TURNO
const cerrarTurno = async (req, res) => {
  const { id } = req.params;
  const { monto_final } = req.body;

  if (monto_final == null || isNaN(monto_final)) {
    return res.status(400).json({ message: "Monto final inválido" });
  }

  try {
    const [result] = await cerrarTurnoDB(id, monto_final);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "No existe un turno abierto con ese ID"
      });
    }

    res.json({ message: "Turno cerrado correctamente" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error cerrando turno" });
  }
};

// OBTENER TURNO ACTUAL
const obtenerTurnoActual = async (req, res) => {
  try {
    const [[turno]] = await getTurnoAbierto();

    if (!turno) return res.json(null);

    res.json(turno);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error obteniendo turno actual" });
  }
};

// LISTAR TODOS LOS TURNOS
const obtenerTurnos = async (req, res) => {
  try {
    const [rows] = await getAllTurnos();
    res.json(rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error obteniendo turnos" });
  }
};

module.exports = {
  abrirTurno,
  cerrarTurno,
  obtenerTurnoActual,
  obtenerTurnos
};
