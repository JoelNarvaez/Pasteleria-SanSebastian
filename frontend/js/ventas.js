const API_BASE = "http://localhost:3000";

let productos = [];
let detalles = [];

// REFERENCIAS  A ELEMENTOS HTML
const prodSelect = document.getElementById("producto");
const cantidadInput = document.getElementById("cantidad");
const stockLabel = document.getElementById("stock");
const tablaDetalle = document.getElementById("tablaDetalle");
const subtotalBox = document.getElementById("subtotal");
const totalBox = document.getElementById("total");

// Verificar que todos los elementos existan
if (!prodSelect || !cantidadInput || !stockLabel || !tablaDetalle || !subtotalBox || !totalBox) {
    console.error("Error: No se encontraron todos los elementos del DOM");
    console.log({
        prodSelect: !!prodSelect,
        cantidadInput: !!cantidadInput,
        stockLabel: !!stockLabel,
        tablaDetalle: !!tablaDetalle,
        subtotalBox: !!subtotalBox,
        totalBox: !!totalBox
    });
}

// Mostrar nombre del usuario
const usuario = JSON.parse(localStorage.getItem("usuario"));
if (usuario && usuario.nombre) {
    const vendedorElement = document.getElementById("vendedorNombre");
    if (vendedorElement) {
        vendedorElement.innerText = usuario.nombre;
    }
} else {
    console.warn("No se encontró usuario en localStorage");
}

// CARGAR PRODUCTOS
async function cargarProductos() {
    console.log("Iniciando carga de productos desde:", `${API_BASE}/productos`);
    
    try {
        const res = await fetch(`${API_BASE}/productos`);
        
        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }
        
        productos = await res.json();
        
        console.log("Productos cargados:", productos);

        prodSelect.innerHTML = "";

        // Caso sin productos registrados
        if (!productos || productos.length === 0) {
            prodSelect.innerHTML = '<option value="">No hay productos disponibles</option>';
            stockLabel.innerText = "0";
            console.warn("No se encontraron productos en la base de datos");
            return;
        }

        // Crear opciones usando createElement para mejor compatibilidad
        productos.forEach(p => {
            const option = document.createElement('option');
            option.value = p.id;
            // Convertir precio a número por si viene como string
            const precio = parseFloat(p.precio) || 0;
            option.textContent = `${p.nombre} - $${precio.toFixed(2)}`;
            prodSelect.appendChild(option);
        });

        // Selecciona el primer producto por defecto
        if (productos.length > 0) {
            prodSelect.value = productos[0].id;
            actualizarStock();
        }

        console.log("Select poblado con", productos.length, "productos");

    } catch (error) {
        console.error("Error al cargar productos:", error);
        alert("Error al cargar productos del servidor. Verifica que el servidor esté corriendo en " + API_BASE);
        prodSelect.innerHTML = '<option value="">Error al cargar productos</option>';
        stockLabel.innerText = "0";
    }
}

// Detecta cambio de producto
prodSelect.addEventListener("change", actualizarStock);

// Actualiza el stock mostrado cuando cambia el producto
function actualizarStock() {
    if (!productos || productos.length === 0) {
        stockLabel.innerText = "0";
        return;
    }
    
    const selectedId = parseInt(prodSelect.value);
    const p = productos.find(x => x.id === selectedId);
    
    if (p) {
        // Convertir stock a número por si viene como string
        const stock = parseInt(p.stock) || 0;
        stockLabel.innerText = stock;
        console.log("Stock actualizado:", p.nombre, "->", stock);
    } else {
        stockLabel.innerText = "0";
        console.warn("No se encontró producto con id:", selectedId);
    }
    
    // Resetear cantidad
    cantidadInput.value = 1;
}

