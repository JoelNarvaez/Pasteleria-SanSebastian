function protegerPagina(rolesPermitidos = []) {
    const usuario = JSON.parse(localStorage.getItem("usuario"));

    // Redirección si no hay sesión activa
    if (!usuario) {
        window.location.href = "login.html";
        return;
    }

    // Validación del rol para restringir acceso
    if (rolesPermitidos.length > 0 && !rolesPermitidos.includes(usuario.rol)) {
        alert("No tienes permiso para acceder a esta sección.");
        window.location.href = "dashboard.html";
    }
}
function generarMenu() {
    const user = JSON.parse(localStorage.getItem("usuario"));
    const nav = document.getElementById("menuNavegacion");

    if (!user || !nav) return;

    // MENÚ PARA ADMIN
    if (user.rol === "admin") {
        nav.innerHTML = `
            <a href="dashboard.html">Dashboard</a>
            <a href="inventario.html">Inventario</a>
            <a href="reportes.html">Reportes</a>
        `;
    } 

    // MENÚ PARA EMPLEADO
    else {
        nav.innerHTML = `
            <a href="dashboard.html">Dashboard</a>
            <a href="ventas.html">Nueva Venta</a>
            <a href="encargos.html">Encargos</a>
            <a href="productos.html">Productos</a>
            <a href="turnos.html">Abrir/Cerrar Turno</a>
        `;
    }

    // Muestra el nombre del usuario en la interfaz
    const nombre = document.getElementById("vendedorNombre");
    if (nombre) nombre.innerText = user.nombre;
}

generarMenu();
