const API_URL = "http://localhost:3000/reportes";
const usuario = JSON.parse(localStorage.getItem("usuario"));

// Mostrar información del usuario
if (usuario && usuario.nombre && usuario.rol) {
    document.getElementById("usuario-info").innerText = `Usuario: ${usuario.nombre} (${usuario.rol})`;
}

// REPORTE DEL DÍA 
async function cargarReporteDia() {
    const display = document.getElementById("reporte-dia");
    display.innerHTML = '<div class="empty-reporte">Cargando reporte...</div>';
    
    // Cambiar al tab de día automaticamente
    document.querySelector('[data-tab="dia"]').click();
    
    try {
        // Consulta el reporte diario desde la API
        const res = await fetch(`${API_URL}/dia`);
        
        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }
        
        const data = await res.json();
        
        console.log("Reporte del día cargado:", data);
        
        // Crear visualización con cards
        // Construye tarjetas principales del resumen
        let html = `
            <!-- ESTADÍSTICAS PRINCIPALES -->
            <div class="stats-grid">
                <div class="stat-card">
                    <span class="stat-icon"></span>
                    <div class="stat-label">Total Ventas</div>
                    <div class="stat-value">${data.total_ventas || 0}</div>
                </div>
                <div class="stat-card success">
                    <span class="stat-icon"></span>
                    <div class="stat-label">Ingresos del Día</div>
                    <div class="stat-value">$${parseFloat(data.monto_total || 0).toFixed(2)}</div>
                </div>
                <div class="stat-card info">
                    <span class="stat-icon"></span>
                    <div class="stat-label">Productos Vendidos</div>
                    <div class="stat-value">${data.productos ? data.productos.length : 0}</div>
                </div>
            </div>

            <div class="resumen-card">
                <div class="resumen-title"> Resumen del ${new Date().toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
                <div class="resumen-item">
                    <span class="resumen-label">Ticket promedio:</span>
                    <span class="resumen-value">$${data.total_ventas > 0 ? (parseFloat(data.monto_total || 0) / data.total_ventas).toFixed(2) : '0.00'}</span>
                </div>
                <div class="resumen-item">
                    <span class="resumen-label">Estado del día:</span>
                    <span class="resumen-value">${data.total_ventas > 0 ? 'Activo 🟢' : 'Sin ventas 🔴'}</span>
                </div>
            </div>
        `;
        
        // Renderiza la tabla de productos vendidos
        if (data.productos && data.productos.length > 0) {
            html += `
                <h3 class="section-title"> Productos Más Vendidos</h3>
                <div class="productos-table-container">
                    <table class="productos-table">
                        <thead>
                            <tr>
                                <th>Ranking</th>
                                <th>Producto</th>
                                <th>Cantidad</th>
                                <th>Ingresos</th>
                                <th>Participación</th>
                            </tr>
                        </thead>
                        <tbody>
            `;
            
            const montoTotal = parseFloat(data.monto_total || 0);
            
            data.productos.forEach((p, index) => {
                const subtotal = parseFloat(p.subtotal || 0);
                const participacion = montoTotal > 0 ? (subtotal / montoTotal * 100) : 0;
                const badgeClass = index < 3 ? 'top' : 'normal';
                
                html += `
                    <tr>
                        <td><span class="ranking-badge ${badgeClass}">${index + 1}</span></td>
                        <td class="producto-nombre">${p.nombre}</td>
                        <td class="producto-cantidad">${p.cantidad || 0} unidades</td>
                        <td class="producto-precio">$${subtotal.toFixed(2)}</td>
                        <td>
                            ${participacion.toFixed(1)}%
                            <div class="progress-bar-container">
                                <div class="progress-bar" style="width: ${participacion}%"></div>
                            </div>
                        </td>
                    </tr>
                `;
            });
            
            html += `
                        </tbody>
                    </table>
                </div>
            `;
        } else {
            html += `
                <div class="empty-reporte" style="min-height: 200px;">
                    📭 No hay ventas registradas el día de hoy
                </div>
            `;
        }
        
        display.innerHTML = html;
        
    } catch (error) {
        console.error("Error al cargar reporte del día:", error);
        display.innerHTML = '<div class="empty-reporte">Error al cargar el reporte. Verifica la conexión con el servidor.</div>';
        alert("Error al cargar el reporte del día");
    }
}