// AGREGAR PRODUCTO
function agregarProducto() {
    const id = parseInt(prodSelect.value);
    const cantidad = parseInt(cantidadInput.value);

    console.log("Intentando agregar producto:", {id, cantidad});

    const p = productos.find(x => x.id === id);

     // Validación de producto y cantidad
    if (!p) {
        alert("Selecciona un producto válido");
        return;
    }

    if (isNaN(cantidad) || cantidad <= 0) {
        alert("Cantidad inválida. Debe ser mayor a 0");
        return;
    }

    // Convertir stock a número
    const stockDisponible = parseInt(p.stock) || 0;

    // Verificar stock considerando cantidad ya en carrito
    const cantidadEnCarrito = detalles
        .filter(d => d.id_producto === id)
        .reduce((sum, d) => sum + d.cantidad, 0);

    if (cantidad + cantidadEnCarrito > stockDisponible) {
        alert(`Stock insuficiente. Disponible: ${stockDisponible}, en carrito: ${cantidadEnCarrito}`);
        return;
    }

    // Agregar al carrito y calcultar total por linea
    const precioUnitario = parseFloat(p.precio) || 0;
    const totalLinea = precioUnitario * cantidad;
    
    // Agrega el producto al arreglo de detalles
    detalles.push({
        id_producto: p.id,
        nombre: p.nombre,
        cantidad: cantidad,
        precio_unitario: precioUnitario,
        total: totalLinea
    });

    console.log("Producto agregado al carrito:", detalles[detalles.length - 1]);

    renderTabla();
    recalcularTotales();
    
    // Resetear cantidad
    cantidadInput.value = 1;
    
    // Feedback visual
    cantidadInput.style.borderColor = "#98d8c8";
    setTimeout(() => {
        cantidadInput.style.borderColor = "";
    }, 500);
}

// Permitir agregar con Enter
cantidadInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        agregarProducto();
    }
});

// TABLA DETALLE
function renderTabla() {
    tablaDetalle.innerHTML = "";

    // Mensaje cuando no hay productos
    if (detalles.length === 0) {
        tablaDetalle.innerHTML = '<tr><td colspan="5" class="empty-state">Sin productos en el carrito</td></tr>';
        return;
    }

    // Construcción de filas
    detalles.forEach((d, i) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${d.nombre}</strong></td>
            <td>${d.cantidad}</td>
            <td>$${d.precio_unitario.toFixed(2)}</td>
            <td><strong>$${d.total.toFixed(2)}</strong></td>
            <td>
                <button class="btn-del" onclick="eliminar(${i})" title="Eliminar producto">
                    X
                </button>
            </td>
        `;
        tablaDetalle.appendChild(row);
    });

    console.log("Carrito actualizado:", detalles.length, "productos");
}

// Elimina un producto del carrito
function eliminar(i) {
    const productoEliminado = detalles[i];
    
    if (confirm(`¿Eliminar ${productoEliminado.nombre} del carrito?`)) {
        detalles.splice(i, 1);
        console.log("Producto eliminado del carrito");
        renderTabla();
        recalcularTotales();
    }
}

// TOTALES - Calcular subtotal y total
function recalcularTotales() {
    const subtotal = detalles.reduce((acc, d) => acc + d.total, 0);

    subtotalBox.innerText = `$${subtotal.toFixed(2)}`;
    totalBox.innerText = `$${subtotal.toFixed(2)}`;

    console.log("Totales actualizados: $", subtotal.toFixed(2));
}

// GUARDAR VENTA
async function guardarVenta() {
    if (detalles.length === 0) {
        alert("Agrega productos a la venta antes de registrarla.");
        return;
    }

    const subtotal = detalles.reduce((a, b) => a + b.total, 0);

    const data = {
        id_usuario: usuario.id,
        subtotal,
        total: subtotal,
        notas: "",
        productos: detalles
    };

    console.log("Guardando venta:", data);

    try {
        const res = await fetch(`${API_BASE}/ventas`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        if (res.ok) {
            const resultado = await res.json();
            console.log("Venta guardada:", resultado);
            alert("Venta registrada correctamente");
            
            // Limpiar carrito
            detalles = [];
            renderTabla();
            recalcularTotales();
            
            // Recargar productos para actualizar stock
            await cargarProductos();
            
            // Resetear cantidad
            cantidadInput.value = 1;
        } else {
            const error = await res.json();
            console.error("Error del servidor:", error);
            alert(`Error al registrar venta: ${error.message || "Error desconocido"}`);
        }
    } catch (error) {
        console.error("Error al guardar venta:", error);
        alert("Error de conexión con el servidor");
    }
}

// INICIALIZAR
console.log("Iniciando aplicación de ventas...");

// Ejecutar cuando el DOM esté completamente cargado
if (document.readyState === 'loading') {
    console.log("Esperando a que el DOM esté listo...");
    document.addEventListener('DOMContentLoaded', () => {
        console.log("DOM listo, cargando productos...");
        cargarProductos();
    });
} else {
    // El DOM ya está listo
    console.log("DOM ya está listo, cargando productos...");
    cargarProductos();
}