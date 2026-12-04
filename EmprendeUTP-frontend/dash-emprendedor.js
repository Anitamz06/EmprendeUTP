document.addEventListener("DOMContentLoaded", async () => {

  const emailActivo = obtenerSesion();
  if (!emailActivo) return;

  const ICONOS_CATEGORIA = {
    Salados: { icono: "bi-egg-fried", bg: "bg-primary-subtle", color: "text-primary-emphasis", badge: "bg-primary-subtle text-primary-emphasis" },
    Dulces: { icono: "bi-cookie", bg: "bg-warning-subtle", color: "text-warning-emphasis", badge: "bg-warning-subtle text-warning-emphasis" },
    Bebidas: { icono: "bi-cup-hot", bg: "bg-secondary-subtle", color: "text-secondary-emphasis", badge: "bg-secondary-subtle text-secondary-emphasis" }
  };

  const switchAbierto = document.getElementById("switchAbierto");
  const labelAbierto = document.getElementById("labelAbierto");

  const metricaActivos = document.getElementById("metricaActivos");
  const metricaSinStock = document.getElementById("metricaSinStock");
  const metricaUnidades = document.getElementById("metricaUnidades");
  const metricaEstado = document.getElementById("metricaEstado");
  const resumenTablaBody = document.getElementById("resumenTablaBody");
  const resumenListaVacia = document.getElementById("resumenListaVacia");

  const productosGrid = document.getElementById("productosGrid");
  const productosVacio = document.getElementById("productosVacio");

  const stockTablaBody = document.getElementById("stockTablaBody");
  const stockVacio = document.getElementById("stockVacio");

  const perfilNombreTexto = document.getElementById("perfilNombreTexto");
  const perfilDescripcionTexto = document.getElementById("perfilDescripcionTexto");
  const perfilHorarioTexto = document.getElementById("perfilHorarioTexto");
  const perfilPuntoRecojoTexto = document.getElementById("perfilPuntoRecojoTexto");
  const perfilLogoImg = document.getElementById("perfilLogoImg");
  const perfilLogoIcono = document.getElementById("perfilLogoIcono");
  const perfilLogoEstado = document.getElementById("perfilLogoEstado");
  const perfilInstagramLink = document.getElementById("perfilInstagramLink");
  const perfilTiktokLink = document.getElementById("perfilTiktokLink");
  const perfilRedesVacio = document.getElementById("perfilRedesVacio");

  const sidebarLogoImg = document.getElementById("sidebarLogoImg");
  const sidebarLogoIcono = document.getElementById("sidebarLogoIcono");
  const sidebarInstagram = document.getElementById("sidebarInstagram");
  const sidebarTiktok = document.getElementById("sidebarTiktok");

  const modalPerfilEl = document.getElementById("modalPerfil");
  const modalPerfil = new bootstrap.Modal(modalPerfilEl);
  const formPerfil = document.getElementById("formPerfil");
  const perfilNombre = document.getElementById("perfilNombre");
  const perfilDescripcion = document.getElementById("perfilDescripcion");
  const perfilHorario = document.getElementById("perfilHorario");
  const perfilPuntoRecojo = document.getElementById("perfilPuntoRecojo");
  const perfilInstagram = document.getElementById("perfilInstagram");
  const perfilTiktok = document.getElementById("perfilTiktok");
  const perfilLogoInput = document.getElementById("perfilLogoInput");
  const perfilLogoPreviewImg = document.getElementById("perfilLogoPreviewImg");
  const perfilLogoPreviewIcono = document.getElementById("perfilLogoPreviewIcono");
  const TAMANO_MAX_LOGO = 1.5 * 1024 * 1024;
  let logoNuevoDataUrl = null;

  const pedidosTablaBody = document.getElementById("pedidosTablaBody");
  const pedidosVacio = document.getElementById("pedidosVacio");
  const pedidosBadge = document.getElementById("pedidosBadge");
  const avisoPedidosNuevos = document.getElementById("avisoPedidosNuevos");
  const ESTADOS_TERMINALES = ["Entregada", "Cancelada"];
  const SIGUIENTE_ESTADO = {
    "Confirmada": "En el punto de recojo",
    "En el punto de recojo": "Entregada"
  };

  const modalAbrirEl = document.getElementById("modalAbrir");
  const modalAbrir = new bootstrap.Modal(modalAbrirEl);
  const formAbrir = document.getElementById("formAbrir");
  const abrirPabellon = document.getElementById("abrirPabellon");
  const abrirDetalle = document.getElementById("abrirDetalle");
  const sidebarUbicacionTexto = document.getElementById("sidebarUbicacionTexto");

  const modalProductoEl = document.getElementById("modalProducto");
  const modalProducto = new bootstrap.Modal(modalProductoEl);
  const modalProductoTitulo = document.getElementById("modalProductoTitulo");

  const modalConfirmarEliminarEl = document.getElementById("modalConfirmarEliminar");
  const modalConfirmarEliminar = new bootstrap.Modal(modalConfirmarEliminarEl);
  const nombreProductoAEliminar = document.getElementById("nombreProductoAEliminar");
  const btnConfirmarEliminar = document.getElementById("btnConfirmarEliminar");
  let idProductoAEliminar = null;
  const formProducto = document.getElementById("formProducto");
  const productoId = document.getElementById("productoId");
  const productoNombre = document.getElementById("productoNombre");
  const productoCategoria = document.getElementById("productoCategoria");
  const productoPrecio = document.getElementById("productoPrecio");
  const productoStock = document.getElementById("productoStock");
  const productoImagenInput = document.getElementById("productoImagenInput");
  const productoImagenPreviewImg = document.getElementById("productoImagenPreviewImg");
  const productoImagenPreviewIcono = document.getElementById("productoImagenPreviewIcono");
  const TAMANO_MAX_IMAGEN = 1.5 * 1024 * 1024;
  let imagenNuevaDataUrl = null;

  // Emprendimiento y productos desde la BD
  const usuarioActivo = obtenerUsuarioSesion();
  let emprendimiento = null;
  let productos = [];

  try {
    emprendimiento = await obtenerEmprendimientoDeBD(usuarioActivo.id);
    if (!emprendimiento) {
      // Si no existe en la BD, se crea con lo guardado en el navegador
      const local = obtenerEmprendimientoDe(emailActivo) || {};
      emprendimiento = await crearEmprendimientoEnBD(usuarioActivo.id, {
        nombre: local.nombre || "Mi emprendimiento",
        descripcion: local.descripcion || "",
        categoria: local.categoria || "Salados",
        horarioTexto: local.horarioTexto || "",
        puntoEntrega: local.puntoEntrega || "Pabellón A",
        whatsapp: local.whatsapp || "",
        logoUrl: local.logoUrl || "",
        instagram: local.instagram || "",
        tiktok: local.tiktok || ""
      });
    }
    productos = await obtenerProductosDeBD(emprendimiento.id);
  } catch (error) {
    console.error("No se pudo cargar el emprendimiento:", error);
    alert("No se pudo cargar tu emprendimiento. ¿Está corriendo Spring Boot?");
    return;
  }

  // Guarda el emprendimiento en la BD (PUT) y se queda con lo que devuelve.
  async function guardarEmprendimiento() {
    try {
      emprendimiento = await actualizarEmprendimientoEnBD(emprendimiento);
      return true;
    } catch (error) {
      console.error("No se pudo guardar el emprendimiento:", error);
      alert("No se pudo guardar. ¿Está corriendo Spring Boot?");
      return false;
    }
  }

  // Vuelve a pedir los productos a la BD y repinta todo el panel.
  async function recargarProductos() {
    try {
      productos = await obtenerProductosDeBD(emprendimiento.id);
    } catch (error) {
      console.error("No se pudieron cargar los productos:", error);
    }
    await cerrarSiNoHayStock();
    renderTodo();
  }

  // ===== Sin stock = negocio cerrado =====
  function hayStock() {
    return productos.some(p => p.stock > 0);
  }

  async function cerrarSiNoHayStock() {
    if (hayStock() || !emprendimiento.abierto) return;
    emprendimiento.abierto = false;
    await guardarEmprendimiento();
    switchAbierto.checked = false;
    actualizarLabelAbierto();
  }

  // Aviso amarillo en el Dashboard y en Stock mientras no haya stock.
  function renderAvisoSinStock() {
    const html = hayStock() ? "" : `
      <div class="alert alert-warning d-flex align-items-start gap-2 mb-0" role="alert">
        <i class="bi bi-exclamation-triangle-fill mt-1"></i>
        <div>
          <strong>Tu negocio está marcado como cerrado porque no tienes productos con stock.</strong><br>
          <span class="small">Marca al menos un producto como disponible (pestaña Stock) para poder abrirlo.</span>
        </div>
      </div>`;
    document.querySelectorAll(".aviso-sin-stock").forEach(div => div.innerHTML = html);
  }

  await cerrarSiNoHayStock();
  switchAbierto.checked = !!emprendimiento.abierto;
  actualizarLabelAbierto();

  const nombreEmprendimientoTexto = document.getElementById("nombreEmprendimientoTexto");

  renderTodo();

  switchAbierto.addEventListener("change", async () => {
    if (switchAbierto.checked && !hayStock()) {
      switchAbierto.checked = false;
      alert("No puedes abrir tu negocio sin productos con stock. Marca al menos un producto como disponible en la pestaña Stock.");
      return;
    }
    if (switchAbierto.checked) {
      // Antes de abrir se pide la ubicación del día
      switchAbierto.checked = false;
      if (emprendimiento.ubicacionPabellon) {
        abrirPabellon.value = emprendimiento.ubicacionPabellon;
        abrirDetalle.value = emprendimiento.ubicacionDetalle || "";
      }
      modalAbrir.show();
      return;
    }
    emprendimiento.abierto = false;
    if (!(await guardarEmprendimiento())) {
      switchAbierto.checked = true;
      return;
    }
    actualizarLabelAbierto();
    renderCabecera();
    renderResumen();
  });

  formAbrir.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    emprendimiento.abierto = true;
    emprendimiento.ubicacionPabellon = abrirPabellon.value;
    emprendimiento.ubicacionDetalle = abrirDetalle.value.trim();
    if (!(await guardarEmprendimiento())) return;
    switchAbierto.checked = true;
    actualizarLabelAbierto();
    renderCabecera();
    renderResumen();
    modalAbrir.hide();
  });

  // Si se cierra sin confirmar, el switch queda apagado
  modalAbrirEl.addEventListener("hidden.bs.modal", () => {
    if (!emprendimiento.abierto) switchAbierto.checked = false;
  });

  function actualizarLabelAbierto() {
    labelAbierto.textContent = switchAbierto.checked ? "Abierto ahora" : "Cerrado ahora";
  }

  document.getElementById("btnNuevoProducto").addEventListener("click", () => {
    formProducto.reset();
    productoId.value = "";
    imagenNuevaDataUrl = null;
    imagenActualProducto = "";
    limpiarValidacionProducto();
    mostrarLogoEn(productoImagenPreviewImg, productoImagenPreviewIcono, null);
    modalProductoTitulo.textContent = "Agregar producto";
  });

  productoImagenInput.addEventListener("change", () => {
    const archivo = productoImagenInput.files[0];
    if (!archivo) return;
    if (!TIPOS_IMAGEN.includes(archivo.type)) {
      marcarInvalido(productoImagenInput, "Elige una imagen JPG, PNG o WEBP.");
      productoImagenInput.value = "";
      return;
    }
    if (archivo.size > TAMANO_MAX_IMAGEN) {
      marcarInvalido(productoImagenInput, "La imagen pesa demasiado. Elige un archivo de máx. 1.5 MB.");
      productoImagenInput.value = "";
      return;
    }
    const lector = new FileReader();
    lector.onload = () => {
      imagenNuevaDataUrl = lector.result;
      mostrarLogoEn(productoImagenPreviewImg, productoImagenPreviewIcono, imagenNuevaDataUrl);
      marcarValido(productoImagenInput);
    };
    lector.readAsDataURL(archivo);
  });

  // ===== Validaciones del formulario de producto =====
  const TIPOS_IMAGEN = ["image/jpeg", "image/png", "image/webp"];
  // Precio con máximo 2 decimales: 5 · 5.5 · 5.50 (no 5.555).
  const PATRON_PRECIO = /^\d+(\.\d{1,2})?$/;
  // Imagen que ya tenía el producto al editarlo ("" si es nuevo).
  let imagenActualProducto = "";

  function validarImagenProducto() {
    // Obligatoria: o ya tenía una (al editar) o eligió una nueva.
    if (!imagenNuevaDataUrl && !imagenActualProducto) {
      marcarInvalido(productoImagenInput, "Sube una foto del producto.");
      return false;
    }
    marcarValido(productoImagenInput);
    return true;
  }

  function validarNombreProducto() {
    const valor = productoNombre.value.trim();
    if (valor.length < 3) {
      marcarInvalido(productoNombre, "Escribe el nombre del producto (mínimo 3 caracteres).");
      return false;
    }
    marcarValido(productoNombre);
    return true;
  }

  function validarPrecioProducto() {
    const texto = productoPrecio.value.trim();
    const valor = parseFloat(texto);
    if (texto === "" || !PATRON_PRECIO.test(texto)) {
      marcarInvalido(productoPrecio, "Escribe el precio, ej: 5.50 (máx. 2 decimales).");
      return false;
    }
    if (valor < 0.1 || valor > 9999.99) {
      marcarInvalido(productoPrecio, "El precio debe estar entre S/ 0.10 y S/ 9999.99.");
      return false;
    }
    marcarValido(productoPrecio);
    return true;
  }

  function validarStockProducto() {
    const texto = productoStock.value.trim();
    if (!/^\d+$/.test(texto) || parseInt(texto, 10) > 9999) {
      marcarInvalido(productoStock, "Escribe un número entero entre 0 y 9999.");
      return false;
    }
    marcarValido(productoStock);
    return true;
  }

  function limpiarValidacionProducto() {
    [productoImagenInput, productoNombre, productoPrecio, productoStock].forEach(campo => {
      campo.classList.remove("is-invalid", "is-valid");
    });
  }

  function marcarInvalido(campo, mensaje) {
    campo.classList.add("is-invalid");
    campo.classList.remove("is-valid");
    const feedback = document.getElementById(campo.id + "Feedback");
    if (feedback) feedback.textContent = mensaje;
  }

  function marcarValido(campo) {
    campo.classList.remove("is-invalid");
    campo.classList.add("is-valid");
  }

  // Al corregir un campo, el error se quita en el momento.
  productoNombre.addEventListener("input", () => { if (productoNombre.classList.contains("is-invalid")) validarNombreProducto(); });
  productoPrecio.addEventListener("input", () => { if (productoPrecio.classList.contains("is-invalid")) validarPrecioProducto(); });
  productoStock.addEventListener("input", () => { if (productoStock.classList.contains("is-invalid")) validarStockProducto(); });

  formProducto.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    // Se validan todos para mostrar todos los errores a la vez
    const imagenValida = validarImagenProducto();
    const nombreValido = validarNombreProducto();
    const precioValido = validarPrecioProducto();
    const stockValido = validarStockProducto();
    if (!(imagenValida && nombreValido && precioValido && stockValido)) return;

    const nombre = productoNombre.value.trim();
    const categoria = productoCategoria.value;
    const precio = parseFloat(productoPrecio.value);
    const stock = parseInt(productoStock.value, 10);

    try {
      if (productoId.value) {
        // Editar: se parte del producto actual y se cambian los campos del formulario.
        const item = productos.find(p => mismoId(p.id, productoId.value));
        if (item) {
          await actualizarProductoEnBD({
            ...item, nombre, categoria, precio, stock,
            imagenUrl: imagenNuevaDataUrl || item.imagenUrl
          });
        }
      } else {
        await crearProductoEnBD(emprendimiento.id, { nombre, categoria, precio, stock, imagenUrl: imagenNuevaDataUrl || "" });
      }
    } catch (error) {
      console.error("No se pudo guardar el producto:", error);
      alert("No se pudo guardar el producto. ¿Está corriendo Spring Boot?");
      return;
    }

    modalProducto.hide();
    await recargarProductos();
  });

  function abrirEdicion(id) {
    const item = productos.find(p => mismoId(p.id, id));
    if (!item) return;
    productoId.value = item.id;
    productoNombre.value = item.nombre;
    productoCategoria.value = item.categoria;
    productoPrecio.value = item.precio;
    productoStock.value = item.stock;
    imagenNuevaDataUrl = null;
    imagenActualProducto = item.imagenUrl || "";
    productoImagenInput.value = "";
    limpiarValidacionProducto();
    mostrarLogoEn(productoImagenPreviewImg, productoImagenPreviewIcono, item.imagenUrl);
    modalProductoTitulo.textContent = "Editar producto";
    modalProducto.show();
  }

  function eliminarProducto(id) {
    const item = productos.find(p => mismoId(p.id, id));
    if (!item) return;
    idProductoAEliminar = id;
    nombreProductoAEliminar.textContent = item.nombre;
    modalConfirmarEliminar.show();
  }

  btnConfirmarEliminar.addEventListener("click", async () => {
    if (!idProductoAEliminar) return;
    try {
      await eliminarProductoEnBD(idProductoAEliminar);
    } catch (error) {
      console.error("No se pudo eliminar el producto:", error);
      // Si tiene reservas, el backend explica por qué no se puede (409).
      alert(error.mensaje || "No se pudo eliminar el producto. ¿Está corriendo Spring Boot?");
      modalConfirmarEliminar.hide();
      return;
    }
    idProductoAEliminar = null;
    modalConfirmarEliminar.hide();
    await recargarProductos();
  });

  // "No disponible" = sin stock (stock 0).
  async function marcarNoDisponible(id) {
    const item = productos.find(p => mismoId(p.id, id));
    if (!item) return;
    await guardarStock(item, 0);
  }

  // ===== "Marcar disponible": obliga a indicar el stock (mínimo 1) =====
  const modalDisponible = new bootstrap.Modal(document.getElementById("modalDisponible"));
  const formDisponible = document.getElementById("formDisponible");
  const stockDisponible = document.getElementById("stockDisponible");
  const stockDisponibleFeedback = document.getElementById("stockDisponibleFeedback");
  let idProductoDisponible = null;

  function abrirModalDisponible(id) {
    const item = productos.find(p => mismoId(p.id, id));
    if (!item) return;
    idProductoDisponible = id;
    document.getElementById("nombreProductoDisponible").textContent = item.nombre;
    stockDisponible.value = "";
    stockDisponible.classList.remove("is-invalid");
    modalDisponible.show();
  }

  // Se pone el cursor en el campo apenas se abre el modal.
  document.getElementById("modalDisponible").addEventListener("shown.bs.modal", () => stockDisponible.focus());

  formDisponible.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    const stock = leerStock(stockDisponible.value);
    if (stock === null || stock < 1) {
      stockDisponible.classList.add("is-invalid");
      stockDisponibleFeedback.textContent = "Para que esté disponible escribe un número entero entre 1 y 9999.";
      return;
    }
    const item = productos.find(p => mismoId(p.id, idProductoDisponible));
    if (!item) return;
    modalDisponible.hide();
    await guardarStock(item, stock);
  });

  // Entero entre 0 y 9999, o null si no es válido
  function leerStock(texto) {
    texto = String(texto).trim();
    if (!/^\d+$/.test(texto)) return null;
    const numero = parseInt(texto, 10);
    return numero > 9999 ? null : numero;
  }

  async function guardarStock(item, nuevoStock) {
    try {
      await actualizarProductoEnBD({ ...item, stock: nuevoStock });
    } catch (error) {
      console.error("No se pudo cambiar el stock:", error);
      alert("No se pudo cambiar el stock. ¿Está corriendo Spring Boot?");
      return;
    }
    await recargarProductos();
  }

  modalPerfilEl.addEventListener("show.bs.modal", () => {
    perfilNombre.value = emprendimiento.nombre || "";
    perfilDescripcion.value = emprendimiento.descripcion || "";
    perfilHorario.value = emprendimiento.horarioTexto || "";
    if (emprendimiento.puntoEntrega) perfilPuntoRecojo.value = emprendimiento.puntoEntrega;
    perfilInstagram.value = emprendimiento.instagram || "";
    perfilTiktok.value = emprendimiento.tiktok || "";

    logoNuevoDataUrl = null;
    perfilLogoInput.value = "";
    mostrarLogoEn(perfilLogoPreviewImg, perfilLogoPreviewIcono, emprendimiento.logoUrl);
  });

  perfilLogoInput.addEventListener("change", () => {
    const archivo = perfilLogoInput.files[0];
    if (!archivo) return;
    if (archivo.size > TAMANO_MAX_LOGO) {
      alert("La imagen pesa demasiado. Elige un archivo de máx. 1.5 MB.");
      perfilLogoInput.value = "";
      return;
    }
    const lector = new FileReader();
    lector.onload = () => {
      logoNuevoDataUrl = lector.result;
      mostrarLogoEn(perfilLogoPreviewImg, perfilLogoPreviewIcono, logoNuevoDataUrl);
    };
    lector.readAsDataURL(archivo);
  });

  formPerfil.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    emprendimiento.nombre = perfilNombre.value.trim() || emprendimiento.nombre;
    emprendimiento.descripcion = perfilDescripcion.value.trim();
    emprendimiento.horarioTexto = perfilHorario.value.trim();
    emprendimiento.puntoEntrega = perfilPuntoRecojo.value;
    emprendimiento.instagram = perfilInstagram.value.trim();
    emprendimiento.tiktok = perfilTiktok.value.trim();
    if (logoNuevoDataUrl) emprendimiento.logoUrl = logoNuevoDataUrl;
    if (!(await guardarEmprendimiento())) return;

    modalPerfil.hide();
    renderCabecera();
    renderPerfil();
  });

  // Acepta link completo, "usuario" o "@usuario"
  function normalizarRedSocial(valor, base) {
    valor = (valor || "").trim();
    if (!valor) return "";
    if (/^https?:\/\//i.test(valor)) return valor;
    return base + valor.replace(/^@/, "");
  }

  function mostrarLogoEn(imgEl, iconoEl, logoUrl) {
    if (logoUrl) {
      imgEl.src = logoUrl;
      imgEl.classList.remove("d-none");
      iconoEl.classList.add("d-none");
      // Fondo blanco cuando hay imagen
      imgEl.parentElement.classList.add("con-imagen");
    } else {
      imgEl.src = "";
      imgEl.classList.add("d-none");
      iconoEl.classList.remove("d-none");
      imgEl.parentElement.classList.remove("con-imagen");
    }
  }

  function renderCabecera() {
    if (nombreEmprendimientoTexto) nombreEmprendimientoTexto.textContent = emprendimiento.nombre || "";
    const descripcionEmprendimientoTexto = document.getElementById("descripcionEmprendimientoTexto");
    if (descripcionEmprendimientoTexto) {
      descripcionEmprendimientoTexto.textContent = emprendimiento.descripcion || "";
      descripcionEmprendimientoTexto.classList.toggle("d-none", !emprendimiento.descripcion);
    }
    mostrarLogoEn(sidebarLogoImg, sidebarLogoIcono, emprendimiento.logoUrl);

    const linkInstagram = normalizarRedSocial(emprendimiento.instagram, "https://instagram.com/");
    sidebarInstagram.classList.toggle("d-none", !linkInstagram);
    if (linkInstagram) sidebarInstagram.href = linkInstagram;

    const linkTiktok = normalizarRedSocial(emprendimiento.tiktok, "https://www.tiktok.com/@");
    sidebarTiktok.classList.toggle("d-none", !linkTiktok);
    if (linkTiktok) sidebarTiktok.href = linkTiktok;

    if (sidebarUbicacionTexto) {
      const mostrar = emprendimiento.abierto && emprendimiento.ubicacionPabellon;
      sidebarUbicacionTexto.classList.toggle("d-none", !mostrar);
      if (mostrar) {
        const pabellon = emprendimiento.ubicacionPabellon;
        const detalle = emprendimiento.ubicacionDetalle;
        sidebarUbicacionTexto.innerHTML = `<i class="bi bi-geo-alt-fill me-1"></i>${escapar(pabellon)}${detalle ? " &middot; " + escapar(detalle) : ""}`;
      }
    }
  }

  function renderPerfil() {
    perfilNombreTexto.textContent = emprendimiento.nombre || "—";
    perfilDescripcionTexto.textContent = emprendimiento.descripcion || "Sin descripción todavía.";
    perfilHorarioTexto.textContent = emprendimiento.horarioTexto || "Sin horario indicado todavía.";
    perfilPuntoRecojoTexto.textContent = emprendimiento.puntoEntrega || "Sin definir";

    mostrarLogoEn(perfilLogoImg, perfilLogoIcono, emprendimiento.logoUrl);
    perfilLogoEstado.textContent = emprendimiento.logoUrl ? "Logo subido." : "Sin logo subido todavía.";

    const linkInstagram = normalizarRedSocial(emprendimiento.instagram, "https://instagram.com/");
    const linkTiktok = normalizarRedSocial(emprendimiento.tiktok, "https://www.tiktok.com/@");
    perfilInstagramLink.classList.toggle("d-none", !linkInstagram);
    if (linkInstagram) perfilInstagramLink.href = linkInstagram;
    perfilTiktokLink.classList.toggle("d-none", !linkTiktok);
    if (linkTiktok) perfilTiktokLink.href = linkTiktok;
    perfilRedesVacio.classList.toggle("d-none", !!(linkInstagram || linkTiktok));
  }

  // Pedidos: reservas de los productos de este emprendimiento
  async function renderPedidos() {
    let pedidos = [];
    try {
      pedidos = await obtenerReservasDeEmprendedor(emprendimiento.id);
    } catch (error) {
      console.error("No se pudieron cargar los pedidos:", error);
    }
    pedidosTablaBody.innerHTML = "";
    pedidosVacio.classList.toggle("d-none", pedidos.length > 0);

    const ultimaVezVisto = obtenerUltimaVezVistoPedidos(emailActivo);
    const nuevos = pedidos.filter(r => aMilisegundos(r.creadaEn) > ultimaVezVisto);

    if (pedidosBadge) {
      pedidosBadge.textContent = nuevos.length;
      pedidosBadge.classList.toggle("d-none", nuevos.length === 0);
    }
    if (avisoPedidosNuevos) {
      avisoPedidosNuevos.innerHTML = nuevos.length > 0 ? `
        <div class="alert alert-primary-subtle border d-flex align-items-center justify-content-between flex-wrap gap-2 mb-0" role="alert">
          <span><i class="bi bi-bell-fill me-2"></i>Tienes <strong>${nuevos.length}</strong> pedido${nuevos.length === 1 ? "" : "s"} nuevo${nuevos.length === 1 ? "" : "s"}.</span>
          <button type="button" class="btn btn-primary btn-sm rounded-pill px-3" id="btnVerPedidosNuevos">Ver pedidos</button>
        </div>
      ` : "";
      const btnVer = document.getElementById("btnVerPedidosNuevos");
      if (btnVer) btnVer.addEventListener("click", () => document.getElementById("tab-pedidos-btn").click());
    }

    pedidos.forEach(r => {
      const nombreComprador = r.nombreComprador || r.emailComprador;
      const esTerminal = ESTADOS_TERMINALES.includes(r.estado);

      const siguiente = SIGUIENTE_ESTADO[r.estado];

      const fila = document.createElement("tr");
      fila.innerHTML = `
        <td class="fw-medium">${escapar(r.nombreProducto)}${r.cantidad > 1 ? ` &times;${r.cantidad}` : ""}</td>
        <td class="text-secondary small">${escapar(nombreComprador)}</td>
        <td class="text-secondary small">${escapar(r.puntoEntrega)}</td>
        <td class="text-secondary small">${formatearHora(r.creadaEn)}</td>
        <td>S/ ${r.total.toFixed(2)}</td>
        <td class="text-end" style="min-width:230px;">
          <div class="d-flex flex-column align-items-end gap-2">
            <span class="badge ${badgeClaseEstado(r.estado)} rounded-pill">${escapar(r.estado)}</span>
            ${!esTerminal ? `
              <div class="d-flex gap-2">
                <button type="button" class="btn btn-outline-primary btn-sm rounded-pill px-3 btn-avanzar-estado" data-id="${r.id}" data-siguiente="${siguiente}">
                  ${siguiente === "Entregada" ? "Marcar como entregada" : "Marcar en punto de recojo"}
                </button>
                <button type="button" class="btn btn-link btn-sm text-danger text-decoration-none p-0 btn-cancelar-pedido" data-id="${r.id}">Cancelar</button>
              </div>
            ` : ""}
          </div>
        </td>
      `;
      pedidosTablaBody.appendChild(fila);
    });

    pedidosTablaBody.querySelectorAll(".btn-avanzar-estado").forEach(btn => {
      btn.addEventListener("click", () => cambiarEstadoPedido(btn.dataset.id, btn.dataset.siguiente));
    });
    pedidosTablaBody.querySelectorAll(".btn-cancelar-pedido").forEach(btn => {
      btn.addEventListener("click", () => {
        if (!confirm("¿Seguro que quieres cancelar este pedido? El comprador verá que fue cancelado y el stock se devolverá.")) return;
        cambiarEstadoPedido(btn.dataset.id, "Cancelada");
      });
    });
  }

  // Guarda el estado y recarga productos (cancelar devuelve stock)
  async function cambiarEstadoPedido(idReserva, nuevoEstado) {
    try {
      await actualizarEstadoReserva(idReserva, nuevoEstado);
    } catch (error) {
      alert(error.mensaje || "No se pudo cambiar el estado. ¿Está corriendo Spring Boot?");
    }
    await recargarProductos();
  }

  function formatearHora(timestamp) {
    const fecha = new Date(timestamp);
    return fecha.toLocaleDateString("es-PE", { day: "2-digit", month: "2-digit" }) + " · " +
      fecha.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
  }

  function badgeClaseEstado(estado) {
    if (estado === "Entregada") return "bg-success-subtle text-success-emphasis";
    if (estado === "Cancelada") return "bg-danger-subtle text-danger-emphasis";
    if (estado === "En el punto de recojo") return "bg-warning-subtle text-warning-emphasis";
    return "bg-primary-subtle text-primary-emphasis";
  }

  const tabPedidosBtn = document.getElementById("tab-pedidos-btn");
  if (tabPedidosBtn) {
    tabPedidosBtn.addEventListener("click", () => {
      marcarPedidosVistos(emailActivo);
      renderPedidos();
    });
  }

  function renderTodo() {
    renderAvisoSinStock();
    renderCabecera();
    renderResumen();
    renderProductos();
    renderStock();
    renderPerfil();
    renderPedidos();
  }

  function renderResumen() {
    const activos = productos.filter(p => p.stock > 0).length;
    const sinStock = productos.filter(p => p.stock === 0).length;
    const unidades = productos.reduce((sum, p) => sum + p.stock, 0);

    metricaActivos.textContent = activos;
    metricaSinStock.textContent = sinStock;
    metricaUnidades.textContent = unidades;
    metricaEstado.textContent = switchAbierto.checked ? "Abierto" : "Cerrado";
    metricaEstado.className = "fs-3 fw-bold " + (switchAbierto.checked ? "text-success" : "text-danger");

    resumenTablaBody.innerHTML = "";
    resumenListaVacia.classList.toggle("d-none", productos.length > 0);

    productos.forEach(p => {
      const fila = document.createElement("tr");
      fila.innerHTML = `
        <td class="fw-medium">${escapar(p.nombre)}</td>
        <td class="text-secondary small">${escapar(p.categoria)}</td>
        <td>S/ ${p.precio.toFixed(2)}</td>
        <td>${p.stock}</td>
        <td class="text-end">${badgeDisponibilidad(p.stock)}</td>
      `;
      resumenTablaBody.appendChild(fila);
    });
  }

  function renderProductos() {
    productosGrid.innerHTML = "";
    productosVacio.classList.toggle("d-none", productos.length > 0);

    productos.forEach(p => {
      const estilo = ICONOS_CATEGORIA[p.categoria] || ICONOS_CATEGORIA.Salados;
      const col = document.createElement("div");
      col.className = "col-12 col-sm-6 col-xl-4";
      col.innerHTML = `
        <div class="card product-card h-100 border">
          <div class="product-icon ${estilo.bg}">
            ${p.imagenUrl
              ? `<img src="${p.imagenUrl}" alt="${escapar(p.nombre)}">`
              : `<i class="bi ${estilo.icono} ${estilo.color}"></i>`}
          </div>
          <div class="card-body">
            <span class="badge ${estilo.badge} rounded-pill mb-2">${escapar(p.categoria)}</span>
            ${p.visibleEnCatalogo === false
              ? `<span class="badge bg-dark-subtle text-dark-emphasis rounded-pill mb-2" title="El administrador lo ocultó del catálogo"><i class="bi bi-eye-slash me-1"></i>Oculto por el admin</span>`
              : ""}
            <h5 class="card-title fw-semibold">${escapar(p.nombre)}</h5>
            <div class="d-flex justify-content-between align-items-center mb-3">
              <span class="fw-bold">S/ ${p.precio.toFixed(2)}</span>
              ${badgeDisponibilidad(p.stock)}
            </div>
            <div class="d-flex gap-2">
              <button type="button" class="btn btn-outline-primary btn-sm rounded-pill flex-grow-1 btn-editar" data-id="${p.id}">
                <i class="bi bi-pencil me-1"></i>Editar
              </button>
              <button type="button" class="btn btn-outline-danger btn-sm rounded-pill btn-eliminar" data-id="${p.id}">
                <i class="bi bi-trash"></i>
              </button>
            </div>
          </div>
        </div>
      `;
      productosGrid.appendChild(col);
    });

    productosGrid.querySelectorAll(".btn-editar").forEach(btn => {
      btn.addEventListener("click", () => abrirEdicion(btn.dataset.id));
    });
    productosGrid.querySelectorAll(".btn-eliminar").forEach(btn => {
      btn.addEventListener("click", () => eliminarProducto(btn.dataset.id));
    });
  }

  function renderStock() {
    stockTablaBody.innerHTML = "";
    stockVacio.classList.toggle("d-none", productos.length > 0);

    productos.forEach(p => {
      const disponible = p.stock > 0;
      const fila = document.createElement("tr");
      // No disponible: campo bloqueado; se usa "Marcar disponible"
      fila.innerHTML = `
        <td class="fw-medium">${escapar(p.nombre)}</td>
        <td>
          <input type="number" min="1" max="9999" step="1" class="form-control form-control-sm input-stock"
                 data-id="${p.id}" value="${p.stock}" style="max-width:110px;" ${disponible ? "" : "disabled"}
                 title="Escribe la cantidad y presiona Enter">
          <div class="invalid-feedback">Entero entre 1 y 9999.</div>
        </td>
        <td>
          ${disponible
            ? `<span class="badge bg-success-subtle text-success-emphasis rounded-pill">Disponible</span>`
            : `<span class="badge bg-secondary-subtle text-secondary-emphasis rounded-pill">No disponible</span>`}
        </td>
        <td class="text-end">
          ${disponible
            ? `<button type="button" class="btn btn-outline-danger btn-sm rounded-pill px-3 btn-no-disponible" data-id="${p.id}">Marcar no disponible</button>`
            : `<button type="button" class="btn btn-primary btn-sm rounded-pill px-3 btn-disponible" data-id="${p.id}">Marcar disponible</button>`}
        </td>
      `;
      stockTablaBody.appendChild(fila);
    });

    // "change" se dispara al presionar Enter o al salir del campo.
    stockTablaBody.querySelectorAll(".input-stock").forEach(input => {
      input.addEventListener("keydown", (evento) => { if (evento.key === "Enter") input.blur(); });
      input.addEventListener("change", async () => {
        const item = productos.find(p => mismoId(p.id, input.dataset.id));
        if (!item) return;
        const stock = leerStock(input.value);
        if (stock === null) {
          input.classList.add("is-invalid");
          return;
        }
        input.classList.remove("is-invalid");
        // Escribir 0 lo deja "No disponible" (misma regla que el botón).
        await guardarStock(item, stock);
      });
    });
    stockTablaBody.querySelectorAll(".btn-no-disponible").forEach(btn => {
      btn.addEventListener("click", () => marcarNoDisponible(btn.dataset.id));
    });
    stockTablaBody.querySelectorAll(".btn-disponible").forEach(btn => {
      btn.addEventListener("click", () => abrirModalDisponible(btn.dataset.id));
    });
  }

  function badgeDisponibilidad(stock) {
    if (stock === 0) return `<span class="badge bg-secondary-subtle text-secondary-emphasis rounded-pill">No disponible</span>`;
    if (stock <= 3) return `<span class="badge bg-warning-subtle text-warning-emphasis rounded-pill">Stock bajo</span>`;
    return `<span class="badge bg-success-subtle text-success-emphasis rounded-pill">Disponible</span>`;
  }

  function escapar(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
  }
});