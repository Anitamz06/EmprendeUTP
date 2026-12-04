document.addEventListener("DOMContentLoaded", () => {

  const usuariosTablaBody = document.getElementById("usuariosTablaBody");
  const usuariosVacio = document.getElementById("usuariosVacio");
  const sesionActual = document.getElementById("sesionActual");
  const mensajeAccion = document.getElementById("mensajeAccion");

  renderTodo();

  document.getElementById("btnRefrescar").addEventListener("click", renderTodo);

  document.getElementById("btnCerrarSesionDebug").addEventListener("click", () => {
    cerrarSesion();
    renderTodo();
    mostrarMensaje("Sesión cerrada.");
  });

  document.getElementById("btnBorrarDemos").addEventListener("click", () => {
    const borrados = borrarEmprendimientosDemo();
    mostrarMensaje(borrados > 0
      ? "Se borraron " + borrados + " emprendimientos de ejemplo con sus productos y reservas."
      : "No había emprendimientos de ejemplo guardados.");
  });

  document.getElementById("btnBorrarTodo").addEventListener("click", () => {
    if (!confirm("Esto borra lo guardado en ESTE NAVEGADOR (sesión, productos, emprendimientos y reservas locales). La base de datos no se toca. ¿Seguro?")) return;
    localStorage.removeItem("emprendeutp_usuarios");
    localStorage.removeItem("emprendeutp_sesion");
    localStorage.removeItem("emprendeutp_productos");
    localStorage.removeItem("emprendeutp_emprendimientos");
    localStorage.removeItem("emprendeutp_solicitudes");
    localStorage.removeItem("emprendeutp_reservas");
    renderTodo();
    mostrarMensaje("Datos del navegador borrados. Los usuarios y solicitudes de la BD siguen ahí.");
  });

  function renderTodo() {
    renderUsuarios();
    renderSesion();
  }

  // Usuarios de la BD (listar y cambiar rol por la API)
  async function renderUsuarios() {
    let usuarios = [];
    try {
      usuarios = await llamarApi("GET", "/usuarios");
    } catch (error) {
      mostrarMensaje("No se pudo conectar con el servidor. ¿Está corriendo Spring Boot?");
    }
    usuariosTablaBody.innerHTML = "";
    usuariosVacio.classList.toggle("d-none", usuarios.length > 0);

    usuarios.forEach((u, indice) => {
      const fila = document.createElement("tr");
      fila.innerHTML = `
        <td class="fw-medium">${escapar(u.nombre)}</td>
        <td class="text-secondary small">${escapar(u.email)}</td>
        <td><span class="badge bg-primary-subtle text-primary-emphasis rounded-pill">${escapar(u.rol)}</span></td>
        <td>
          <div class="d-flex gap-2">
            <select class="form-select form-select-sm" data-indice="${indice}">
              <option value="comprador" ${u.rol === "comprador" ? "selected" : ""}>Comprador</option>
              <option value="emprendedor" ${u.rol === "emprendedor" ? "selected" : ""}>Emprendedor</option>
              <option value="admin" ${u.rol === "admin" ? "selected" : ""}>Admin</option>
            </select>
            <button type="button" class="btn btn-primary btn-sm rounded-pill px-3 btn-guardar-rol" data-indice="${indice}">Guardar</button>
          </div>
        </td>
      `;
      usuariosTablaBody.appendChild(fila);
    });

    usuariosTablaBody.querySelectorAll(".btn-guardar-rol").forEach(btn => {
      btn.addEventListener("click", async () => {
        const indice = parseInt(btn.dataset.indice, 10);
        const select = usuariosTablaBody.querySelector(`select[data-indice="${indice}"]`);
        const usuario = usuarios[indice];
        const cambios = { rol: select.value };
        if (select.value !== "comprador") cambios.estadoSolicitud = "aprobada";
        // PUT con el usuario completo (actualizar copia todos los campos).
        await llamarApi("PUT", "/usuarios/" + usuario.id, { ...usuario, ...cambios });
        mostrarMensaje("Rol de " + usuario.email + " cambiado a " + select.value + " en la BD.");
        renderUsuarios();
      });
    });
  }

  function renderSesion() {
    const email = obtenerSesion();
    if (!email) {
      sesionActual.innerHTML = "No hay ninguna sesión activa.";
      return;
    }
    const usuario = buscarUsuarioPorEmail(email);
    sesionActual.innerHTML = usuario
      ? `Sesión activa: <span class="fw-medium">${escapar(usuario.email)}</span> — rol <span class="fw-medium">${escapar(usuario.rol)}</span>`
      : `Sesión activa con un correo que ya no existe (${escapar(email)}).`;
  }

  function mostrarMensaje(texto) {
    mensajeAccion.textContent = texto;
  }

  function escapar(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
  }
});
