// URL base del API
const API_URL = "http://localhost:3000/productos";

let productosData = [];
let productosFiltrados = [];
let usuario = "Empleado"; // Se puede obtener del localStorage

// HISTORIAL 
// Registra acciones realizadas sobre los productos
function registrarHistorial(accion, idProducto, nombreProducto, detalles = {}) {
    const registro = {
        id: Date.now() + Math.random(),
        fecha: new Date().toISOString(),
        accion: accion,
        id_producto: idProducto,
        nombre_producto: nombreProducto,
        usuario: usuario,
        ...detalles
    };
    
    console.log("Registrando en historial:", registro);
    
    // Cargar historial actual
    let historial = JSON.parse(localStorage.getItem('historialInventario') || '[]');
    
    // Agregar nuevo registro
    historial.unshift(registro);
    
    // Guardar (máximo 500 registros)
    localStorage.setItem('historialInventario', JSON.stringify(historial.slice(0, 500)));
}

// LISTAR 
// Obtiene productos desde la API
async function cargarProductos() {
    try {
        const res = await fetch(API_URL);
        
        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }
        
        productosData = await res.json();
        productosFiltrados = productosData;
        
        console.log("Productos cargados:", productosData);

        renderTabla();
    } catch (error) {
        console.error("Error al cargar productos:", error);
        alert("Error al cargar productos del servidor");
    }
}

// RENDER TABLA
// Genera la tabla de productos en pantalla
function renderTabla() {
    const tbody = document.getElementById("tabla-productos");
    tbody.innerHTML = "";

    if (!productosFiltrados || productosFiltrados.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Sin productos registrados</td></tr>';
        return;
    }

    productosFiltrados.forEach(p => {
        const fila = document.createElement('tr');
        
        const precio = parseFloat(p.precio) || 0;
        const stock = parseInt(p.stock) || 0;
        
        // Badge según tamaño
        let badgeClass = 'badge-tamano';
        if (p.tamano === 'individual') badgeClass += ' badge-individual';
        else if (p.tamano === 'chico') badgeClass += ' badge-chico';
        else if (p.tamano === 'mediano') badgeClass += ' badge-mediano';
        else if (p.tamano === 'grande') badgeClass += ' badge-grande';
        
        fila.innerHTML = `
            <td><strong>#${p.id}</strong></td>
            <td><strong>${p.nombre}</strong></td>
            <td><span class="${badgeClass}">${p.tamano}</span></td>
            <td><strong>$${precio.toFixed(2)}</strong></td>
            <td>${stock}</td>
            <td>
                <button class="btn-action btn-edit" onclick="editarProducto(${p.id})" title="Editar">Editar</button>
                <button class="btn-action btn-delete" onclick="eliminarProducto(${p.id})" title="Eliminar">Eliminar</button>
            </td>
        `;
        
        tbody.appendChild(fila);
    });

    console.log("Tabla de productos actualizada:", productosFiltrados.length, "productos");
}

// BUSCAR PRODUCTOS
function buscarProductos() {
    const termino = document.getElementById('buscar-producto').value.trim().toLowerCase();
    
    if (!termino) {
        productosFiltrados = productosData;
    } else {
        productosFiltrados = productosData.filter(p => 
            p.nombre.toLowerCase().includes(termino) ||
            p.descripcion.toLowerCase().includes(termino) ||
            p.tamano.toLowerCase().includes(termino)
        );
    }
    
    renderTabla();
}

// LIMPIAR BÚSQUEDA
function limpiarBusqueda() {
    document.getElementById('buscar-producto').value = '';
    productosFiltrados = productosData;
    renderTabla();
}

// Buscar al presionar Enter
document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('buscar-producto');
    if (input) {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                buscarProductos();
            }
        });
    }
});

cargarProductos();


// CREAR / ACTUALIZAR 
const form = document.getElementById("form-producto");

