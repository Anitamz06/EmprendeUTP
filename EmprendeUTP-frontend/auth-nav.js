(async function () {
  const email = obtenerSesion();
  const usuario = email ? buscarUsuarioPorEmail(email) : null;

  // Primero se pinta con la copia local (rápido, sin esperar al servidor).
  protegerPaginaSiCorresponde(usuario);
  actualizarZonaSesion(usuario);
  actualizarEnlaceMiCuenta(usuario);

  // Luego se consulta la BD: si cambió el rol (ej. lo aprobaron) o expiró el token, se actualiza
  if (!usuario) return;
  const actualizado = await refrescarUsuarioSesion();
  if (!actualizado) {
    protegerPaginaSiCorresponde(null);
    actualizarZonaSesion(null);
    actualizarEnlaceMiCuenta(null);
    return;
  }
  if (actualizado.rol !== usuario.rol) {
    protegerPaginaSiCorresponde(actualizado);
    actualizarZonaSesion(actualizado);
    actualizarEnlaceMiCuenta(actualizado);
  }

  function protegerPaginaSiCorresponde(usuario) {
    const rolRequerido = document.body.dataset.rolRequerido;
    if (!rolRequerido) return;

    if (!usuario) {
      window.location.replace("login.html");
      return;
    }
    if (rolRequerido !== "cualquiera" && usuario.rol !== rolRequerido) {
      window.location.replace(destinoPorRol(usuario.rol));
    }
  }

  function actualizarZonaSesion(usuario) {
    const zona = document.getElementById("zonaSesion");
    if (!zona) return;

    if (!usuario) {
      zona.innerHTML =
        '<a href="login.html" class="btn btn-light rounded-pill px-4 fw-medium border">Ingresar</a>' +
        '<a href="registro.html" class="btn btn-primary rounded-pill px-4 fw-medium">Unirme</a>';
      return;
    }

    const iniciales = obtenerIniciales(usuario.nombre);
    zona.innerHTML =
      '<a href="' + destinoPorRol(usuario.rol) + '" class="d-inline-flex align-items-center justify-content-center rounded-circle bg-primary-subtle text-primary-emphasis fw-semibold avatar-sesion" title="' + usuario.nombre + '">' + iniciales + '</a>' +
      '<button type="button" id="btnCerrarSesion" class="btn btn-light rounded-pill px-3 fw-medium border">Salir</button>';

    document.getElementById("btnCerrarSesion").addEventListener("click", () => {
      cerrarSesion();
      window.location.href = "index.html";
    });
  }

  function actualizarEnlaceMiCuenta(usuario) {
    const enlace = document.getElementById("navMiCuenta");
    if (!enlace) return;
    enlace.href = usuario ? destinoPorRol(usuario.rol) : "login.html";
  }

  function destinoPorRol(rol) {
    if (rol === "admin") return "dash-admin.html";
    if (rol === "emprendedor") return "dash-emprendedor.html";
    return "dash-usuario.html";
  }

  function obtenerIniciales(nombreCompleto) {
    if (!nombreCompleto) return "U";
    const partes = nombreCompleto.trim().split(/\s+/);
    const primera = partes[0] ? partes[0][0] : "";
    const segunda = partes.length > 1 ? partes[partes.length - 1][0] : "";
    return (primera + segunda).toUpperCase();
  }
})();
