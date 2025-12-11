const API_BASE = "http://localhost:3000";

// VALIDAR SESIÓN
const usuario = JSON.parse(localStorage.getItem("usuario"));

if (!usuario) {
    window.location.href = "./login.html";
}

document.getElementById("userName").innerText = usuario.nombre;

// CONFIGURAR VISIBILIDAD DEL MENÚ SEGÚN ROL
const enlaces = document.querySelectorAll("#menu a");

enlaces.forEach(a => {
    const visiblePara = a.dataset.role;

    // Oculta enlaces que no son para el admin
    if (visiblePara === "admin" && usuario.rol !== "admin") {
        a.style.display = "none";
    }

    if (visiblePara === "empleado" && usuario.rol !== "empleado") {
        a.style.display = "none";
    }
});

document.getElementById("dashboardTitle").innerText =
    usuario.rol === "admin" ? "Panel Administrativo" : "Bienvenido al Punto de Venta";

// ELEMENTOS DEL DASHBOARD
const ventasDiaBox = document.querySelector("#ventasDia");
const encargosPendientesBox = document.querySelector("#encargosPendientes");
const productosBajoStockBox = document.querySelector("#productosBajoStock");
const cajaDiaBox = document.querySelector("#cajaDia");
const tablaRecientes = document.getElementById("tablaRecientes");

// VENTAS DEL DÍA
async function cargarVentasDelDia() {
    try {
        const res = await fetch(`${API_BASE}/reportes/dia`);
        const data = await res.json();

        // Nuevo formato del backend
        const totalDia = Number(data?.monto_total ?? 0);

        ventasDiaBox.textContent = `$${totalDia.toFixed(2)}`;
        cajaDiaBox.textContent = `$${totalDia.toFixed(2)}`;

    } catch (error) {
        console.error("Error cargando ventas del día:", error);
        ventasDiaBox.textContent = "$0.00";
        cajaDiaBox.textContent = "$0.00";
    }
}

// ENCARGOS PENDIENTES
async function cargarEncargosPendientes() {
    try {
        const res = await fetch(`${API_BASE}/encargos`);
        const data = await res.json();

        const pendientes = data.filter(e => e.estado === "pendiente").length;
        encargosPendientesBox.textContent = pendientes;

    } catch (error) {
        console.error("Error cargando encargos:", error);
        encargosPendientesBox.textContent = "0";
    }
}

// PRODUCTOS BAJO STOCK
async function cargarProductosBajoStock() {
    try {
        const res = await fetch(`${API_BASE}/productos`);
        const productos = await res.json();

        const bajos = productos.filter(p => Number(p.stock) <= 5).length;
        productosBajoStockBox.textContent = bajos;

    } catch (error) {
        console.error("Error cargando productos:", error);
        productosBajoStockBox.textContent = "0";
    }
}

// VENTAS RECIENTES
async function cargarVentasRecientes() {
    try {
        const res = await fetch(`${API_BASE}/ventas`);
        let ventas = await res.json();

        // Si es empleado, solo muestra sus ventas
        if (usuario.rol !== "admin") {
            ventas = ventas.filter(v => v.id_usuario == usuario.id);
        }

        tablaRecientes.innerHTML = "";

        if (!ventas.length) {
            tablaRecientes.innerHTML = `
                <tr><td colspan="2" style="text-align:center;">Sin datos por ahora…</td></tr>
            `;
            return;
        }

        // Formato de fecha y total
        ventas.slice(0, 8).forEach(v => {
            const fechaObj = new Date(v.fecha);
            const fechaFormateada = isNaN(fechaObj)
                ? "Fecha inválida"
                : `${fechaObj.toLocaleDateString()} ${fechaObj.toLocaleTimeString()}`;

            const totalNum = Number(v.total || 0);

            tablaRecientes.innerHTML += `
                <tr>
                    <td>${fechaFormateada}</td>
                    <td>$${totalNum.toFixed(2)}</td>
                </tr>
            `;
        });

    } catch (error) {
        console.error("Error cargando ventas recientes:", error);

        tablaRecientes.innerHTML = `
            <tr><td colspan="2">Error cargando ventas</td></tr>
        `;
    }
}

// INICIALIZAR DASHBOARD
async function initDashboard() {
    await cargarVentasDelDia();
    await cargarEncargosPendientes();
    await cargarProductosBajoStock();
    await cargarVentasRecientes();
}

initDashboard();

// OCULTAR TARJETAS Y TABLA PARA ADMIN
if (usuario.rol === "admin") {
    // Oculta las tarjetas
    document.querySelector(".cards-container")?.remove();

    // Oculta ventas recientes
    document.querySelector(".ventas-recientes-section")?.remove();
}

// CERRAR SESIÓN
document.getElementById("btnLogout").addEventListener("click", () => {
    localStorage.removeItem("usuario");
    window.location.href = "./login.html";
});
