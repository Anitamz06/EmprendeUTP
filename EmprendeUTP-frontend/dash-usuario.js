document.addEventListener("DOMContentLoaded", () => {

  const emailActivo = obtenerSesion();
  if (!emailActivo) return;

  const usuario = buscarUsuarioPorEmail(emailActivo);
  const saludo = document.getElementById("saludoUsuario");
  if (saludo && usuario) {
    const primerNombre = usuario.nombre.trim().split(/\s+/)[0];
    saludo.textContent = "Hola, " + primerNombre;
  }

  // Color del puntito que acompaña al estado de cada reserva.
  const COLOR_ESTADO = {
    "Confirmada": "text-primary",
    "En el punto de recojo": "text-warning",
    "Entregada": "text-success",
    "Cancelada": "text-danger"
  };

  function renderPerfil() {
    const perfilNombreTexto = document.getElementById("perfilNombreTexto");
    const perfilCorreoTexto = document.getElementById("perfilCorreoTexto");
    if (!usuario || !perfilNombreTexto) return;
    perfilNombreTexto.textContent = usuario.nombre || "—";
    perfilCorreoTexto.textContent = usuario.email || emailActivo;
  }

  // Mis reservas (desde la BD)
  async function renderReservas() {
    const lista = document.getElementById("reservasLista");
    const vacio = document.getElementById("reservasVacio");
    const metricaActivas = document.getElementById("metricaReservasActivas");
    const metricaTotalGastado = document.getElementById("metricaTotalGastado");
    const metricaEntregados = document.getElementById("metricaEntregados");
    if (!lista) return;

    if (!usuario) return;
    let reservas = [];
    try {
      reservas = await obtenerReservasDe(usuario.id);
    } catch (error) {
      console.error("No se pudieron cargar las reservas:", error);
    }
    lista.innerHTML = "";
    vacio.classList.toggle("d-none", reservas.length > 0);

    if (metricaActivas) {
      metricaActivas.textContent = reservas.filter(r => r.estado !== "Cancelada" && r.estado !== "Entregada").length;
    }
    if (metricaTotalGastado) {
      const totalGastado = reservas
        .filter(r => r.estado !== "Cancelada")
        .reduce((suma, r) => suma + r.total, 0);
      metricaTotalGastado.textContent = "S/ " + totalGastado.toFixed(2);
    }
    if (metricaEntregados) {
      metricaEntregados.textContent = reservas.filter(r => r.estado === "Entregada").length;
    }

    if (reservas.length === 0) return;

    // Una tarjeta con una fila por reserva
    const tarjeta = document.createElement("div");
    tarjeta.className = "card border-0 shadow-sm rounded-4 px-3";

    reservas.forEach(r => {
      const cancelada = r.estado === "Cancelada";
      const fila = document.createElement("div");
      fila.className = "reserva-fila d-flex justify-content-between align-items-center gap-3 py-3" + (cancelada ? " text-secondary" : "");
      fila.innerHTML = `
        <div class="min-w-0">
          <p class="mb-0 fw-medium text-truncate ${cancelada ? "text-decoration-line-through" : ""}">${escapar(r.nombreProducto)}${r.cantidad > 1 ? ` <span class="text-secondary fw-normal">×${r.cantidad}</span>` : ""}</p>
          <p class="mb-0 text-secondary small text-truncate">${escapar(r.nombreEmprendimiento)} · ${escapar(r.puntoEntrega)}</p>
        </div>
        <div class="text-end flex-shrink-0">
          <p class="mb-0 fw-semibold">S/ ${r.total.toFixed(2)}</p>
          <p class="mb-0 small text-secondary text-nowrap">
            <i class="bi bi-circle-fill ${COLOR_ESTADO[r.estado] || "text-secondary"}" style="font-size:.45rem;vertical-align:middle;"></i>
            <span class="ms-1">${escapar(r.estado)}</span>
          </p>
        </div>
      `;
      tarjeta.appendChild(fila);
    });

    lista.appendChild(tarjeta);
  }

  // El estado se toma de la última solicitud guardada en la BD.
  async function renderBannerEmprendedor() {
    const banner = document.getElementById("bannerEmprendedor");
    if (!banner || !usuario) return;

    let solicitud = null;
    try {
      solicitud = await obtenerUltimaSolicitudDe(usuario.id);
    } catch (error) {
      console.error("No se pudo consultar la solicitud:", error);
    }
    const estado = solicitud ? solicitud.estado : "ninguna";

    if (estado === "pendiente" && solicitud) {
      banner.innerHTML = `
        <div class="card border-0 shadow-sm rounded-4 p-3 p-lg-4">
          <div class="d-flex align-items-center gap-3">
            <span class="d-inline-flex align-items-center justify-content-center rounded-circle bg-warning-subtle text-warning-emphasis flex-shrink-0" style="width:44px;height:44px;">
              <i class="bi bi-hourglass-split fs-5"></i>
            </span>
            <div class="flex-grow-1">
              <p class="mb-0 fw-semibold">Tu solicitud para "${escapar(solicitud.nombreEmprendimiento)}" está en revisión</p>
              <p class="mb-0 text-secondary small">Un administrador la revisará pronto</p>
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (estado === "rechazada" && solicitud) {
      banner.innerHTML = `
        <div class="card border-0 shadow-sm rounded-4 p-3 p-lg-4">
          <div class="d-flex align-items-center gap-3 flex-wrap">
            <span class="d-inline-flex align-items-center justify-content-center rounded-circle bg-danger-subtle text-danger-emphasis flex-shrink-0" style="width:44px;height:44px;">
              <i class="bi bi-x-circle fs-5"></i>
            </span>
            <div class="flex-grow-1">
              <p class="mb-0 fw-semibold">Tu solicitud fue rechazada</p>
              <p class="mb-0 text-secondary small">Motivo: ${escapar(solicitud.motivo || "No se indicó un motivo")}</p>
            </div>
            <a href="solicitud-emprendedor.html" class="btn btn-outline-primary btn-sm rounded-pill px-3">Reintentar</a>
          </div>
        </div>
      `;
      return;
    }

    banner.innerHTML = `
      <div class="card border-0 shadow-sm rounded-4 p-3 p-lg-4">
        <div class="d-flex align-items-center gap-3 flex-wrap">
          <span class="d-inline-flex align-items-center justify-content-center rounded-circle bg-primary-subtle text-primary-emphasis flex-shrink-0" style="width:44px;height:44px;">
            <i class="bi bi-rocket-takeoff fs-5"></i>
          </span>
          <div class="flex-grow-1">
            <p class="mb-0 fw-semibold">¿Vendes algo dulce, salado o una bebida?</p>
            <p class="mb-0 text-secondary small">Solicita tu cuenta de Emprendedor y súbelo al catálogo</p>
          </div>
          <a href="solicitud-emprendedor.html" class="btn btn-primary btn-sm rounded-pill px-3">Solicitar</a>
        </div>
      </div>
    `;
  }

  function escapar(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
  }

  // Al final: usan COLOR_ESTADO, declarado arriba
  renderBannerEmprendedor();
  renderReservas();
  renderPerfil();
});
