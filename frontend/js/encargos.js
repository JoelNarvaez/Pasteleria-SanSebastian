const API_URL = "http://localhost:3000/encargos";
const API_PRODUCTOS = "http://localhost:3000/productos";
const API_CLIENTES = "http://localhost:3000/clientes";

// Arrays para almacenar datos en memoria
let productos = [];
let clientes = [];
let detalles = [];
let encargosData = [];
let estadoFiltro = 'todos';

// CARGAR CLIENTES 
async function cargarClientes() {
    try {
        const res = await fetch(API_CLIENTES);
        
        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }
        
        // Guardar clientes
        clientes = await res.json();
        
        console.log("Clientes cargados:", clientes);

        const select = document.getElementById("cliente");
        if (!select) return;
        
        select.innerHTML = "";

        // Mostrar mensajes si no hay clientes
        if (!clientes || clientes.length === 0) {
            select.innerHTML = '<option value="">No hay clientes disponibles</option>';
            return;
        }

        // Llenar select con clientes
        clientes.forEach(c => {
            const op = document.createElement("option");
            op.value = c.id;
            op.textContent = `${c.nombre} (${c.telefono})`;
            select.appendChild(op);
        });

        console.log("Select de clientes poblado con", clientes.length, "clientes");
    } catch (error) {
        console.error("Error al cargar clientes:", error);
        alert("Error al cargar clientes del servidor");
    }
}

// CARGAR PRODUCTOS EN SELECT 
async function cargarProductos() {
    try {
        const res = await fetch(API_PRODUCTOS);
        
        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }
        
        // Guardar productos
        productos = await res.json();
        
        console.log("Productos cargados:", productos);

        const select = document.getElementById("producto");
        const stock = document.getElementById("stock-disponible");
        
        if (!select || !stock) return;

        select.innerHTML = "";

        // Validacion si no hay productos
        if (!productos || productos.length === 0) {
            select.innerHTML = '<option value="">No hay productos disponibles</option>';
            stock.innerText = "0";
            return;
        }

        // Llenar select con productos
        productos.forEach(p => {
            const op = document.createElement("option");
            op.value = p.id;
            const precio = parseFloat(p.precio) || 0;
            op.textContent = `${p.nombre} ($${precio.toFixed(2)})`;
            select.appendChild(op);
        });

        // Mostrar stock del primer producto
        if (productos.length > 0) {
            const stockPrimero = parseInt(productos[0].stock) || 0;
            stock.innerText = stockPrimero;
        }

        console.log("Select de productos poblado con", productos.length, "productos");
    } catch (error) {
        console.error("Error al cargar productos:", error);
        alert("Error al cargar productos del servidor");
    }
}

// Mostrar stock al cambiar producto
document.addEventListener("change", (e) => {
    if (e.target.id === "producto") {
        const p = productos.find(x => x.id == e.target.value);
        if (p) {
            const stock = parseInt(p.stock) || 0;
            document.getElementById("stock-disponible").innerText = stock;
        } else {
            document.getElementById("stock-disponible").innerText = "0";
        }
    }
});

// AGREGAR PRODUCTO A DETALLES 
function agregarProducto() {
    const id = parseInt(document.getElementById("producto").value);
    const cantidad = parseInt(document.getElementById("cantidad").value);

    console.log("Intentando agregar producto:", {id, cantidad});

    const p = productos.find(pr => pr.id === id);

    // Validaciones basicas
    if (!p) {
        alert("Selecciona un producto válido");
        return;
    }

    if (isNaN(cantidad) || cantidad <= 0) {
        alert("Cantidad inválida. Debe ser mayor a 0");
        return;
    }

    const stockDisponible = parseInt(p.stock) || 0;
    
    if (cantidad > stockDisponible) {
        alert(`Stock insuficiente. Disponible: ${stockDisponible}`);
        return;
    }

    const precioUnitario = parseFloat(p.precio) || 0;
    const total = cantidad * precioUnitario;

    // Añadir detalle
    detalles.push({
        id_producto: p.id,
        nombre: p.nombre,
        cantidad: cantidad,
        precio_unitario: precioUnitario,
        total: total
    });

    console.log("Producto agregado a detalles:", detalles[detalles.length - 1]);

    renderDetalles();
    recalcularTotales();
    
    // Resetear cantidad
    document.getElementById("cantidad").value = 1;
}