// REPORTE POR PRODUCTO 
async function cargarReporteProductos() {
    const display = document.getElementById("reporte-productos");
    display.innerHTML = '<div class="empty-reporte">Cargando reporte...</div>';
    
    // Cambiar al tab de productos
    document.querySelector('[data-tab="productos"]').click();
    
    try {
        const res = await fetch(`${API_URL}/productos`);
        
        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }
        
        const data = await res.json();
        
        console.log("Reporte por productos cargado:", data);
        
        let html = '';
        
        if (data && data.length > 0) {
            // Calcular totales
            const totalVendido = data.reduce((sum, p) => sum + parseFloat(p.total_vendido || 0), 0);
            const totalUnidades = data.reduce((sum, p) => sum + parseInt(p.cantidad_vendida || 0), 0);
            
            html += `
                <!-- ESTADÍSTICAS PRINCIPALES -->
                <div class="stats-grid">
                    <div class="stat-card">
                        <span class="stat-icon"></span>
                        <div class="stat-label">Productos Totales</div>
                        <div class="stat-value">${data.length}</div>
                    </div>
                    <div class="stat-card success">
                        <span class="stat-icon"></span>
                        <div class="stat-label">Ingresos Totales</div>
                        <div class="stat-value">$${totalVendido.toFixed(2)}</div>
                    </div>
                    <div class="stat-card info">
                        <span class="stat-icon"></span>
                        <div class="stat-label">Unidades Vendidas</div>
                        <div class="stat-value">${totalUnidades}</div>
                    </div>
                </div>

                <h3 class="section-title">Análisis por Producto</h3>
                <div class="productos-table-container">
                    <table class="productos-table">
                        <thead>
                            <tr>
                                <th>Ranking</th>
                                <th>Producto</th>
                                <th>Unidades Vendidas</th>
                                <th>Ingresos</th>
                                <th>Stock Actual</th>
                                <th>Rendimiento</th>
                            </tr>
                        </thead>
                        <tbody>
            `;
            
            // Genera tabla comparativa por producto
            data.forEach((p, index) => {
                const totalVendidoProd = parseFloat(p.total_vendido || 0);
                const participacion = totalVendido > 0 ? (totalVendidoProd / totalVendido * 100) : 0;
                const badgeClass = index < 3 ? 'top' : 'normal';
                const stock = parseInt(p.stock || 0);
                const stockStatus = stock > 10 ? '🟢' : stock > 0 ? '🟡' : '🔴';
                
                html += `
                    <tr>
                        <td><span class="ranking-badge ${badgeClass}">${index + 1}</span></td>
                        <td class="producto-nombre">${p.nombre}</td>
                        <td class="producto-cantidad">${p.cantidad_vendida || 0} unidades</td>
                        <td class="producto-precio">$${totalVendidoProd.toFixed(2)}</td>
                        <td>${stock} ${stockStatus}</td>
                        <td>
                            ${participacion.toFixed(1)}%
                            <div class="progress-bar-container">
                                <div class="progress-bar" style="width: ${participacion}%"></div>
                            </div>
                        </td>
                    </tr>
                `;
            });
            
            html += `
                        </tbody>
                    </table>
                </div>
            `;
        } else {
            html = `
                <div class="empty-reporte">
                    📭 No hay ventas registradas por producto
                </div>
            `;
        }
        
        display.innerHTML = html;
        
    } catch (error) {
        console.error("Error al cargar reporte de productos:", error);
        display.innerHTML = '<div class="empty-reporte"> Error al cargar el reporte. Verifica la conexión con el servidor.</div>';
        alert("Error al cargar el reporte de productos");
    }
}

