const API_URL = "http://localhost:3000/productos";
const API_HISTORIAL = "http://localhost:3000/historial";

let productosData = [];
let productosFiltrados = [];
let historialData = [];
let usuario = "Admin"; // Se puede obtener del localStorage

// CARGAR DATOS INICIALES
async function cargarTodo() {
    await cargarProductos();
    await cargarHistorial();
    actualizarAlertas();
}

// PRODUCTOS - Carga datos del servidor
async function cargarProductos() {
    try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        
        productosData = await res.json();
        productosFiltrados = productosData;
        
        console.log("Productos cargados:", productosData);
        
        actualizarEstadisticas();
        renderTablaProductos();
    } catch (error) {
        console.error("Error al cargar productos:", error);
        alert("Error al cargar productos del servidor");
    }
}

// Actuakiza torales y estados del dashboard
function actualizarEstadisticas() {
    const total = productosData.length;
    const critico = productosData.filter(p => parseInt(p.stock) < 5 && parseInt(p.stock) > 0).length;
    const agotado = productosData.filter(p => parseInt(p.stock) === 0).length;
    const valor = productosData.reduce((sum, p) => sum + (parseFloat(p.precio) * parseInt(p.stock)), 0);
    
    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-critico').textContent = critico;
    document.getElementById('stat-agotado').textContent = agotado;
    document.getElementById('stat-valor').textContent = `$${valor.toFixed(2)}`;
}

