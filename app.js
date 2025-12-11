// Cargar variables de entorno
require("dotenv").config({ override: true });

// Base de datos=
const pool = require("./src/config/db");

// Importar dependencias principales
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 4000;

// Importar rutas
const productosRoutes = require("./src/routes/productos.routes.js");
const clientesRoutes = require("./src/routes/clientes.routes.js");
const encargosRoutes = require("./src/routes/encargos.routes.js");
const usuariosRoutes = require("./src/routes/usuarios.routes.js");
const turnosRoutes = require("./src/routes/turnos.routes.js");
const ventasRoutes = require("./src/routes/ventas.routes.js");
const reportesRoutes = require("./src/routes/reportes.routes.js");

// Middlewares
app.use(express.json());
app.use(morgan("dev"));

// Configuración de CORS
const ALLOWED_ORIGINS = [
     'http://localhost:5500',
     'http://127.0.0.1:5500',
     'http://127.0.0.1:5501',
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || ALLOWED_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS: " + origin));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    optionsSuccessStatus: 200,
  })
);

// Rutas principales
app.use("/productos", productosRoutes);
app.use("/clientes", clientesRoutes);
app.use("/encargos", encargosRoutes);
app.use("/usuarios", usuariosRoutes);
app.use("/turnos", turnosRoutes);
app.use("/ventas", ventasRoutes);
app.use("/reportes", reportesRoutes);

// Ruta de salud
app.get("/health", (_req, res) => res.json({ ok: true }));

// Probar conexión inicial a la BD
async function testConnection() {
  try {
    const [rows] = await pool.query("SELECT 1 + 1 AS result");
    console.log(
      " Conexión a la base de datos establecida. Resultado:",
      rows[0].result
    );
  } catch (error) {
    console.error(
      " Error al conectar con la base de datos:",
      error.message
    );
  }
}

// Iniciar servidor
app.listen(PORT, async () => {
  console.log(`Servidor escuchando correctamente en puerto ${PORT}`);
  await testConnection();
});
