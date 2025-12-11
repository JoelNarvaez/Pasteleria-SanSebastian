const API = "http://localhost:4000/clientes";

let editandoId = null; // ID usado para modo edición

// Listar clientes
async function cargarClientes() {
  const res = await fetch(API);
  const lista = await res.json();

  const tbody = document.getElementById("tabla-clientes");
  tbody.innerHTML = "";

  lista.forEach(c => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${c.id}</td>
      <td>${c.nombre}</td>
      <td>${c.telefono}</td>
      <td>
        <button onclick="editar(${c.id})">Editar</button>
        <button onclick="eliminar(${c.id})">Eliminar</button>
      </td>
    `;

    tbody.appendChild(tr);
  });
}

// Registrar cliente
document.getElementById("form-cliente").addEventListener("submit", async (e) => {
  e.preventDefault(); //Evita recarga

  const data = {
    nombre: document.getElementById("nombre").value,
    telefono: document.getElementById("telefono").value
  };

  const res = await fetch(API, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify(data)
  });

  if (res.ok) {
    alert("Cliente registrado");
    cargarClientes(); // Actualiza listado
    e.target.reset(); // Limpia formulario
  }
});

// Editar cliente
async function editar(id) {
  const res = await fetch(`${API}/${id}`);
  const cli = await res.json();

  document.getElementById("nombre").value = cli.nombre;
  document.getElementById("telefono").value = cli.telefono;

  editandoId = id;

  document.getElementById("btn-guardar").style.display = "none";
  document.getElementById("btn-actualizar").style.display = "inline-block";
}

// Actualiza los datos del cliente
document.getElementById("btn-actualizar").addEventListener("click", async () => {
  const data = {
    nombre: document.getElementById("nombre").value,
    telefono: document.getElementById("telefono").value
  };

  const res = await fetch(`${API}/${editandoId}`, {
    method: "PUT",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify(data)
  });

  if (res.ok) {
    alert("Cliente actualizado");
    cargarClientes();
    document.getElementById("form-cliente").reset();

    document.getElementById("btn-guardar").style.display = "inline-block";
    document.getElementById("btn-actualizar").style.display = "none";
  }
});

// Eliminar cliente
async function eliminar(id) {
  if (!confirm("¿Eliminar este cliente?")) return;

  const res = await fetch(`${API}/${id}`, {
    method: "DELETE"
  });

  if (res.ok) {
    alert("Cliente eliminado");
    cargarClientes();
  }
}

cargarClientes();
