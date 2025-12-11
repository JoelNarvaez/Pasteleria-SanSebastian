const API_URL = "http://localhost:3000/turnos";
const usuario = JSON.parse(localStorage.getItem("usuario"));

// MOSTRAR USUARIO LOGUEADO
if (usuario && usuario.nombre && usuario.rol) {
    document.getElementById("info-usuario").innerText =
        `Empleado: ${usuario.nombre} (${usuario.rol})`;
}

// CARGAR LISTA COMPLETA DE TURNOS
async function cargarTurnos() {
    try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error("Error al obtener turnos");

        const lista = await res.json();
        const tbody = document.getElementById("tabla-turnos");
        tbody.innerHTML = "";

        // Mensaje cuando no hay registros
        if (lista.length === 0) {
            tbody.innerHTML =
                '<tr><td colspan="8" class="empty-state">Sin turnos registrados</td></tr>';
            return;
        }

        // Recorre turnos y arma filas
        lista.forEach(t => {
            const fila = document.createElement("tr");

            const inicio = t.fecha_apertura
                ? new Date(t.fecha_apertura).toLocaleString("es-MX")
                : "-";

            const fin = t.fecha_cierre
                ? new Date(t.fecha_cierre).toLocaleString("es-MX")
                : "-";

            const montoInicial = Number(t.monto_inicial) || 0;
            const montoFinal = Number(t.monto_final) || 0;
            const diferencia = montoFinal - montoInicial;

             // Clase visual según diferencia de dinero
            let diffClass = "diferencia-neutral";
            let diffText = "-";

            if (t.estado === "cerrado") {
                if (diferencia > 0) {
                    diffClass = "diferencia-positiva";
                    diffText = `+$${diferencia.toFixed(2)}`;
                } else if (diferencia < 0) {
                    diffClass = "diferencia-negativa";
                    diffText = `-$${Math.abs(diferencia).toFixed(2)}`;
                } else {
                    diffText = "$0.00";
                }
            }

            // Etiqueta del estado del turno
            const estadoBadge =
                t.estado === "abierto"
                    ? `<span class="badge-estado badge-abierto">abierto</span>`
                    : `<span class="badge-estado badge-cerrado">cerrado</span>`;

             // Inserta fila a la tabla
            fila.innerHTML = `
                <td><strong>#${t.id}</strong></td>
                <td>${t.empleado || "N/A"}</td>
                <td>${inicio}</td>
                <td>${fin}</td>
                <td>$${montoInicial.toFixed(2)}</td>
                <td>${t.estado === "cerrado" ? "$" + montoFinal.toFixed(2) : "-"}</td>
                <td><span class="${diffClass}">${diffText}</span></td>
                <td>${estadoBadge}</td>
            `;

            tbody.appendChild(fila);
        });

    } catch (error) {
        console.error("Error cargando turnos:", error);
        alert("Error al cargar turnos del servidor");
    }
}

// CARGAR TURNO ACTUAL
async function cargarTurnoActual() {
    try {
        const res = await fetch(API_URL + "/abierto");
        const turno = await res.json();

        const div = document.getElementById("turno-actual");

        // Caso sin turno activo
        if (!turno || !turno.id) {
            div.innerHTML = `
                <div class="turno-cerrado">
                    <div class="status-icon">🔒</div>
                    <div class="status-text">No hay turno abierto</div>
                </div>
            `;
            document.getElementById("abrir-section").style.display = "block";
            document.getElementById("cerrar-section").style.display = "none";
            return;
        }

        // Muestra info del turno activo
        const inicio = new Date(turno.fecha_apertura).toLocaleString("es-MX");
        const montoInicial = Number(turno.monto_inicial).toFixed(2);

        div.innerHTML = `
            <div class="turno-abierto">
                <div class="turno-badge">Turno Activo</div>
                <div class="turno-id">#${turno.id}</div>

                <div class="turno-detalle">
                    <div class="detalle-item">
                        <div class="detalle-label">Inicio</div>
                        <div class="detalle-valor">${inicio}</div>
                    </div>
                    <div class="detalle-item">
                        <div class="detalle-label">Monto Inicial</div>
                        <div class="detalle-valor">$${montoInicial}</div>
                    </div>
                </div>
            </div>
        `;

        // Ajusta opciones según estado
        document.getElementById("abrir-section").style.display = "none";
        document.getElementById("cerrar-section").style.display = "block";
        document.getElementById("cerrar-section").dataset.id = turno.id;

    } catch (error) {
        console.error("Error en turno actual:", error);

        document.getElementById("turno-actual").innerHTML = `
            <div class="turno-cerrado">
                <div class="status-icon"></div>
                <div class="status-text">Error cargando turno actual</div>
            </div>
        `;
    }
}

// ABRIR TURNO
async function abrirTurno() {
    const monto = Number(document.getElementById("monto_inicial").value);

    if (isNaN(monto) || monto < 0) {
        alert("Ingresa un monto inicial válido");
        return;
    }

    const data = {
        id_usuario: usuario.id,
        monto_inicial: monto
    };

    try {
        const res = await fetch(API_URL + "/abrir", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        const result = await res.json();

        // Manejo de error del servidor
        if (!res.ok) {
            alert(result.message || "Error al abrir turno");
            return;
        }

        alert("Turno abierto correctamente");
        document.getElementById("monto_inicial").value = "";

        cargarTurnoActual();
        cargarTurnos();

    } catch (error) {
        console.error(error);
        alert("Error al conectar con el servidor");
    }
}

// CERRAR TURNO ACTIVO
async function cerrarTurno() {
    const turnoId = document.getElementById("cerrar-section").dataset.id;
    const monto = Number(document.getElementById("monto_final").value);

     // Validaciones
    if (!turnoId) {
        alert("No hay turno abierto");
        return;
    }

    if (isNaN(monto) || monto < 0) {
        alert("Monto final inválido");
        return;
    }

    if (!confirm("¿Seguro que deseas cerrar este turno?")) return;

    try {
        const res = await fetch(API_URL + "/cerrar/" + turnoId, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ monto_final: monto })
        });

        const result = await res.json();

        if (!res.ok) {
            alert(result.message || "Error al cerrar turno");
            return;
        }

        alert("Turno cerrado correctamente");
        document.getElementById("monto_final").value = "";

        cargarTurnoActual();
        cargarTurnos();

    } catch (error) {
        console.error(error);
        alert("Error al cerrar turno");
    }
}

// LOGOUT
// Cierra sesión y limpia datos
function logout() {
    localStorage.removeItem("usuario");
    location.href = "login.html";
}

// INICIAR TODO
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
        cargarTurnoActual();
        cargarTurnos();
    });
} else {
    cargarTurnoActual();
    cargarTurnos();
}