// RENDER DETALLES 
function renderDetalles() {
    const tbody = document.getElementById("tabla-detalle");
    if (!tbody) return;
    
    tbody.innerHTML = "";

    // Estado vacio
    if (detalles.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">Sin productos</td></tr>';
        return;
    }

    //Crear filas
    detalles.forEach((d, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${d.nombre}</strong></td>
            <td>${d.cantidad}</td>
            <td>$${d.precio_unitario.toFixed(2)}</td>
            <td><strong>$${d.total.toFixed(2)}</strong></td>
            <td>
                <button class="btn-action btn-delete" onclick="quitar(${index})" title="Eliminar">
                    X
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });

    console.log("Detalles actualizados:", detalles.length, "productos");
}

// QUITAR PRODUCTO DE DETALLES
function quitar(i) {
    const productoEliminado = detalles[i];
    
    if (confirm(`¿Eliminar ${productoEliminado.nombre}?`)) {
        detalles.splice(i, 1);
        console.log("Producto eliminado de detalles");
        renderDetalles();
        recalcularTotales();
    }
}

// CALCULAR TOTALES
function recalcularTotales() {
    const anticipoInput = document.getElementById("anticipo");
    if (!anticipoInput) return;
    
    let subtotal = 0;
    detalles.forEach(d => subtotal += d.total);

    const anticipo = parseFloat(anticipoInput.value) || 0;
    let total = subtotal - anticipo;

    if (total < 0) total = 0;

    document.getElementById("subtotal").innerText = subtotal.toFixed(2);
    document.getElementById("total").innerText = total.toFixed(2);

    console.log("Totales actualizados: Subtotal:", subtotal, "Anticipo:", anticipo, "Total:", total);
}

// Event listener para anticipo
setTimeout(() => {
    const anticipoInput = document.getElementById("anticipo");
    if (anticipoInput) {
        anticipoInput.addEventListener("input", recalcularTotales);
    }
}, 500);

// GUARDAR ENCARGO 
setTimeout(() => {
    const formEncargo = document.getElementById("form-encargo");
    
    if (formEncargo) {
        formEncargo.addEventListener("submit", async (e) => {
            e.preventDefault();

            // Validacion para no guardar datos sin productos
            if (detalles.length === 0) {
                alert("Agrega al menos un producto al encargo");
                return;
            }

            // Datos principales del encargo
            const data = {
                id_cliente: document.getElementById("cliente").value,
                fecha_entrega: document.getElementById("fecha_entrega").value,
                notas: document.getElementById("notas").value,
                estado: "pendiente",
                subtotal: parseFloat(document.getElementById("subtotal").innerText),
                anticipo: parseFloat(document.getElementById("anticipo").value) || 0,
                total: parseFloat(document.getElementById("total").innerText),
                productos: detalles
            };

            console.log("Guardando encargo:", data);

            try {
                // Peticion al servidor para crear un encargo nuevo
                const res = await fetch(API_URL, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(data)
                });

                if (res.ok) {
                    const resultado = await res.json();
                    console.log("Encargo guardado:", resultado);
                    alert("Encargo creado correctamente");
                    
                    //Limpieza de formulario y recarga
                    cerrarModalEncargo();
                    cargarEncargos();
                } else {
                    const error = await res.json();
                    console.error("Error del servidor:", error);
                    alert(`Error creando encargo: ${error.message || "Error desconocido"}`);
                }
            } catch (error) {
                console.error("Error al guardar encargo:", error);
                alert("Error de conexión con el servidor");
            }
        });
    }
}, 500);