// REPORTE POR RANGO 
async function cargarReporteRango() {
    const desde = document.getElementById("desde").value;
    const hasta = document.getElementById("hasta").value;
    
    // Validación básica de fechas seleccionadas
    if (!desde || !hasta) {
        alert("⚠️ Selecciona las fechas de inicio y fin");
        return;
    }
    
    if (desde > hasta) {
        alert("⚠️ La fecha de inicio no puede ser mayor que la fecha de fin");
        return;
    }
    
    const display = document.getElementById("reporte-rango");
    display.innerHTML = '<div class="empty-reporte">Cargando reporte...</div>';
    
    // Cambiar al tab de rango
    document.querySelector('[data-tab="rango"]').click();
    
    try {
        const res = await fetch(`${API_URL}/rango?desde=${desde}&hasta=${hasta}`);
        
        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }
        
        const data = await res.json();
        
        console.log("Reporte por rango cargado:", data);
        
        // Calcular días del período
        const fechaInicio = new Date(desde);
        const fechaFin = new Date(hasta);
        const dias = Math.ceil((fechaFin - fechaInicio) / (1000 * 60 * 60 * 24)) + 1;
        
        let html = `
            <!-- ESTADÍSTICAS PRINCIPALES -->
            <div class="stats-grid">
                <div class="stat-card">
                    <span class="stat-icon"></span>
                    <div class="stat-label">Período</div>
                    <div class="stat-value">${dias} días</div>
                </div>
                <div class="stat-card success">
                    <span class="stat-icon"></span>
                    <div class="stat-label">Ingresos Totales</div>
                    <div class="stat-value">$${parseFloat(data.monto_total || 0).toFixed(2)}</div>
                </div>
                <div class="stat-card info">
                    <span class="stat-icon"></span>
                    <div class="stat-label">Promedio Diario</div>
                    <div class="stat-value">$${parseFloat(data.promedio_diario || 0).toFixed(2)}</div>
                </div>
                <div class="stat-card warning">
                    <span class="stat-icon"></span>
                    <div class="stat-label">Total Ventas</div>
                    <div class="stat-value">${data.total_ventas || 0}</div>
                </div>
            </div>

            <div class="resumen-card">
                <div class="resumen-title">Período Analizado</div>
                <div class="resumen-item">
                    <span class="resumen-label">Desde:</span>
                    <span class="resumen-value">${new Date(desde).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <div class="resumen-item">
                    <span class="resumen-label">Hasta:</span>
                    <span class="resumen-value">${new Date(hasta).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <div class="resumen-item">
                    <span class="resumen-label">Ticket promedio:</span>
                    <span class="resumen-value">$${data.total_ventas > 0 ? (parseFloat(data.monto_total || 0) / data.total_ventas).toFixed(2) : '0.00'}</span>
                </div>
            </div>
        `;
        
        // Tabla de productos
        if (data.productos && data.productos.length > 0) {
            const montoTotal = parseFloat(data.monto_total || 0);
            
            html += `
                <h3 class="section-title">Productos Más Vendidos en el Período</h3>
                <div class="productos-table-container">
                    <table class="productos-table">
                        <thead>
                            <tr>
                                <th>Ranking</th>
                                <th>Producto</th>
                                <th>Cantidad</th>
                                <th>Ingresos</th>
                                <th>Participación</th>
                            </tr>
                        </thead>
                        <tbody>
            `;
            
            data.productos.forEach((p, index) => {
                const subtotal = parseFloat(p.subtotal || 0);
                const participacion = montoTotal > 0 ? (subtotal / montoTotal * 100) : 0;
                const badgeClass = index < 3 ? 'top' : 'normal';
                
                html += `
                    <tr>
                        <td><span class="ranking-badge ${badgeClass}">${index + 1}</span></td>
                        <td class="producto-nombre">${p.nombre}</td>
                        <td class="producto-cantidad">${p.cantidad || 0} unidades</td>
                        <td class="producto-precio">$${subtotal.toFixed(2)}</td>
                        <td>
                            ${participacion.toFixed(1)}%
                            <div class="progress-bar-container">
                                <div class="progress-bar" style="width: ${participacion}%"></div>
                            </div>
                        </td>
                    </tr>
                `;
            });
            
            html += `
                        </tbody>
                    </table>
                </div>
            `;
        } else {
            html += `
                <div class="empty-reporte" style="min-height: 200px;">
                    📭 No hay ventas registradas en este rango de fechas
                </div>
            `;
        }
        
        display.innerHTML = html;
        
    } catch (error) {
        console.error("Error al cargar reporte por rango:", error);
        display.innerHTML = '<div class="empty-reporte">Error al cargar el reporte. Verifica la conexión con el servidor.</div>';
        alert("Error al cargar el reporte por rango de fechas");
    }
}

// LOGOUT 
function logout() {
    localStorage.removeItem("usuario");
    location.href = "login.html";
}

// INICIALIZAR 
console.log("Iniciando aplicación de reportes...");

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        console.log("DOM listo");
    });
} else {
    console.log("DOM ya está listo");
}