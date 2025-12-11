const mysql = require("mysql2/promise");

// Configuración del pool de conexiones a MySQL
const pool = mysql.createPool({
  host: process.env.DB_HOST,        // Servidor de la base de datos
  user: process.env.DB_USER,        // Usuario configurado en .env
  password: process.env.DB_PASSWORD,// Contraseña del usuario
  database: process.env.DB_NAME,    // Nombre de la base de datos
  port: process.env.DB_PORT,        // Puerto de conexión
  waitForConnections: true,         // Filas de espera activadas
  connectionLimit: 10,              // Máximo de conexiones simultáneas
  queueLimit: 0,                    // Sin límite en la cola
});

// Exportación del pool para usarlo en las consultas
module.exports = pool;