// MODAL CLIENTE - Agregar cliente
function abrirModalCliente() {
    document.getElementById('modal-cliente').classList.add('show');
}

// Oculta modal y limpia el formulario
function cerrarModalCliente() {
    document.getElementById('modal-cliente').classList.remove('show');
    document.getElementById('form-cliente').reset();
}

// Cerrar modal al hacer clic fuera
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('show');
    }
});

// Formulario de agregar cliente
setTimeout(() => {
    const formCliente = document.getElementById('form-cliente');
    if (formCliente) {
        formCliente.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            // Datos del nuevo cliente
            const nuevoCliente = {
                nombre: document.getElementById('nuevo-nombre').value.trim(),
                telefono: document.getElementById('nuevo-telefono').value.trim()
            };
            
            // Validacion minima
            if (!nuevoCliente.nombre || !nuevoCliente.telefono) {
                alert("El nombre y teléfono son obligatorios");
                return;
            }
            
            try {
                // Guardar cliente en el servidor
                const res = await fetch(API_CLIENTES, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(nuevoCliente)
                });
                
                if (res.ok) {
                    const clienteCreado = await res.json();
                    console.log("Cliente creado:", clienteCreado);
                    
                    alert(`Cliente ${nuevoCliente.nombre} agregado correctamente`);
                    
                    // Recargar lista de clientes y asignar el nuevo ID
                    await cargarClientes();
                    document.getElementById('cliente').value = clienteCreado.id || clienteCreado.insertId;
                    
                    cerrarModalCliente();
                } else {
                    const error = await res.json();
                    alert(`Error al agregar cliente: ${error.message || "Error desconocido"}`);
                }
            } catch (error) {
                console.error("Error al agregar cliente:", error);
                alert("Error de conexión con el servidor");
            }
        });
    }
}, 500);

// MODAL ENCARGO - Crear encargo nuevo
function abrirModalNuevoEncargo() {
    document.getElementById('modal-encargo-titulo').textContent = 'Nuevo Encargo';
    document.getElementById('btn-guardar').style.display = 'block';
    document.getElementById('btn-actualizar').style.display = 'none';
    
    detalles = []; // Limpia productos
    renderDetalles();
    recalcularTotales();
    
    const form = document.getElementById('form-encargo');
    if (form) {
        form.reset();
        form.removeAttribute('data-id');
    }
    
    document.getElementById('modal-encargo').classList.add('show');
}

// Cierra y limpia el modal
function cerrarModalEncargo() {
    document.getElementById('modal-encargo').classList.remove('show');
    detalles = [];
    renderDetalles();
    recalcularTotales();
    
    const form = document.getElementById('form-encargo');
    if (form) {
        form.reset();
    }
}

// LISTAR ENCARGOS EN CARDS
async function cargarEncargos() {
    try {
        const res = await fetch(API_URL);
        
        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }
        
        encargosData = await res.json();
        
        console.log("Encargos cargados:", encargosData);

        actualizarEstadisticas();
        renderEncargosCards();
    } catch (error) {
        console.error("Error al cargar encargos:", error);
        alert("Error al cargar encargos del servidor");
    }
}

