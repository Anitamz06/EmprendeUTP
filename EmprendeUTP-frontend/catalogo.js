document.addEventListener("DOMContentLoaded", async () => {

  const ICONOS_CATEGORIA = {
    Salados: { icono: "bi-egg-fried", bg: "bg-primary-subtle", color: "text-primary-emphasis", badge: "bg-primary-subtle text-primary-emphasis" },
    Dulces: { icono: "bi-cookie", bg: "bg-warning-subtle", color: "text-warning-emphasis", badge: "bg-warning-subtle text-warning-emphasis" },
    Bebidas: { icono: "bi-cup-hot", bg: "bg-secondary-subtle", color: "text-secondary-emphasis", badge: "bg-secondary-subtle text-secondary-emphasis" }
  };

  const grid = document.getElementById("catalogoGrid");
  const vacio = document.getElementById("catalogoVacio");
  const contadorResultados = document.getElementById("contadorResultados");

  const inputBusqueda = document.getElementById("inputBusqueda");
  const filtroCategoria = document.getElementById("filtroCategoria");
  const botonesCategoria = filtroCategoria.querySelectorAll("[data-categoria]");
  let categoriaActiva = "Todos";

  const modalProductoEl = document.getElementById("modalProducto");
  const modalProducto = new bootstrap.Modal(modalProductoEl);
  const modalIcono = document.getElementById("modalProductoIcono");
  const modalCategoria = document.getElementById("modalProductoCategoria");
  const modalNombre = document.getElementById("modalProductoNombre");
  const modalEmprendedor = document.getElementById("modalProductoEmprendedor");
  const modalEntrega = document.getElementById("modalProductoEntrega");
  const modalDisponibilidad = document.getElementById("modalProductoDisponibilidad");
  const modalPrecioUnit = document.getElementById("modalProductoPrecioUnit");
  const modalCantidad = document.getElementById("modalProductoCantidad");
  const modalTotal = document.getElementById("modalProductoTotal");
  const modalAvisoSesion = document.getElementById("modalProductoAvisoSesion");
  const modalAvisoCerrado = document.getElementById("modalProductoAvisoCerrado");
  const btnMenosCantidad = document.getElementById("btnMenosCantidad");
  const btnMasCantidad = document.getElementById("btnMasCantidad");
  const btnConfirmarReserva = document.getElementById("btnConfirmarReserva");

  const toastEl = document.getElementById("toastReserva");
  const toastReserva = new bootstrap.Toast(toastEl, { delay: 3500 });
  const toastMensaje = document.getElementById("toastReservaMensaje");

  let productoActivo = null;

  // Productos de la BD: se piden una vez y los filtros trabajan sobre esta lista
  let catalogo = [];

  async function cargarCatalogo() {
    try {
      catalogo = await obtenerCatalogoCompleto();
    } catch (error) {
      console.error("No se pudo cargar el catálogo:", error);
      catalogo = [];
    }
  }

  precargarBusquedaDesdeURL();
  await cargarCatalogo();
  renderCatalogo();

  inputBusqueda.addEventListener("input", renderCatalogo);

  botonesCategoria.forEach(btn => {
    btn.addEventListener("click", () => {
      categoriaActiva = btn.dataset.categoria;
      botonesCategoria.forEach(b => b.classList.toggle("active", b === btn));
      renderCatalogo();
    });
  });

  function renderCatalogo() {
    const texto = (inputBusqueda.value || "").trim().toLowerCase();

    const productos = catalogo.filter(p => {
      if (categoriaActiva !== "Todos" && p.categoria !== categoriaActiva) return false;
      if (texto && !p.nombre.toLowerCase().includes(texto)) return false;
      return true;
    });

    grid.innerHTML = "";
    vacio.classList.toggle("d-none", productos.length > 0);
    contadorResultados.textContent = "Mostrando " + productos.length + " resultado" + (productos.length === 1 ? "" : "s");

    productos.forEach(p => {
      const estilo = ICONOS_CATEGORIA[p.categoria] || ICONOS_CATEGORIA.Salados;
      const col = document.createElement("div");
      col.className = "col-12 col-sm-6 col-xl-4";
      col.innerHTML = `
        <div class="card product-card h-100 border" role="button" data-id="${p.id}">
          <div class="product-icon ${estilo.bg}">
            ${p.imagenUrl
              ? `<img src="${p.imagenUrl}" alt="${escapar(p.nombre)}">`
              : `<i class="bi ${estilo.icono} ${estilo.color}"></i>`}
          </div>
          <div class="card-body">
            <span class="badge ${estilo.badge} rounded-pill mb-2">${escapar(p.categoria)}</span>
            <h5 class="card-title fw-semibold">${escapar(p.nombre)}</h5>
            <p class="card-text text-secondary small mb-2 d-flex align-items-center gap-1">${avatarEmprendimientoHtml(p)}${escapar(p.nombreEmprendimiento)} &middot; ${escapar(textoPuntoRecojo(p))}</p>
            <div class="d-flex justify-content-between align-items-center mb-3">
              <span class="fw-bold">S/ ${p.precio.toFixed(2)}</span>
              ${badgeDisponibilidad(p)}
            </div>
            <button type="button" class="btn btn-primary btn-sm rounded-pill w-100 btn-abrir-producto" data-id="${p.id}">
              Ver y reservar
            </button>
          </div>
        </div>
      `;
      grid.appendChild(col);
    });

    grid.querySelectorAll(".btn-abrir-producto").forEach(btn => {
      btn.addEventListener("click", (evento) => {
        evento.stopPropagation();
        abrirModalProducto(btn.dataset.id);
      });
    });
    grid.querySelectorAll(".product-card").forEach(card => {
      card.addEventListener("click", () => abrirModalProducto(card.dataset.id));
    });
  }

  function abrirModalProducto(id) {
    const producto = catalogo.find(p => mismoId(p.id, id));
    if (!producto) return;
    productoActivo = producto;

    const estilo = ICONOS_CATEGORIA[producto.categoria] || ICONOS_CATEGORIA.Salados;
    modalIcono.className = "product-icon " + estilo.bg;
    modalIcono.innerHTML = producto.imagenUrl
      ? `<img src="${producto.imagenUrl}" alt="${escapar(producto.nombre)}">`
      : `<i class="bi ${estilo.icono} ${estilo.color}"></i>`;
    modalCategoria.className = "badge " + estilo.badge + " rounded-pill mb-2";
    modalCategoria.textContent = producto.categoria;
    modalNombre.textContent = producto.nombre;
    modalEmprendedor.innerHTML = `${avatarEmprendimientoHtml(producto)}${escapar(producto.nombreEmprendimiento)}`;
    modalEntrega.textContent = "Entrega en " + textoPuntoRecojo(producto);
    modalDisponibilidad.innerHTML = badgeDisponibilidad(producto);
    modalPrecioUnit.textContent = "S/ " + producto.precio.toFixed(2);
    modalCantidad.value = producto.stock > 0 ? 1 : 0;
    modalCantidad.max = producto.stock;
    actualizarTotal();

    const sesionActiva = !!obtenerSesion();
    const usuarioComprador = sesionActiva && buscarUsuarioPorEmail(obtenerSesion())
      ? buscarUsuarioPorEmail(obtenerSesion()).rol === "comprador"
      : false;

    modalAvisoSesion.classList.toggle("d-none", sesionActiva);
    modalAvisoCerrado.classList.toggle("d-none", producto.abierto !== false);

    const puedeReservar = sesionActiva && usuarioComprador && producto.stock > 0 && producto.abierto !== false;
    btnConfirmarReserva.disabled = !puedeReservar;
    btnMenosCantidad.disabled = !puedeReservar;
    btnMasCantidad.disabled = !puedeReservar;
    modalCantidad.disabled = !puedeReservar;

    if (sesionActiva && !usuarioComprador) {
      modalAvisoSesion.classList.remove("d-none");
      modalAvisoSesion.textContent = "Solo las cuentas de estudiante/comprador pueden reservar.";
    } else {
      modalAvisoSesion.textContent = "Inicia sesión como comprador para reservar este producto.";
    }

    modalProducto.show();
  }

  btnMenosCantidad.addEventListener("click", () => {
    modalCantidad.value = Math.max(1, parseInt(modalCantidad.value || "1", 10) - 1);
    actualizarTotal();
  });
  btnMasCantidad.addEventListener("click", () => {
    const max = productoActivo ? productoActivo.stock : 1;
    modalCantidad.value = Math.min(max, parseInt(modalCantidad.value || "1", 10) + 1);
    actualizarTotal();
  });
  modalCantidad.addEventListener("input", actualizarTotal);

  function actualizarTotal() {
    if (!productoActivo) return;
    const cantidad = Math.max(1, parseInt(modalCantidad.value || "1", 10));
    modalTotal.textContent = "S/ " + (productoActivo.precio * cantidad).toFixed(2);
  }

  btnConfirmarReserva.addEventListener("click", async () => {
    if (!productoActivo) return;
    const emailComprador = obtenerSesion();
    if (!emailComprador) return;

    const cantidad = Math.max(1, parseInt(modalCantidad.value || "1", 10));
    const usuarioActivo = obtenerUsuarioSesion();
    if (!usuarioActivo) return;

    // El backend valida y descuenta el stock; si falla, el motivo llega en error.mensaje
    try {
      await crearReserva(usuarioActivo.id, productoActivo.id, cantidad);
    } catch (error) {
      mostrarToast(error.mensaje || "No se pudo reservar. ¿Está corriendo Spring Boot?", true);
      modalProducto.hide();
      await cargarCatalogo();
      renderCatalogo();
      return;
    }

    modalProducto.hide();
    await cargarCatalogo();
    renderCatalogo();
    mostrarToast(`Reservaste "${productoActivo.nombre}" x${cantidad}. Revisa el estado en "Mis reservas".`, false);
  });

  function mostrarToast(mensaje, esError) {
    toastMensaje.textContent = mensaje;
    toastEl.classList.toggle("text-bg-danger", esError);
    toastEl.classList.toggle("text-bg-success", !esError);
    toastReserva.show();
  }

  function badgeDisponibilidad(p) {
    // Sin stock tiene prioridad sobre "cerrado"
    if (p.stock === 0) return `<span class="badge bg-secondary-subtle text-secondary-emphasis rounded-pill">No disponible</span>`;
    if (p.abierto === false) return `<span class="badge bg-secondary-subtle text-secondary-emphasis rounded-pill">Cerrado ahora</span>`;
    if (p.stock <= 3) return `<span class="badge bg-warning-subtle text-warning-emphasis rounded-pill">Stock bajo</span>`;
    return `<span class="badge bg-success-subtle text-success-emphasis rounded-pill"><i class="bi bi-geo-alt-fill me-1"></i>En el punto</span>`;
  }

  // Mini-logo del emprendimiento (o ícono de tienda)
  function avatarEmprendimientoHtml(p) {
    return `<span class="emprendimiento-avatar-mini">
      ${p.logoEmprendimiento
        ? `<img src="${p.logoEmprendimiento}" alt="">`
        : `<i class="bi bi-shop"></i>`}
    </span>`;
  }

  function textoPuntoRecojo(p) {
    if (p.abierto && p.ubicacionActual) {
      const { pabellon, detalle } = p.ubicacionActual;
      return pabellon + (detalle ? " · " + detalle : "");
    }
    return p.puntoEntrega;
  }

  // Búsqueda que viene del index (?q=...)
  function precargarBusquedaDesdeURL() {
    const parametros = new URLSearchParams(window.location.search);
    const termino = parametros.get("q");
    if (termino) inputBusqueda.value = termino;
  }

  function escapar(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
  }
});