// Dibuja la tabla con los productos filtrados
function renderTablaProductos() {
    const tbody = document.getElementById('tabla-productos');
    tbody.innerHTML = '';
    
    if (!productosFiltrados || productosFiltrados.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="empty-state">No se encontraron productos</td></tr>';
        return;
    }
    
    productosFiltrados.forEach(p => {
        const stock = parseInt(p.stock) || 0;
        let estadoStock = '';
        let badgeStock = '';
        
        // Determinar estado del stock
        if (stock === 0) {
            estadoStock = 'Agotado';
            badgeStock = 'badge-stock-agotado';
        } else if (stock < 5) {
            estadoStock = 'Crítico';
            badgeStock = 'badge-stock-critico';
        } else if (stock < 10) {
            estadoStock = 'Bajo';
            badgeStock = 'badge-stock-bajo';
        } else {
            estadoStock = 'Normal';
            badgeStock = 'badge-stock-normal';
        }
        
        // crear fila
        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td><strong>#${p.id}</strong></td>
            <td><strong>${p.nombre}</strong></td>
            <td><span class="badge badge-tamano">${p.tamano}</span></td>
            <td style="max-width: 250px;">${p.descripcion}</td>
            <td><strong>$${parseFloat(p.precio).toFixed(2)}</strong></td>
            <td><strong>${stock}</strong></td>
            <td><span class="badge ${badgeStock}">${estadoStock}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn-action btn-edit" onclick="editarProducto(${p.id})" title="Editar">Editar</button>
                    <button class="btn-action btn-stock" onclick="abrirModalStock(${p.id})" title="Ajustar stock">Stock</button>
                    <button class="btn-action btn-delete" onclick="eliminarProducto(${p.id})" title="Eliminar">Eliminar</button>
                </div>
            </td>
        `;
        tbody.appendChild(fila);
    });
}

// BÚSQUEDA Y FILTROS
function buscarProductos() {
    const termino = document.getElementById('buscar-producto').value.trim().toLowerCase();
    
    if (!termino) {
        productosFiltrados = productosData;
    } else {
        productosFiltrados = productosData.filter(p => 
            p.nombre.toLowerCase().includes(termino) ||
            p.descripcion.toLowerCase().includes(termino)
        );
    }
    
    aplicarFiltros();
}

// Aplicar filtros seleccionados
function aplicarFiltros() {
    const filtroTamano = document.getElementById('filtro-tamano').value;
    const filtroStock = document.getElementById('filtro-stock').value;
    
    let filtrados = productosFiltrados;
    
    // Filtrar por tamaño
    if (filtroTamano !== 'todos') {
        filtrados = filtrados.filter(p => p.tamano === filtroTamano);
    }
    
    // Filtrar por estado de stock
    if (filtroStock !== 'todos') {
        filtrados = filtrados.filter(p => {
            const stock = parseInt(p.stock);
            if (filtroStock === 'agotado') return stock === 0;
            if (filtroStock === 'critico') return stock < 5 && stock > 0;
            if (filtroStock === 'bajo') return stock >= 5 && stock < 10;
            if (filtroStock === 'normal') return stock >= 10;
            return true;
        });
    }
    
    productosFiltrados = filtrados;
    renderTablaProductos();
}

// Buscar al presionar Enter
document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('buscar-producto');
    if (input) {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') buscarProductos();
        });
    }
});

// MODAL PRODUCTO - Modo creacion
function abrirModalProducto() {
    document.getElementById('modal-titulo').textContent = 'Agregar Producto';
    document.getElementById('btn-guardar').style.display = 'block';
    document.getElementById('btn-actualizar').style.display = 'none';
    document.getElementById('form-producto').reset();
    document.getElementById('form-producto').removeAttribute('data-id');
    document.getElementById('modal-producto').classList.add('show');
}

// Cerrar modal y limpiar formulario
function cerrarModalProducto() {
    document.getElementById('modal-producto').classList.remove('show');
    document.getElementById('form-producto').reset();
}

// Guardar producto nuevo
setTimeout(() => {
    const form = document.getElementById('form-producto');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const producto = {
                nombre: document.getElementById('nombre').value.trim(),
                tamano: document.getElementById('tamano').value,
                descripcion: document.getElementById('descripcion').value.trim(),
                precio: parseFloat(document.getElementById('precio').value),
                stock: parseInt(document.getElementById('stock').value)
            };
            
            try {
                const res = await fetch(API_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(producto)
                });
                
                if (res.ok) {
                    const resultado = await res.json();
                    alert('Producto creado correctamente');
                    
                    // Registrar en historial
                    await registrarHistorial('crear', resultado.id || resultado.insertId, producto.nombre, {
                        detalle: `Stock inicial: ${producto.stock}`
                    });
                    
                    cerrarModalProducto();
                    cargarTodo();
                } else {
                    alert('Error al crear producto');
                }
            } catch (error) {
                console.error('Error:', error);
                alert('Error de conexión');
            }
        });
    }
}, 500);

// EDITAR PRODUCTO
async function editarProducto(id) {
    try {
        const res = await fetch(`${API_URL}/${id}`);
        if (!res.ok) throw new Error('Error al obtener producto');
        
        const p = await res.json();
        
        // Carga valores en el formulario
        document.getElementById('nombre').value = p.nombre;
        document.getElementById('tamano').value = p.tamano;
        document.getElementById('descripcion').value = p.descripcion;
        document.getElementById('precio').value = parseFloat(p.precio);
        document.getElementById('stock').value = parseInt(p.stock);
        
        // Configura modal en modo edición
        document.getElementById('modal-titulo').textContent = `Editar Producto #${id}`;
        document.getElementById('btn-guardar').style.display = 'none';
        document.getElementById('btn-actualizar').style.display = 'block';
        document.getElementById('form-producto').setAttribute('data-id', id);
        
        document.getElementById('modal-producto').classList.add('show');
    } catch (error) {
        console.error('Error:', error);
        alert('Error al cargar el producto');
    }
}

// Envía cambios del producto editado
async function actualizarProducto() {
    const id = document.getElementById('form-producto').getAttribute('data-id');
    
    // Producto antes de modificar
    const productoAnterior = productosData.find(p => p.id == id);
    
     // Datos actualizados
    const producto = {
        nombre: document.getElementById('nombre').value.trim(),
        tamano: document.getElementById('tamano').value,
        descripcion: document.getElementById('descripcion').value.trim(),
        precio: parseFloat(document.getElementById('precio').value),
        stock: parseInt(document.getElementById('stock').value)
    };
    
    try {
        const res = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(producto)
        });
        
        if (res.ok) {
            alert('Producto actualizado correctamente');
            
            // Registra solo los campos que cambiaron
            let cambios = [];
            if (productoAnterior.nombre !== producto.nombre) cambios.push(`Nombre: "${productoAnterior.nombre}" → "${producto.nombre}"`);
            if (productoAnterior.precio != producto.precio) cambios.push(`Precio: $${productoAnterior.precio} → $${producto.precio}`);
            if (productoAnterior.stock != producto.stock) cambios.push(`Stock: ${productoAnterior.stock} → ${producto.stock}`);
            if (productoAnterior.tamano !== producto.tamano) cambios.push(`Tamaño: ${productoAnterior.tamano} → ${producto.tamano}`);
            
            // Registrar en historial
            await registrarHistorial('actualizar', id, producto.nombre, {
                cambios: cambios.join(', ')
            });
            
            cerrarModalProducto();
            cargarTodo();
        } else {
            alert('Error al actualizar producto');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error de conexión');
    }
}