// Calculos totales, entregados y pendientes
function actualizarEstadisticas() {
    const total = encargosData.length;
    const pendientes = encargosData.filter(e => e.estado === 'pendiente').length;
    const completados = encargosData.filter(e => e.estado === 'entregado').length;
    
    // Ingresos = Anticipos de todos los encargos + Total de los entregados (menos su anticipo para no duplicar)
    let ingresos = 0;
    
    encargosData.forEach(e => {
        const anticipo = parseFloat(e.anticipo || 0);
        const total = parseFloat(e.total || 0);
        
        if (e.estado === 'entregado') {
            // Si está entregado, suma el subtotal completo (anticipo ya está incluido en el subtotal)
            ingresos += parseFloat(e.subtotal || 0);
        } else {
            // Si está pendiente, solo suma el anticipo recibido
            ingresos += anticipo;
        }
    });
    
    console.log("Estadísticas actualizadas:", {
        total,
        pendientes,
        completados,
        ingresos,
        desglose: {
            entregados: encargosData.filter(e => e.estado === 'entregado').map(e => ({
                id: e.id,
                subtotal: e.subtotal,
                anticipo: e.anticipo,
                total: e.total
            })),
            pendientes: encargosData.filter(e => e.estado === 'pendiente').map(e => ({
                id: e.id,
                anticipo: e.anticipo
            }))
        }
    });
    
    document.getElementById('total-encargos').textContent = total;
    document.getElementById('total-pendientes').textContent = pendientes;
    document.getElementById('total-completados').textContent = completados;
    document.getElementById('ingresos-totales').textContent = `$${ingresos.toFixed(2)}`;
}

