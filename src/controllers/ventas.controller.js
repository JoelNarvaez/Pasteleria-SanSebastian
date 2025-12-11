const pool = require("../config/db");
const {
  insertarVenta,
  insertarDetalleVenta,
  descontarStock,
  getVentas,
  getVentaById,
  getDetallesVenta
} = require("../models/ventas.model");

// ------------------ CREAR VENTA ------------------
const crearVenta = async (req, res) => {
  const { id_usuario, subtotal, total, notas, productos } = req.body;

  const conn = await pool.getConnection();
  await conn.beginTransaction();

  try {
    // 1) Insertar venta
    const [ventaResult] = await insertarVenta(conn, {
      id_usuario,
      subtotal,
      total,
      notas
    });

    const id_venta = ventaResult.insertId;

    // 2) Insertar detalles + descontar stock
    for (const p of productos) {
      await insertarDetalleVenta(conn, {
        id_venta,
        id_producto: p.id_producto,
        cantidad: p.cantidad,
        precio_unitario: p.precio_unitario
      });

      await descontarStock(conn, p.cantidad, p.id_producto);
    }

    await conn.commit();
    conn.release();

    res.json({ mensaje: "Venta registrada", id_venta });

  } catch (error) {
    await conn.rollback();
    conn.release();
    res.status(500).json({ error: "Error registrando venta" });
  }
};

// ------------------ LISTAR TODAS ------------------
const obtenerVentas = async (req, res) => {
  try {
    const [rows] = await getVentas();
    res.json(rows);
  } catch {
    res.status(500).json({ error: "Error obteniendo ventas" });
  }
};

// ------------------ OBTENER UNA ------------------
const obtenerVenta = async (req, res) => {
  const { id } = req.params;

  try {
    const [[venta]] = await getVentaById(id);

    if (!venta)
      return res.status(404).json({ error: "Venta no encontrada" });

    const [detalles] = await getDetallesVenta(id);

    res.json({ venta, detalles });

  } catch {
    res.status(500).json({ error: "Error obteniendo venta" });
  }
};

module.exports = {
  crearVenta,
  obtenerVentas,
  obtenerVenta
};
