const {
    getEncargos,
    getEncargoById,
    getDetallesByEncargo,
    getDetallesSinJoin,
    insertEncargo,
    insertDetalle,
    deleteDetalles,
    updateEncargo,
    deleteEncargo
} = require("../models/encargos.model");

//   LISTAR TODOS LOS ENCARGOS
const obtenerEncargos = async (req, res) => {
    try {
        const [rows] = await getEncargos();
        res.json(rows);
    } catch (error) {
        console.error("ERROR LISTAR ENCARGOS:", error);
        res.status(500).json({ message: "Error obteniendo encargos" });
    }
};

//   OBTENER ENCARGO + DETALLES
const obtenerEncargo = async (req, res) => {
    const { id } = req.params;

    try {
        const [encargoRows] = await getEncargoById(id);

        if (!encargoRows || encargoRows.length === 0) {
            return res.status(404).json({ message: "Encargo no encontrado" });
        }

        const encargo = encargoRows[0];

        const [detalles] = await getDetallesByEncargo(id);

        res.json({
            encargo,
            detalles
        });

    } catch (error) {
        console.error("ERROR OBTENER ENCARGO:", error);
        res.status(500).json({ message: "Error obteniendo encargo" });
    }
};

//   CREAR ENCARGO NUEVO
const crearEncargo = async (req, res) => {
    const data = req.body;

    try {
        // Insertar encabezado
        const [result] = await insertEncargo(data);
        const encargoId = result.insertId;

        // Insertar detalles
        for (const p of data.productos) {
            await insertDetalle(encargoId, p);
        }

        res.json({ message: "Encargo creado", id: encargoId });

    } catch (error) {
        console.error("ERROR CREAR ENCARGO:", error);
        res.status(500).json({ message: "Error creando encargo" });
    }
};

//   ACTUALIZAR ENCARGO
const actualizarEncargo = async (req, res) => {
    const { id } = req.params;
    const data = req.body;

    // AGREGAR ESTE LOG
    console.log("=== DATOS RECIBIDOS PARA ACTUALIZAR ===");
    console.log("ID:", id);
    console.log("Data completa:", JSON.stringify(data, null, 2));
    console.log("Estado recibido:", data.estado);

    try {
        // Actualizar encabezado
        await updateEncargo(id, data);

        // Solo actualizar detalles si vienen productos
        if (data.productos && Array.isArray(data.productos) && data.productos.length > 0) {
            // Borrar detalles previos
            await deleteDetalles(id);

            // Insertar los actualizados
            for (const p of data.productos) {
                await insertDetalle(id, p);
            }
        }

        res.json({ message: "Encargo actualizado" });

    } catch (error) {
        console.error("ERROR ACTUALIZAR ENCARGO:", error);
        res.status(500).json({ message: "Error actualizando encargo" });
    }
};

//   ELIMINAR ENCARGO
const eliminarEncargo = async (req, res) => {
    const { id } = req.params;

    try {
        await deleteDetalles(id);
        await deleteEncargo(id);

        res.json({ message: "Encargo eliminado" });

    } catch (error) {
        console.error("ERROR ELIMINAR ENCARGO:", error);
        res.status(500).json({ message: "Error eliminando encargo" });
    }
};

module.exports = {
    obtenerEncargos,
    obtenerEncargo,
    crearEncargo,
    actualizarEncargo,
    eliminarEncargo
};