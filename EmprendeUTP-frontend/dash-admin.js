document.addEventListener("DOMContentLoaded", () => {

  const ESTILO_CATEGORIA = {
    Salados: "bg-primary-subtle text-primary-emphasis",
    Dulces: "bg-warning-subtle text-warning-emphasis",
    Bebidas: "bg-secondary-subtle text-secondary-emphasis"
  };

  const solicitudesTablaBody = document.getElementById("solicitudesTablaBody");
  const solicitudesVacio = document.getElementById("solicitudesVacio");
  const badgePendientes = document.getElementById("badgePendientes");

  const actividadReciente = document.getElementById("actividadReciente");
  const actividadVacia = document.getElementById("actividadVacia");

  const metricaEmprendimientos = document.getElementById("metricaEmprendimientos");
  const metricaPendientes = document.getElementById("metricaPendientes");
  const metricaProductos = document.getElementById("metricaProductos");
  const metricaUsuarios = document.getElementById("metricaUsuarios");

  const modalRechazoEl = document.getElementById("modalRechazo");
  const modalRechazo = new bootstrap.Modal(modalRechazoEl);
  const formRechazo = document.getElementById("formRechazo");
  const nombreSolicitudRechazo = document.getElementById("nombreSolicitudRechazo");
  const motivoRechazo = document.getElementById("motivoRechazo");
  let idSolicitudEnRechazo = null;

  const modalRevisarEl = document.getElementById("modalRevisarSolicitud");
  const modalRevisar = new bootstrap.Modal(modalRevisarEl);
  let idSolicitudEnRevision = null;

  const productosAdminTablaBody = document.getElementById("productosAdminTablaBody");
  const productosAdminVacio = document.getElementById("productosAdminVacio");
  const filtroProductosAdmin = document.getElementById("filtroProductosAdmin");
  const botonesFiltroProductos = filtroProductosAdmin.querySelectorAll("[data-filtro]");
  const buscadorProductos = document.getElementById("buscadorProductos");
  // Fila elegida en cada tabla (queda pintada de coral clarito).
  const filasSeleccionadas = { usuarios: null, solicitudes: null, productos: null };

  // Filas seleccionables con clic (cada fila necesita data-id)
  function activarSeleccionDeFilas(tbody, tabla) {
    tbody.querySelectorAll("tr").forEach(fila => {
      if (mismoId(fila.dataset.id, filasSeleccionadas[tabla])) fila.classList.add("fila-seleccionada");
      fila.addEventListener("click", () => {
        filasSeleccionadas[tabla] = fila.dataset.id;
        tbody.querySelectorAll("tr").forEach(f => f.classList.toggle("fila-seleccionada", f === fila));
      });
    });
  }
  let filtroProductosActivo = "todos";

  const usuariosTablaBody = document.getElementById("usuariosTablaBody");
  const usuariosVacio = document.getElementById("usuariosVacio");
  const buscadorUsuarios = document.getElementById("buscadorUsuarios");

  const ESTILO_ROL = {
    admin: "bg-danger-subtle text-danger-emphasis",
    emprendedor: "bg-success-subtle text-success-emphasis",
    comprador: "bg-primary-subtle text-primary-emphasis"
  };

  const ESTILO_SOLICITUD = {
    pendiente: "bg-warning-subtle text-warning-emphasis",
    aprobada: "bg-success-subtle text-success-emphasis",
    rechazada: "bg-danger-subtle text-danger-emphasis"
  };

  botonesFiltroProductos.forEach(btn => {
    btn.addEventListener("click", () => {
      filtroProductosActivo = btn.dataset.filtro;
      botonesFiltroProductos.forEach(b => b.classList.toggle("active", b === btn));
      renderProductos();
    });
  });

  buscadorUsuarios.addEventListener("input", renderUsuarios);
  buscadorProductos.addEventListener("input", renderProductos);

  // Listas de la BD que usa todo el panel (se recargan en renderTodo)
  let solicitudesBD = [];
  let usuariosBD = [];
  let productosBD = [];

  renderTodo();

  // Pide una lista a la API; si falla, avisa en la consola y devuelve [].
  async function cargar(promesa, nombre) {
    try {
      return await promesa;
    } catch (error) {
      console.error("No se pudo cargar " + nombre + ":", error);
      return [];
    }
  }

  async function renderTodo() {
    // Promise.all: las tres peticiones van a la vez (no una detrás de otra).
    [solicitudesBD, usuariosBD, productosBD] = await Promise.all([
      cargar(obtenerSolicitudes(), "las solicitudes"),
      cargar(obtenerUsuariosDeBD(), "los usuarios"),
      cargar(obtenerProductosParaAdmin(), "los productos")
    ]);
    renderMetricas();
    renderSolicitudesPendientes();
    renderActividadReciente();
    renderProductos();
    renderUsuarios();
  }

  // Usuarios: solo lectura
  function renderUsuarios() {
    const texto = buscadorUsuarios.value.trim().toLowerCase();
    const usuarios = usuariosBD
      .filter(u => !texto || u.nombre.toLowerCase().includes(texto) || u.email.toLowerCase().includes(texto))
      .sort((a, b) => a.nombre.localeCompare(b.nombre));

    usuariosTablaBody.innerHTML = "";
    usuariosVacio.classList.toggle("d-none", usuarios.length > 0);

    usuarios.forEach(u => {
      const estadoSolicitud = u.estadoSolicitud || "ninguna";
      const fila = document.createElement("tr");
      fila.dataset.id = u.id;
      fila.innerHTML = `
        <td class="fw-medium">${escapar(u.nombre)}</td>
        <td class="text-secondary small">${escapar(u.email)}</td>
        <td><span class="badge ${ESTILO_ROL[u.rol] || ESTILO_ROL.comprador} rounded-pill">${escapar(u.rol)}</span></td>
        <td>
          ${estadoSolicitud === "ninguna"
            ? `<span class="text-secondary small">—</span>`
            : `<span class="badge ${ESTILO_SOLICITUD[estadoSolicitud]} rounded-pill">${escapar(estadoSolicitud)}</span>`}
        </td>
      `;
      usuariosTablaBody.appendChild(fila);
    });

    activarSeleccionDeFilas(usuariosTablaBody, "usuarios");
  }

  function renderProductos() {
    // Búsqueda por nombre del producto o del emprendimiento.
    const texto = buscadorProductos.value.trim().toLowerCase();
    let productos = productosBD.filter(p => !texto
      || p.nombre.toLowerCase().includes(texto)
      || p.nombreEmprendimiento.toLowerCase().includes(texto));
    if (filtroProductosActivo === "visibles") productos = productos.filter(p => p.visibleEnCatalogo);
    if (filtroProductosActivo === "ocultos") productos = productos.filter(p => !p.visibleEnCatalogo);

    productosAdminTablaBody.innerHTML = "";
    productosAdminVacio.classList.toggle("d-none", productos.length > 0);

    productos.forEach(p => {
      const estiloCategoria = ESTILO_CATEGORIA[p.categoria] || ESTILO_CATEGORIA.Salados;
      const fila = document.createElement("tr");
      fila.dataset.id = p.id;
      fila.innerHTML = `
        <td>
          <div class="d-flex align-items-center gap-2">
            <span class="product-icon-preview" style="width:36px;height:36px;border-radius:.6rem;font-size:1rem;">
              ${p.imagenUrl ? `<img src="${p.imagenUrl}" alt="">` : `<i class="bi bi-box-seam"></i>`}
            </span>
            <span class="fw-medium">${escapar(p.nombre)}</span>
          </div>
        </td>
        <td class="text-secondary small">${escapar(p.nombreEmprendimiento)}</td>
        <td><span class="badge ${estiloCategoria} rounded-pill">${escapar(p.categoria)}</span></td>
        <td>S/ ${p.precio.toFixed(2)}</td>
        <td>
          ${p.stock > 0
            ? `<span class="badge bg-success-subtle text-success-emphasis rounded-pill">Disponible</span> <span class="text-secondary small ms-1">${p.stock} en stock</span>`
            : `<span class="badge bg-secondary-subtle text-secondary-emphasis rounded-pill">No disponible</span>`}
        </td>
        <td class="text-end">
          ${p.visibleEnCatalogo
            ? `<button type="button" class="btn btn-sm rounded-pill px-3 btn-estado-visible btn-toggle-visible" data-id="${p.id}" title="Se ve en el catálogo. Clic para ocultarlo">
                 <i class="bi bi-eye me-1"></i>Visible
               </button>`
            : `<button type="button" class="btn btn-sm rounded-pill px-3 btn-estado-oculto btn-toggle-visible" data-id="${p.id}" title="No se ve en el catálogo. Clic para mostrarlo">
                 <i class="bi bi-eye-slash me-1"></i>Oculto
               </button>`
          }
        </td>
      `;
      productosAdminTablaBody.appendChild(fila);
    });

    activarSeleccionDeFilas(productosAdminTablaBody, "productos");

    // Visible -> pide confirmación y lo oculta. Oculto -> lo muestra directo.
    productosAdminTablaBody.querySelectorAll(".btn-toggle-visible").forEach(btn => {
      btn.addEventListener("click", () => {
        const producto = productosBD.find(p => mismoId(p.id, btn.dataset.id));
        if (!producto) return;
        if (producto.visibleEnCatalogo) {
          productoAOcultar = producto;
          document.getElementById("nombreProductoAOcultar").textContent = producto.nombre;
          modalConfirmarOcultar.show();
        } else {
          cambiarVisibilidad(producto, true);
        }
      });
    });
  }

  // ===== Ocultar / mostrar en el catálogo =====
  const modalConfirmarOcultar = new bootstrap.Modal(document.getElementById("modalConfirmarOcultar"));
  let productoAOcultar = null;

  document.getElementById("btnConfirmarOcultar").addEventListener("click", async () => {
    if (!productoAOcultar) return;
    const producto = productoAOcultar;
    productoAOcultar = null;
    modalConfirmarOcultar.hide();
    await cambiarVisibilidad(producto, false);
  });

  // Ocultar no borra nada: solo cambia visibleEnCatalogo en la BD.
  async function cambiarVisibilidad(producto, visible) {
    try {
      await actualizarProductoEnBD({ ...producto, visibleEnCatalogo: visible });
    } catch (error) {
      alert("No se pudo cambiar. ¿Está corriendo Spring Boot?");
    }
    renderTodo();
  }

  function renderMetricas() {
    const usuarios = usuariosBD;
    const solicitudes = solicitudesBD;

    // "Publicados" = los que se ven en el catálogo (sin contar los ocultos).
    const totalProductos = productosBD.filter(p => p.visibleEnCatalogo).length;
    const totalEmprendedores = usuarios.filter(u => u.rol === "emprendedor").length;
    const totalPendientes = solicitudes.filter(s => s.estado === "pendiente").length;

    metricaEmprendimientos.textContent = totalEmprendedores;
    metricaPendientes.textContent = totalPendientes;
    metricaProductos.textContent = totalProductos;
    metricaUsuarios.textContent = usuarios.length;
    badgePendientes.textContent = totalPendientes + (totalPendientes === 1 ? " pendiente" : " pendientes");
  }

  function renderSolicitudesPendientes() {
    const pendientes = solicitudesBD
      .filter(s => s.estado === "pendiente")
      .sort((a, b) => b.id - a.id); // la más nueva primero

    solicitudesTablaBody.innerHTML = "";
    solicitudesVacio.classList.toggle("d-none", pendientes.length > 0);

    pendientes.forEach(s => {
      const estiloCategoria = ESTILO_CATEGORIA[s.categoria] || ESTILO_CATEGORIA.Salados;
      const fila = document.createElement("tr");
      fila.dataset.id = s.id;
      fila.innerHTML = `
        <td>
          <div class="d-flex align-items-center gap-2">
            <span class="d-inline-flex align-items-center justify-content-center rounded-circle ${estiloCategoria}" style="width:36px;height:36px;">
              <i class="bi bi-shop"></i>
            </span>
            <span class="fw-medium">${escapar(s.nombreEmprendimiento)}</span>
          </div>
        </td>
        <td><span class="badge ${estiloCategoria} rounded-pill">${escapar(s.categoria)}</span></td>
        <td class="text-secondary small">${escapar(s.usuario.email)}</td>
        <td class="text-secondary small">${formatearFecha(s.fecha)}</td>
        <td class="text-end">
          <button type="button" class="btn btn-primary btn-sm rounded-pill px-3 btn-revisar" data-id="${s.id}">
            <i class="bi bi-eye me-1"></i>Revisar
          </button>
        </td>
      `;
      solicitudesTablaBody.appendChild(fila);
    });

    activarSeleccionDeFilas(solicitudesTablaBody, "solicitudes");

    solicitudesTablaBody.querySelectorAll(".btn-revisar").forEach(btn => {
      btn.addEventListener("click", () => abrirModalRevisar(btn.dataset.id));
    });
  }

  // Modal con la solicitud completa: Aprobar o Rechazar
  function abrirModalRevisar(id) {
    const solicitud = solicitudesBD.find(s => mismoId(s.id, id));
    if (!solicitud) return;
    idSolicitudEnRevision = id;

    // El solicitante viene anidado en la solicitud (relación con usuarios).
    const solicitante = solicitud.usuario;
    const estiloCategoria = ESTILO_CATEGORIA[solicitud.categoria] || ESTILO_CATEGORIA.Salados;

    document.getElementById("revisarNombre").textContent = solicitud.nombreEmprendimiento;
    const badgeCategoria = document.getElementById("revisarCategoria");
    badgeCategoria.className = "badge rounded-pill " + estiloCategoria;
    badgeCategoria.textContent = solicitud.categoria;
    document.getElementById("revisarDescripcion").textContent = solicitud.descripcion;
    document.getElementById("revisarSolicitanteNombre").textContent = solicitante ? solicitante.nombre : "—";
    document.getElementById("revisarSolicitanteCorreo").textContent = solicitante.email;
    document.getElementById("revisarFecha").textContent = formatearFecha(solicitud.fecha);
    document.getElementById("revisarPuntoEntrega").textContent = solicitud.puntoEntrega;
    document.getElementById("revisarWhatsapp").textContent = solicitud.whatsapp;

    const linkInstagram = normalizarRedSocial(solicitud.instagram, "https://instagram.com/");
    const linkTiktok = normalizarRedSocial(solicitud.tiktok, "https://www.tiktok.com/@");
    mostrarEnlace(document.getElementById("revisarInstagram"), linkInstagram);
    mostrarEnlace(document.getElementById("revisarTiktok"), linkTiktok);
    document.getElementById("revisarRedesVacio").classList.toggle("d-none", !!(linkInstagram || linkTiktok));

    modalRevisar.show();
  }

  document.getElementById("btnRevisarAprobar").addEventListener("click", () => {
    if (!idSolicitudEnRevision) return;
    modalRevisar.hide();
    aprobarSolicitud(idSolicitudEnRevision);
    idSolicitudEnRevision = null;
  });

  document.getElementById("btnRevisarRechazar").addEventListener("click", () => {
    if (!idSolicitudEnRevision) return;
    const id = idSolicitudEnRevision;
    idSolicitudEnRevision = null;
    // Abre el modal del motivo cuando este termina de cerrarse
    modalRevisarEl.addEventListener("hidden.bs.modal", () => abrirModalRechazo(id), { once: true });
    modalRevisar.hide();
  });

  function mostrarEnlace(enlace, url) {
    enlace.classList.toggle("d-none", !url);
    enlace.href = url || "#";
  }

  // Igual que en dash-emprendedor.js: acepta "@usuario", "usuario" o el link completo.
  function normalizarRedSocial(valor, base) {
    valor = (valor || "").trim();
    if (!valor) return "";
    if (/^https?:\/\//i.test(valor)) return valor;
    return base + valor.replace(/^@/, "");
  }

  // En la BD: solicitud aprobada + usuario emprendedor + emprendimiento creado.
  async function aprobarSolicitud(id) {
    try {
      await aprobarSolicitudEnBD(id);
    } catch (error) {
      alert("No se pudo aprobar la solicitud. ¿Está corriendo Spring Boot?");
    }
    renderTodo();
  }

  function abrirModalRechazo(id) {
    const solicitud = solicitudesBD.find(s => mismoId(s.id, id));
    if (!solicitud) return;

    idSolicitudEnRechazo = id;
    nombreSolicitudRechazo.textContent = solicitud.nombreEmprendimiento;
    motivoRechazo.value = "";
    modalRechazo.show();
  }

  formRechazo.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    if (!idSolicitudEnRechazo || !motivoRechazo.value.trim()) return;

    try {
      await rechazarSolicitudEnBD(idSolicitudEnRechazo, motivoRechazo.value.trim());
    } catch (error) {
      alert("No se pudo rechazar la solicitud. ¿Está corriendo Spring Boot?");
      return;
    }

    idSolicitudEnRechazo = null;
    modalRechazo.hide();
    renderTodo();
  });

  function renderActividadReciente() {
    const resueltas = solicitudesBD
      .filter(s => s.estado !== "pendiente")
      .sort((a, b) => b.id - a.id)
      .slice(0, 5);

    actividadReciente.innerHTML = "";
    actividadVacia.classList.toggle("d-none", resueltas.length > 0);

    resueltas.forEach(s => {
      const aprobada = s.estado === "aprobada";
      const item = document.createElement("div");
      item.className = "d-flex gap-3 mb-3";
      item.innerHTML = `
        <span class="d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0 ${aprobada ? "bg-success-subtle text-success-emphasis" : "bg-danger-subtle text-danger-emphasis"}" style="width:36px;height:36px;">
          <i class="bi ${aprobada ? "bi-check-lg" : "bi-x-lg"}"></i>
        </span>
        <div>
          <p class="mb-0 small">${aprobada ? "Aprobaste" : "Rechazaste"} <span class="fw-medium">${escapar(s.nombreEmprendimiento)}</span></p>
          <p class="mb-0 text-secondary" style="font-size:.75rem;">${formatearFecha(s.fecha)}</p>
        </div>
      `;
      actividadReciente.appendChild(item);
    });
  }

  function formatearFecha(fechaISO) {
    if (!fechaISO) return "";
    const [anio, mes, dia] = fechaISO.split("-");
    const meses = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
    return dia + " " + meses[parseInt(mes, 10) - 1];
  }

  function escapar(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
  }
});