// RENDER DE CARDS DE ENCARGOS
function renderEncargosCards() {
    const grid = document.getElementById('encargos-grid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    // Filtro por estado actual
    let encargosFiltrados = encargosData;
    if (estadoFiltro !== 'todos') {
        encargosFiltrados = encargosData.filter(e => e.estado === estadoFiltro);
    }
    
    // Estado vacio
    if (!encargosFiltrados || encargosFiltrados.length === 0) {
        grid.innerHTML = `
            <div class="empty-state-card">
                <p>No hay encargos ${estadoFiltro !== 'todos' ? `con estado "${estadoFiltro}"` : 'registrados'}</p>
                <p style="font-size: 14px; color: var(--text-gray);">Presiona el botón + para crear uno</p>
            </div>
        `;
        return;
    }

    // Render de cada card
    encargosFiltrados.forEach(e => {
        const cliente = clientes.find(c => c.id == e.id_cliente);
        const nombreCliente = cliente ? cliente.nombre : `Cliente #${e.id_cliente}`;
        const fechaEntrega = e.fecha_entrega ? new Date(e.fecha_entrega).toLocaleDateString('es-MX', { 
            day: 'numeric', 
            month: 'short', 
            year: 'numeric' 
        }) : 'No especificada';
        
        const totalPendiente = parseFloat(e.total || 0);
        const pagoCompleto = totalPendiente === 0;
        
        const card = document.createElement('div');
        card.className = `encargo-card ${e.estado}`;
        card.innerHTML = `
            <div class="encargo-card-header">
                <div class="encargo-id">Encargo #${e.id}</div>
                <span class="badge-${e.estado}">${e.estado}</span>
            </div>
            
            <div class="encargo-info">
                <div class="encargo-info-row">
                    <span class="encargo-label">Cliente:</span>
                    <span class="encargo-value">${nombreCliente}</span>
                </div>
                <div class="encargo-info-row">
                    <span class="encargo-label">Entrega:</span>
                    <span class="encargo-value">${fechaEntrega}</span>
                </div>
                <div class="encargo-info-row">
                    <span class="encargo-label">Subtotal:</span>
                    <span class="encargo-value">$${parseFloat(e.subtotal).toFixed(2)}</span>
                </div>
                <div class="encargo-info-row">
                    <span class="encargo-label">Anticipo:</span>
                    <span class="encargo-value" style="color: var(--color-success);">$${parseFloat(e.anticipo || 0).toFixed(2)}</span>
                </div>
                <div class="encargo-info-row">
                    <span class="encargo-label">Pendiente:</span>
                    <span class="encargo-total" style="color: ${pagoCompleto ? 'var(--color-success)' : 'var(--color-warning)'};">
                        $${totalPendiente.toFixed(2)} ${pagoCompleto ? '✓' : ''}
                    </span>
                </div>
            </div>
            
            <div class="encargo-actions">
                <button class="btn-ver" onclick="verEncargo(${e.id})" title="Ver detalles">Ver</button>
                ${e.estado === 'pendiente' ? `
                    <button class="btn-editar" onclick="editarEncargo(${e.id})" title="Editar">Editar</button>
                    <button class="btn-completar" onclick="marcarCompletado(${e.id})" title="Marcar completado" ${!pagoCompleto ? 'style="opacity: 0.5;"' : ''}>
                        ${pagoCompleto ? 'Completar' : 'Falta pago'}
                    </button>
                ` : `
                    <button class="btn-editar" onclick="editarEncargo(${e.id})" title="Editar">Editar</button>
                `}
                <button class="btn-eliminar" onclick="eliminarEncargo(${e.id})" title="Eliminar">Eliminar</button>
            </div>
        `;
        
        grid.appendChild(card);
    });
    
    console.log("Cards de encargos renderizados:", encargosFiltrados.length);
}

// FILTRAR ENCARGOS 
function filtrarEncargos(estado) {
    estadoFiltro = estado;
    
    document.querySelectorAll('.filtro-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-estado="${estado}"]`).classList.add('active');
    
    renderEncargosCards();
}

// MARCAR COMO COMPLETADO 
async function marcarCompletado(id) {
    try {
        // Primero obtener TODOS los datos del encargo
        const resGet = await fetch(`${API_URL}/${id}`);
        
        if (!resGet.ok) {
            alert('Error al obtener datos del encargo');
            return;
        }
        
        const datos = await resGet.json();
        const enc = datos.encargo;
        const det = datos.detalles;
        
        console.log("Datos del encargo antes de completar:", enc);
        
        // VERIFICAR QUE EL TOTAL A PAGAR SEA 0
        const totalPendiente = parseFloat(enc.total || 0);
        
        if (totalPendiente > 0) {
            alert(`No se puede marcar como entregado.\n\nAún faltan $${totalPendiente.toFixed(2)} por pagar.\n\nSubtotal: $${parseFloat(enc.subtotal).toFixed(2)}\nAnticipo: $${parseFloat(enc.anticipo).toFixed(2)}\nPendiente: $${totalPendiente.toFixed(2)}\n\nEl cliente debe completar el pago antes de entregar.`);
            return;
        }
        
        if (!confirm('¿Marcar este encargo como completado y entregado?\n\nEl pago está completo. ✓')) return;
        
        // Preparar los productos en el formato correcto
        const productos = det.map(d => ({
            id_producto: d.id_producto,
            cantidad: d.cantidad,
            precio_unitario: parseFloat(d.precio_unitario)
        }));
        
        // Ahora sí actualizar con TODOS los datos
        const data = {
            id_cliente: enc.id_cliente,
            fecha_entrega: enc.fecha_entrega,
            notas: enc.notas || '',
            estado: 'entregado',
            subtotal: parseFloat(enc.subtotal),
            anticipo: parseFloat(enc.anticipo),
            total: parseFloat(enc.total),
            productos: productos
        };
        
        console.log("Enviando actualización:", data);
        
        const res = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (res.ok) {
            const resultado = await res.json();
            console.log("Encargo actualizado:", resultado);
            alert('✓ Encargo marcado como entregado exitosamente');
            
            // Recargar TODOS los datos
            await cargarEncargos();
        } else {
            const error = await res.json();
            console.error("Error del servidor:", error);
            alert(`Error al completar el encargo: ${error.message || 'Error desconocido'}`);
        }
    } catch (error) {
        console.error('Error al completar encargo:', error);
        alert('Error de conexión con el servidor');
    }
}

// VER ENCARGO - Cierra modal de detalles
function cerrarModalVerEncargo() {
    document.getElementById('modal-ver-encargo').classList.remove('show');
}

// Obtiene y muestra los datos del encargo
async function verEncargo(id) {
    try {
        const res = await fetch(`${API_URL}/${id}`);
        
        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }
        
        const datos = await res.json();
        const enc = datos.encargo;
        const det = datos.detalles;
        
        // Busca el nombre del cliente
        const cliente = clientes.find(c => c.id == enc.id_cliente);
        const nombreCliente = cliente ? cliente.nombre : `Cliente #${enc.id_cliente}`;
        
        //Formatea la fecha de entrega
        const fechaEntrega = enc.fecha_entrega ? new Date(enc.fecha_entrega).toLocaleDateString('es-MX', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        }) : 'No especificada';
        
        // Encabezado del modal
        let html = `
            <div class="encargo-detalle-header">
                <h2 style="margin: 0 0 15px 0; color: var(--color-primary);">Encargo #${enc.id}</h2>
                <div style="display: flex; gap: 10px; align-items: center;">
                    <span class="badge-${enc.estado}">${enc.estado}</span>
                    <span style="color: var(--text-gray); font-size: 14px;">Creado: ${new Date(enc.fecha_encargo || Date.now()).toLocaleDateString('es-MX')}</span>
                </div>
            </div>
            
            <div class="encargo-info-grid">
                <div class="encargo-info-item">
                    <span class="encargo-info-label">Cliente</span>
                    <span class="encargo-info-value">${nombreCliente}</span>
                </div>
                <div class="encargo-info-item">
                    <span class="encargo-info-label">Fecha de Entrega</span>
                    <span class="encargo-info-value">${fechaEntrega}</span>
                </div>
                <div class="encargo-info-item">
                    <span class="encargo-info-label">Subtotal</span>
                    <span class="encargo-info-value" style="color: var(--text-dark);">$${parseFloat(enc.subtotal).toFixed(2)}</span>
                </div>
                <div class="encargo-info-item">
                    <span class="encargo-info-label">Anticipo</span>
                    <span class="encargo-info-value" style="color: var(--color-warning);">$${parseFloat(enc.anticipo).toFixed(2)}</span>
                </div>
                <div class="encargo-info-item">
                    <span class="encargo-info-label">Total a Pagar</span>
                    <span class="encargo-info-value" style="color: var(--color-primary); font-size: 20px;">$${parseFloat(enc.total).toFixed(2)}</span>
                </div>
                <div class="encargo-info-item">
                    <span class="encargo-info-label">Productos</span>
                    <span class="encargo-info-value">${det.length} items</span>
                </div>
            </div>
        `;
        
        //Muestra notas si existen
        if (enc.notas && enc.notas.trim()) {
            html += `
                <div style="background: #fff8e1; padding: 15px; border-radius: 10px; margin-bottom: 20px; border-left: 4px solid var(--color-warning);">
                    <strong style="display: block; margin-bottom: 8px; color: #856404;">Notas Especiales:</strong>
                    <p style="margin: 0; color: #856404;">${enc.notas}</p>
                </div>
            `;
        }
        
        // Lista de productos de encargo
        html += `
            <div class="encargo-productos-lista">
                <h4 style="margin-bottom: 15px; color: var(--text-dark);">Productos del Encargo</h4>
        `;
        
        det.forEach((d, index) => {
            html += `
                <div class="producto-item">
                    <div>
                        <div class="producto-nombre-cantidad">${index + 1}. ${d.nombre}</div>
                        <div style="font-size: 13px; color: var(--text-gray); margin-top: 4px;">
                            ${d.cantidad} unidades × $${parseFloat(d.precio_unitario).toFixed(2)}
                        </div>
                    </div>
                    <div class="producto-precio-item">$${(d.cantidad * parseFloat(d.precio_unitario)).toFixed(2)}</div>
                </div>
            `;
        });
        
        html += `</div>`;
        
        // Inserta contenido y muestra el modal
        document.getElementById('modal-ver-contenido').innerHTML = html;
        document.getElementById('modal-ver-encargo').classList.add('show');
        
    } catch (error) {
        console.error("Error al ver encargo:", error);
        alert("Error al cargar los detalles del encargo");
    }
}

