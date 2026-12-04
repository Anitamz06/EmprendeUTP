document.addEventListener("DOMContentLoaded", async () => {

  const ICONOS_CATEGORIA = {
    Salados: { icono: "bi-egg-fried", bg: "bg-primary-subtle", color: "text-primary-emphasis", badge: "bg-primary-subtle text-primary-emphasis" },
    Dulces: { icono: "bi-cookie", bg: "bg-warning-subtle", color: "text-warning-emphasis", badge: "bg-warning-subtle text-warning-emphasis" },
    Bebidas: { icono: "bi-cup-hot", bg: "bg-secondary-subtle", color: "text-secondary-emphasis", badge: "bg-secondary-subtle text-secondary-emphasis" }
  };

  await renderPopulares();

  async function renderPopulares() {
    const grid = document.getElementById("popularesGrid");
    const vacio = document.getElementById("popularesVacio");
    if (!grid) return;

    // Productos de la BD
    let catalogo = [];
    try {
      catalogo = await obtenerCatalogoCompleto();
    } catch (error) {
      console.error("No se pudo cargar el catálogo:", error);
    }
    // Portada: solo negocios abiertos y productos con stock
    const disponibles = catalogo.filter(p => p.abierto !== false && p.stock > 0);

    // Primero los más reservados (ids que manda el backend)
    let idsPopulares = [];
    try {
      idsPopulares = await obtenerIdsPopulares();
    } catch (error) {
      console.error("No se pudieron cargar los populares:", error);
    }
    const posicion = p => {
      const i = idsPopulares.indexOf(p.id);
      return i === -1 ? Infinity : i;
    };

    const populares = disponibles
      .sort((a, b) => posicion(a) - posicion(b))
      .slice(0, 4);

    grid.innerHTML = "";
    vacio.classList.toggle("d-none", populares.length > 0);

    populares.forEach(p => {
      const estilo = ICONOS_CATEGORIA[p.categoria] || ICONOS_CATEGORIA.Salados;
      const col = document.createElement("div");
      col.className = "col-12 col-sm-6 col-lg-3";
      col.innerHTML = `
        <a href="catalogo.html" class="text-decoration-none text-reset">
          <div class="card product-card h-100 border">
            <div class="product-icon ${estilo.bg}">
              ${p.imagenUrl
                ? `<img src="${p.imagenUrl}" alt="${escapar(p.nombre)}">`
                : `<i class="bi ${estilo.icono} ${estilo.color}"></i>`}
            </div>
            <div class="card-body">
              <span class="badge ${estilo.badge} rounded-pill mb-2">${escapar(p.categoria)}</span>
              <h5 class="card-title fw-semibold">${escapar(p.nombre)}</h5>
              <p class="card-text text-secondary small mb-2 d-flex align-items-center gap-1">${avatarEmprendimientoHtml(p)}${escapar(p.nombreEmprendimiento)} &middot; ${escapar(textoPuntoRecojo(p))}</p>
              <div class="d-flex justify-content-between align-items-center">
                <span class="fw-bold">S/ ${p.precio.toFixed(2)}</span>
                ${badgeDisponibilidad(p)}
              </div>
            </div>
          </div>
        </a>
      `;
      grid.appendChild(col);
    });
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

  function badgeDisponibilidad(p) {
    if (p.abierto === false) return `<span class="badge bg-secondary-subtle text-secondary-emphasis rounded-pill">Cerrado ahora</span>`;
    if (p.stock === 0) return `<span class="badge bg-secondary-subtle text-secondary-emphasis rounded-pill">No disponible</span>`;
    if (p.stock <= 3) return `<span class="badge bg-warning-subtle text-warning-emphasis rounded-pill">Stock bajo</span>`;
    return `<span class="badge bg-success-subtle text-success-emphasis rounded-pill"><i class="bi bi-geo-alt-fill me-1"></i>En el punto</span>`;
  }

  function escapar(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
  }
});