// Elimina un producto por ID
async function eliminarProducto(id) {
    const producto = productosData.find(p => p.id == id);
    
    // Confirmación antes de eliminar
    if (!confirm(`¿Estás seguro de eliminar "${producto.nombre}"?`)) return;
    
    try {
        const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        
        if (res.ok) {
            alert('Producto eliminado correctamente');
            
            // Registrar detalle del stock al eliminar
            await registrarHistorial('eliminar', id, producto.nombre, {
                detalle: `Stock al eliminar: ${producto.stock}`
            });
            
            cargarTodo();
        } else {
            alert('Error al eliminar producto');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error de conexión');
    }
}

// AJUSTE DE STOCK
let productoStockActual = null;

// Abre el modal y muestra datos del producto seleccionado
function abrirModalStock(id) {
    const producto = productosData.find(p => p.id == id);
    productoStockActual = producto;
    
    document.getElementById('stock-producto-nombre').textContent = producto.nombre;
    document.getElementById('stock-actual').textContent = producto.stock;
    document.getElementById('form-stock').reset();
    
    document.getElementById('modal-stock').classList.add('show');
}

// Cierra modal de stock y limpia variable
function cerrarModalStock() {
    document.getElementById('modal-stock').classList.remove('show');
    productoStockActual = null;
}

// Maneja ajustes de stock (sumar, restar o establecer)
setTimeout(() => {
    const formStock = document.getElementById('form-stock');
    if (formStock) {
        formStock.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const tipo = document.getElementById('tipo-ajuste').value;
            const cantidad = parseInt(document.getElementById('cantidad-ajuste').value);
            const motivo = document.getElementById('motivo-ajuste').value.trim();
            
            let nuevoStock = parseInt(productoStockActual.stock);
            let detalle = '';
            
            // Aplica tipo de ajuste seleccionado
            if (tipo === 'agregar') {
                nuevoStock += cantidad;
                detalle = `+${cantidad} unidades (${productoStockActual.stock} → ${nuevoStock})`;
            } else if (tipo === 'reducir') {
                nuevoStock -= cantidad;
                if (nuevoStock < 0) nuevoStock = 0;
                detalle = `-${cantidad} unidades (${productoStockActual.stock} → ${nuevoStock})`;
            } else if (tipo === 'establecer') {
                detalle = `Stock establecido: ${productoStockActual.stock} → ${cantidad}`;
                nuevoStock = cantidad;
            }
            
            // Concatenar motivo opcional
            if (motivo) detalle += ` - ${motivo}`;
            
            try {
                const res = await fetch(`${API_URL}/${productoStockActual.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        ...productoStockActual,
                        stock: nuevoStock
                    })
                });
                
                if (res.ok) {
                    alert('Stock ajustado correctamente');
                    
                    // Registrar en historial
                    await registrarHistorial('ajuste_stock', productoStockActual.id, productoStockActual.nombre, {
                        detalle: detalle
                    });
                    
                    cerrarModalStock();
                    cargarTodo();
                } else {
                    alert('Error al ajustar stock');
                }
            } catch (error) {
                console.error('Error:', error);
                alert('Error de conexión');
            }
        });
    }
}, 500);

// HISTORIAL
async function cargarHistorial() {
    // SIEMPRE cargar desde localStorage primero
    historialData = JSON.parse(localStorage.getItem('historialInventario') || '[]');
    
    console.log("Historial cargado desde localStorage:", historialData.length, "registros");
    renderHistorial();
    
    // Intentar sincronizar con API en segundo plano (opcional)
    try {
        const res = await fetch(API_HISTORIAL);
        if (res.ok) {
            const historialAPI = await res.json();

            // Mezclar historial de API con localStorage (sin duplicados)
            const todosIds = new Set(historialData.map(h => h.id));
            historialAPI.forEach(h => {
                if (!todosIds.has(h.id)) {
                    historialData.push(h);
                }
            });
            // Ordenar por fecha descendente
            historialData.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
            localStorage.setItem('historialInventario', JSON.stringify(historialData.slice(0, 500)));
            renderHistorial();
        }
    } catch (error) {
        console.log('API de historial no disponible, usando solo localStorage');
    }
}

async function registrarHistorial(accion, idProducto, nombreProducto, detalles = {}) {
    // Generar registro del cambio
    const registro = {
        id: Date.now() + Math.random(), // ID único
        fecha: new Date().toISOString(),
        accion: accion,
        id_producto: idProducto,
        nombre_producto: nombreProducto,
        usuario: usuario,
        ...detalles
    };
    
    console.log("Registrando en historial:", registro);
    
    // SIEMPRE guardar en localStorage
    historialData.unshift(registro);
    localStorage.setItem('historialInventario', JSON.stringify(historialData.slice(0, 500)));
    
    // Intentar guardar en API (opcional)
    try {
        await fetch(API_HISTORIAL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(registro)
        });
        console.log("Registro guardado en API");
    } catch (error) {
        console.log('API no disponible, solo guardado en localStorage');
    }
}

function renderHistorial() {
    const tbody = document.getElementById('tabla-historial');
    tbody.innerHTML = '';
    
     // Estado vacío
    if (!historialData || historialData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Sin historial de cambios</td></tr>';
        return;
    }
    
    // Construcción de filas
    historialData.forEach(h => {
        const fecha = new Date(h.fecha);
        const fechaStr = fecha.toLocaleDateString('es-MX');
        const horaStr = fecha.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
        
         // Etiquetas por tipo de acción
        let badgeAccion = 'badge-accion';
        let accionTexto = h.accion;
        
        if (h.accion === 'crear') {
            badgeAccion += ' badge-crear';
            accionTexto = 'Crear';
        } else if (h.accion === 'actualizar') {
            badgeAccion += ' badge-actualizar';
            accionTexto = 'Actualizar';
        } else if (h.accion === 'eliminar') {
            badgeAccion += ' badge-eliminar';
            accionTexto = 'Eliminar';
        } else if (h.accion === 'ajuste_stock') {
            badgeAccion += ' badge-stock';
            accionTexto = 'Ajuste Stock';
        }
        
        const cambios = h.cambios || h.detalle || 'Sin detalles';
        
        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${fechaStr}</td>
            <td>${horaStr}</td>
            <td><span class="${badgeAccion}">${accionTexto}</span></td>
            <td><strong>${h.nombre_producto}</strong> <small>(#${h.id_producto})</small></td>
            <td style="max-width: 300px;">${cambios}</td>
            <td>${h.usuario}</td>
        `;
        tbody.appendChild(fila);
    });
}

function filtrarHistorial() {
    // Obtención de fechas
    const desde = document.getElementById('fecha-desde').value;
    const hasta = document.getElementById('fecha-hasta').value;
    
    if (!desde && !hasta) {
        renderHistorial();
        return;
    }
    // Aplicación de filtros
    let filtrado = historialData;
    
    if (desde) {
        const fechaDesde = new Date(desde);
        filtrado = filtrado.filter(h => new Date(h.fecha) >= fechaDesde);
    }
    
    if (hasta) {
        const fechaHasta = new Date(hasta);
        fechaHasta.setHours(23, 59, 59);
        filtrado = filtrado.filter(h => new Date(h.fecha) <= fechaHasta);
    }
    
    const tbodyTemp = historialData;
    historialData = filtrado;
    renderHistorial();
    historialData = tbodyTemp;
}

function limpiarFiltrosFecha() {
    document.getElementById('fecha-desde').value = '';
    document.getElementById('fecha-hasta').value = '';
    renderHistorial();
}

// ALERTAS
function actualizarAlertas() {
    const criticos = productosData.filter(p => parseInt(p.stock) < 5 && parseInt(p.stock) > 0);
    const bajos = productosData.filter(p => parseInt(p.stock) >= 5 && parseInt(p.stock) < 10);
    const proximos = productosData.filter(p => parseInt(p.stock) >= 10 && parseInt(p.stock) <= 15);
    
    renderAlertas('alertas-critico', criticos, 'critico');
    renderAlertas('alertas-bajo', bajos, 'bajo');
    renderAlertas('alertas-proximo', proximos, 'proximo');
}

function renderAlertas(containerId, productos, tipo) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    
    // Mensajes cuando no hay alertas
    if (!productos || productos.length === 0) {
        const mensajes = {
            'critico': 'Sin alertas críticas',
            'bajo': 'Sin alertas de stock bajo',
            'proximo': 'Todo bien'
        };
        container.innerHTML = `<p class="empty-state">${mensajes[tipo]}</p>`;
        return;
    }
    
    // Render de alertas
    productos.forEach(p => {
        const div = document.createElement('div');
        div.className = `alert-item ${tipo}`;
        div.innerHTML = `
            <div class="alert-item-name">${p.nombre}</div>
            <div class="alert-item-stock">Stock actual: ${p.stock} unidades</div>
        `;
        container.appendChild(div);
    });
}

// TABS
function cambiarTab(tabName) {
    // Quitar active de todos los tabs
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    // Activar el tab seleccionado
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    document.getElementById(`tab-${tabName}`).classList.add('active');
}

// CERRAR MODALES AL HACER CLIC FUERA
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('show');
    }
});

// INICIALIZAR
console.log("Iniciando aplicación de inventario...");

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        console.log("DOM listo, cargando datos...");

        // Carga de usuario
        const usuarioLS = JSON.parse(localStorage.getItem('usuario') || '{}');
        usuario = usuarioLS.nombre || 'Admin';
        cargarTodo();
    });
} else {
    console.log("DOM ya está listo, cargando datos...");

     // Carga de usuario
    const usuarioLS = JSON.parse(localStorage.getItem('usuario') || '{}');
    usuario = usuarioLS.nombre || 'Admin';
    cargarTodo();
}