//  ELIMINAR ENCARGO 
async function eliminarEncargo(id) {
    if (!confirm("¿Estás seguro de eliminar este encargo?")) return;

    try {
        const res = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (res.ok) {
            console.log("Encargo eliminado:", id);
            alert("Encargo eliminado correctamente");
            cargarEncargos(); // actualiza la tabla
        } else {
            const error = await res.json();
            alert(`Error al eliminar: ${error.message || "Error desconocido"}`);
        }
    } catch (error) {
        console.error("Error al eliminar encargo:", error);
        alert("Error de conexión con el servidor");
    }
}

// EDITAR ENCARGO
async function editarEncargo(id) {
    try {
        const res = await fetch(`${API_URL}/${id}`);
        
        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }
        
        const datos = await res.json();

        const enc = datos.encargo;
        const det = datos.detalles;

        console.log("Editando encargo:", enc);

        // Llenar formulario
        document.getElementById("cliente").value = enc.id_cliente;
        document.getElementById("fecha_entrega").value = enc.fecha_entrega ? enc.fecha_entrega.split("T")[0] : "";
        document.getElementById("notas").value = enc.notas || "";
        document.getElementById("anticipo").value = enc.anticipo || 0;

        // Prepara los productos del encargo
        detalles = det.map(d => ({
            id_producto: d.id_producto,
            nombre: d.nombre,
            cantidad: d.cantidad,
            precio_unitario: parseFloat(d.precio_unitario) || 0,
            total: d.cantidad * (parseFloat(d.precio_unitario) || 0)
        }));

        renderDetalles();
        recalcularTotales();

         // Configura el modal en edicion
        document.getElementById('modal-encargo-titulo').textContent = `Editar Encargo #${id}`;
        document.getElementById("btn-guardar").style.display = "none";
        document.getElementById("btn-actualizar").style.display = "block";
        document.getElementById("form-encargo").dataset.id = id;

        document.getElementById('modal-encargo').classList.add('show');
    } catch (error) {
        console.error("Error al cargar encargo para editar:", error);
        alert("Error al cargar el encargo");
    }
}

