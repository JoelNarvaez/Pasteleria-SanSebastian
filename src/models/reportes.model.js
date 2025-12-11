const pool = require("../config/db");

// REPORTE DEL DÍA – PRODUCTOS Y TOTALES

// Productos vendidos en el día (agrupados por producto)
const getVentasDelDia = () => {
  return pool.query(`
    SELECT 
      p.nombre,
      SUM(d.cantidad) AS cantidad,
      SUM(d.cantidad * d.precio_unitario) AS subtotal
    FROM venta_detalle d
    JOIN productos p ON p.id = d.id_producto
    JOIN ventas v ON v.id = d.id_venta
    WHERE DATE(v.fecha) = CURDATE()
    GROUP BY p.id
    ORDER BY subtotal DESC
  `);
};

// Totales del día
const getTotalesDelDia = () => {
  return pool.query(`
    SELECT 
      COUNT(*) AS total_ventas,
      SUM(total) AS monto_total
    FROM ventas
    WHERE DATE(fecha) = CURDATE()
  `);
};

// REPORTE POR PRODUCTO (GENERAL)
const getReporteProductos = () => {
  return pool.query(`
    SELECT 
      p.nombre,
      SUM(d.cantidad) AS cantidad_vendida,
      SUM(d.cantidad * d.precio_unitario) AS total_vendido,
      p.stock
    FROM venta_detalle d
    JOIN productos p ON d.id_producto = p.id
    GROUP BY p.id
    ORDER BY total_vendido DESC
  `);
};

// REPORTE POR RANGO – PRODUCTOS Y TOTALES
// Productos vendidos en un rango
const getVentasPorRango = (desde, hasta) => {
  return pool.query(`
    SELECT 
      p.nombre,
      SUM(d.cantidad) AS cantidad,
      SUM(d.cantidad * d.precio_unitario) AS subtotal
    FROM venta_detalle d
    JOIN productos p ON p.id = d.id_producto
    JOIN ventas v ON v.id = d.id_venta
    WHERE DATE(v.fecha) BETWEEN ? AND ?
    GROUP BY p.id
    ORDER BY subtotal DESC
  `, [desde, hasta]);
};

// Resumen de ventas por rango
const getResumenPorRango = (desde, hasta) => {
  return pool.query(`
    SELECT 
      COUNT(*) AS total_ventas,
      SUM(total) AS monto_total,
      AVG(total) AS promedio_diario
    FROM ventas
    WHERE DATE(fecha) BETWEEN ? AND ?
  `, [desde, hasta]);
};

module.exports = {
  getVentasDelDia,
  getTotalesDelDia,
  getReporteProductos,
  getVentasPorRango,
  getResumenPorRango
};