if (form) {
    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const producto = {
            nombre: document.getElementById("nombre").value.trim(),
            tamano: document.getElementById("tamaño").value,
            descripcion: document.getElementById("descripcion").value.trim(),
            precio: parseFloat(document.getElementById("precio").value) || 0,
            stock: parseInt(document.getElementById("stock").value) || 0
        };

        // Validaciones
        if (!producto.nombre) {
            alert("El nombre es obligatorio");
            return;
        }

        if (!producto.tamano) {
            alert("Selecciona un tamaño");
            return;
        }

        if (producto.precio <= 0) {
            alert("El precio debe ser mayor a 0");
            return;
        }

        if (producto.stock < 0) {
            alert("El stock no puede ser negativo");
            return;
        }

        const idEditando = form.getAttribute("data-editando");
        let res;

        try {
            if (idEditando) {
                // UPDATE 
                console.log("Actualizando producto:", idEditando, producto);
                
                res = await fetch(`${API_URL}/${idEditando}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(producto)
                });

                form.removeAttribute("data-editando");
            } else {
                // CREATE 
                console.log("Creando producto:", producto);
                
                res = await fetch(API_URL, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(producto)
                });
            }

            if (res.ok) {
                const resultado = await res.json();
                console.log("Operación exitosa:", resultado);
                
                if (idEditando) {
                    // Detectar cambios al actualizar
                    const productoAnterior = productosData.find(p => p.id == idEditando);
                    let cambios = [];
                    
                    if (productoAnterior) {
                        if (productoAnterior.nombre !== producto.nombre) cambios.push(`Nombre: "${productoAnterior.nombre}" → "${producto.nombre}"`);
                        if (productoAnterior.precio != producto.precio) cambios.push(`Precio: $${productoAnterior.precio} → $${producto.precio}`);
                        if (productoAnterior.stock != producto.stock) cambios.push(`Stock: ${productoAnterior.stock} → ${producto.stock}`);
                        if (productoAnterior.tamano !== producto.tamano) cambios.push(`Tamaño: ${productoAnterior.tamano} → ${producto.tamano}`);
                    }
                    
                    registrarHistorial('actualizar', idEditando, producto.nombre, {
                        cambios: cambios.length > 0 ? cambios.join(', ') : 'Actualización'
                    });
                } else {
                    // Crear nuevo producto
                    const idNuevo = resultado.id || resultado.insertId;
                    registrarHistorial('crear', idNuevo, producto.nombre, {
                        detalle: `Stock inicial: ${producto.stock}, Precio: $${producto.precio}`
                    });
                }
                
                alert(idEditando ? "Producto actualizado correctamente" : "Producto creado correctamente");
                
                cargarProductos();
                cancelarEdicion();
            } else {
                const error = await res.json();
                console.error("Error del servidor:", error);
                alert(`Error en operación: ${error.message || "Error desconocido"}`);
            }
        } catch (error) {
            console.error("Error al guardar producto:", error);
            alert("Error de conexión con el servidor");
        }
    });
}


// ELIMINAR 
async function eliminarProducto(id) {
    const producto = productosData.find(p => p.id == id);
    
    if (!confirm(`¿Estás seguro de eliminar "${producto ? producto.nombre : 'este producto'}"?`)) return;

    try {
        const res = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (res.ok) {
            console.log("Producto eliminado:", id);
            
            // Registrar en historial
            if (producto) {
                registrarHistorial('eliminar', id, producto.nombre, {
                    detalle: `Stock al eliminar: ${producto.stock}, Precio: $${producto.precio}`
                });
            }
            
            alert("Producto eliminado correctamente");
            cargarProductos();
        } else {
            const error = await res.json();
            console.error("Error del servidor:", error);
            alert(`Error al eliminar: ${error.message || "Error desconocido"}`);
        }
    } catch (error) {
        console.error("Error al eliminar producto:", error);
        alert("Error de conexión con el servidor");
    }
}


// EDITAR 
async function editarProducto(id) {
    try {
        const res = await fetch(`${API_URL}/${id}`);
        
        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }
        
        const p = await res.json();
        
        console.log("Editando producto:", p);

        // Rellenar formulario
        document.getElementById("nombre").value = p.nombre || "";
        document.getElementById("tamaño").value = p.tamano || "";
        document.getElementById("descripcion").value = p.descripcion || "";
        document.getElementById("precio").value = parseFloat(p.precio) || 0;
        document.getElementById("stock").value = parseInt(p.stock) || 0;

        // Cambiar título y mostrar botón cancelar
        document.getElementById("titulo-form").innerText = "Editar Producto";
        document.querySelector(".btn-cancel").style.display = "block";

        form.setAttribute("data-editando", id);

        // Scroll al formulario
        document.querySelector('.producto-form').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error("Error al cargar producto para editar:", error);
        alert("Error al cargar el producto");
    }
}


// CANCELAR EDICIÓN 
function cancelarEdicion() {
    form.reset();
    form.removeAttribute("data-editando");
    document.getElementById("titulo-form").innerText = "Agregar Producto";
    document.querySelector(".btn-cancel").style.display = "none";
}


// INICIALIZAR
console.log("Iniciando aplicación de productos...");

// Obtener usuario de localStorage
const usuarioLS = JSON.parse(localStorage.getItem('usuario') || '{}');
usuario = usuarioLS.nombre || 'Empleado';
console.log("Usuario:", usuario);

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        console.log("DOM listo, cargando productos...");
        cargarProductos();
    });
} else {
    console.log("DOM ya está listo, cargando productos...");
    cargarProductos();
}