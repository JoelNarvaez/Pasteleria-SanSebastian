const {
  getVentasDelDia,
  getTotalesDelDia,
  getReporteProductos,
  getVentasPorRango,
  getResumenPorRango
} = require("../models/reportes.model");

//                     REPORTE DEL DÍA
const reporteDia = async (req, res) => {
  try {
    const [ventas] = await getVentasDelDia();       // lista de productos vendidos hoy
    const [totales] = await getTotalesDelDia();     // totales del día (monto, total_ventas)

    const resumen = totales[0] || { total_ventas: 0, monto_total: 0 };

    res.json({
      total_ventas: resumen.total_ventas || 0,
      monto_total: parseFloat(resumen.monto_total || 0),

      // el frontend espera un array llamado "productos"
      productos: ventas.map(v => ({
        nombre: v.nombre,
        cantidad: v.cantidad,
        subtotal: parseFloat(v.subtotal || 0)
      }))
    });

  } catch (error) {
    console.error("ERROR REPORTE DIA:", error);
    res.status(500).json({ error: "Error generando reporte del día" });
  }
};

//                   REPORTE POR PRODUCTOS (GENERAL)
const reporteProductos = async (req, res) => {
  try {
    const [rows] = await getReporteProductos();

    const productos = rows.map(p => ({
      nombre: p.nombre,
      cantidad_vendida: p.cantidad_vendida || 0,
      total_vendido: parseFloat(p.total_vendido || 0),
      stock: p.stock || 0
    }));

    res.json(productos);

  } catch (error) {
    console.error("ERROR REPORTE PRODUCTOS:", error);
    res.status(500).json({ error: "Error generando reporte por producto" });
  }
};

//              REPORTE POR RANGO DE FECHAS
const reporteRango = async (req, res) => {
  const { desde, hasta } = req.query;

  try {
    const [ventas] = await getVentasPorRango(desde, hasta);
    const [r] = await getResumenPorRango(desde, hasta);
    const resumen = r[0] || {};

    res.json({
      total_ventas: resumen.total_ventas || 0,
      monto_total: parseFloat(resumen.monto_total || 0),
      promedio_diario: parseFloat(resumen.promedio_diario || 0),

      productos: ventas.map(v => ({
        nombre: v.nombre,
        cantidad: v.cantidad || 0,
        subtotal: parseFloat(v.subtotal || 0)
      }))
    });

  } catch (error) {
    console.error("ERROR REPORTE POR RANGO:", error);
    res.status(500).json({ error: "Error generando reporte por rango de fechas" });
  }
};

module.exports = {
  reporteDia,
  reporteProductos,
  reporteRango
};