// Envia actualizacion del codigo
async function actualizarEncargo() {
    const id = document.getElementById("form-encargo").dataset.id;

    if (detalles.length === 0) {
        alert("Agrega al menos un producto al encargo");
        return;
    }

    // datos a enviar al backend
    const data = {
        id_cliente: document.getElementById("cliente").value,
        fecha_entrega: document.getElementById("fecha_entrega").value,
        notas: document.getElementById("notas").value,
        estado: "pendiente",
        subtotal: parseFloat(document.getElementById("subtotal").innerText),
        anticipo: parseFloat(document.getElementById("anticipo").value) || 0,
        total: parseFloat(document.getElementById("total").innerText),
        productos: detalles.map(d => ({
            id_producto: d.id_producto,
            cantidad: d.cantidad,
            precio_unitario: d.precio_unitario
        }))
    };

    console.log("JSON enviado:", JSON.stringify(data, null, 2));

    try {
        const res = await fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        if (res.ok) {
            alert("Encargo actualizado correctamente");
            cerrarModalEncargo();
            cargarEncargos();
        } else {
            const error = await res.json();
            console.error("Error del servidor:", error);
            alert("Error actualizando encargo");
        }
    } catch (e) {
        console.error("Error al actualizar:", e);
        alert("Error de conexión");
    }
}

// INICIALIZAR MODULO
console.log("Iniciando aplicación de encargos...");

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        console.log("DOM listo, cargando datos...");
        cargarClientes();
        cargarProductos();
        cargarEncargos();
    });
} else {
    console.log("DOM ya está listo, cargando datos...");
    cargarClientes();
    cargarProductos();
    cargarEncargos();
}