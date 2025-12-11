// Endpoint de inicio de sesión
const API = "http://localhost:3000/usuarios/login";

// Manejo del envío del formulario
document.getElementById("form-login").addEventListener("submit", async (e) => {
  e.preventDefault();

  // Obtención de datos del formulario
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  const errorBox = document.getElementById("error");

  // Limpieza de mensajes previos
  errorBox.innerText = "";

  // Validación básica
  if (!username || !password) {
    errorBox.innerText = "Por favor llena todos los campos.";
    return;
  }

  try {
    // Envío de credenciales al servidor
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });

    const respuesta = await res.json();

    // Manejo de errores de autenticación
    if (!res.ok) {
      errorBox.innerText = respuesta.error || "Usuario o contraseña incorrectos";
      return;
    }

    // Guardar usuario en localStorage
    localStorage.setItem("usuario", JSON.stringify(respuesta.usuario));

    // Redirigir al dashboard (misma carpeta)
    window.location.href = "./dashboard.html";

  } catch (error) {
    // Error en la conexión con el servidor
    errorBox.innerText = "Error de conexión con el servidor.";
  }
});
