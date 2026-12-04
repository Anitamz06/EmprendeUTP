const CLAVE_USUARIOS = "emprendeutp_usuarios";
const CLAVE_SESION = "emprendeutp_sesion";
const CLAVE_TOKEN = "emprendeutp_token";

// Compara ids aunque uno sea texto ("5") y otro número (5)
function mismoId(a, b) {
  return String(a) === String(b);
}

// Fecha (número o texto) a milisegundos, para ordenar y comparar
function aMilisegundos(fecha) {
  return new Date(fecha).getTime();
}

function obtenerUsuarios() {
  const datos = localStorage.getItem(CLAVE_USUARIOS);
  return datos ? JSON.parse(datos) : [];
}

function guardarUsuarios(usuarios) {
  localStorage.setItem(CLAVE_USUARIOS, JSON.stringify(usuarios));
}

function buscarUsuarioPorEmail(email) {
  const usuarios = obtenerUsuarios();
  return usuarios.find(u => u.email.toLowerCase() === email.toLowerCase());
}

// Sesión: correo + copia del usuario sin password
function guardarSesion(usuario) {
  const { password, ...sinPassword } = usuario;
  const usuarios = obtenerUsuarios().filter(u => u.email.toLowerCase() !== usuario.email.toLowerCase());
  usuarios.push(sinPassword);
  guardarUsuarios(usuarios);
  localStorage.setItem(CLAVE_SESION, usuario.email.toLowerCase());
}

function obtenerSesion() {
  return localStorage.getItem(CLAVE_SESION);
}

function guardarToken(token) {
  if (token) {
    localStorage.setItem(CLAVE_TOKEN, token);
  }
}

function obtenerToken() {
  return localStorage.getItem(CLAVE_TOKEN);
}

function cerrarSesion() {
  localStorage.removeItem(CLAVE_SESION);
  localStorage.removeItem(CLAVE_TOKEN);
}

const CLAVE_PRODUCTOS = "emprendeutp_productos";

function obtenerTodosLosProductos() {
  const datos = localStorage.getItem(CLAVE_PRODUCTOS);
  return datos ? JSON.parse(datos) : {};
}

function obtenerProductosDe(emailEmprendedor) {
  const todos = obtenerTodosLosProductos();
  return todos[emailEmprendedor.toLowerCase()] || [];
}

function guardarProductosDe(emailEmprendedor, productos) {
  const todos = obtenerTodosLosProductos();
  todos[emailEmprendedor.toLowerCase()] = productos;
  localStorage.setItem(CLAVE_PRODUCTOS, JSON.stringify(todos));
}

function generarIdProducto() {
  return "p_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

const CLAVE_EMPRENDIMIENTOS = "emprendeutp_emprendimientos";

function obtenerEmprendimientoDe(emailEmprendedor) {
  const datos = localStorage.getItem(CLAVE_EMPRENDIMIENTOS);
  const todos = datos ? JSON.parse(datos) : {};
  return todos[emailEmprendedor.toLowerCase()] || null;
}

function guardarEmprendimientoDe(emailEmprendedor, emprendimiento) {
  const datos = localStorage.getItem(CLAVE_EMPRENDIMIENTOS);
  const todos = datos ? JSON.parse(datos) : {};
  todos[emailEmprendedor.toLowerCase()] = emprendimiento;
  localStorage.setItem(CLAVE_EMPRENDIMIENTOS, JSON.stringify(todos));
}

// El usuario en sesión (la copia local guardada al entrar), o null.
function obtenerUsuarioSesion() {
  const email = obtenerSesion();
  return email ? (buscarUsuarioPorEmail(email) || null) : null;
}

// Actualiza la copia local y el token con los datos actuales de la BD (ej. nuevo rol)
async function refrescarUsuarioSesion() {
  const usuario = obtenerUsuarioSesion();
  if (!usuario || !usuario.id) return usuario;
  if (!obtenerToken()) {
    cerrarSesion();
    return null;
  }
  try {
    const resp = await llamarApi("GET", "/auth/me");
    guardarToken(resp.token);
    guardarSesion(resp.usuario);
    return resp.usuario;
  } catch (error) {
    if (error.status === 401) {
      cerrarSesion();
      return null;
    }
    console.error("No se pudo actualizar el usuario desde la BD:", error);
    return usuario;
  }
}

// ===== Solicitudes de emprendedor (traen s.usuario anidado) =====

function obtenerSolicitudes() {
  return llamarApi("GET", "/solicitudes");
}

// La última solicitud del usuario, o null si nunca envió una (la API responde 204).
function obtenerUltimaSolicitudDe(usuarioId) {
  return llamarApi("GET", "/solicitudes/usuario/" + usuarioId + "/ultima");
}

// datos debe traer usuario: { id } además de lo que llenó en el formulario.
function crearSolicitud(datos) {
  return llamarApi("POST", "/solicitudes", datos);
}

// Aprobar: también crea el emprendimiento (backend)
function aprobarSolicitudEnBD(id) {
  return llamarApi("PUT", "/solicitudes/" + id + "/aprobar");
}

function rechazarSolicitudEnBD(id, motivo) {
  return llamarApi("PUT", "/solicitudes/" + id + "/rechazar", { motivo: motivo });
}

// El emprendimiento de un usuario según la BD, o null si no tiene (204).
function obtenerEmprendimientoDeBD(usuarioId) {
  return llamarApi("GET", "/emprendimientos/usuario/" + usuarioId);
}

// ===== Panel del emprendedor: emprendimiento y productos =====

// Campos editables del emprendimiento
function datosEmprendimiento(e) {
  return {
    nombre: e.nombre,
    descripcion: e.descripcion || "",
    categoria: e.categoria,
    abierto: !!e.abierto,
    horarioTexto: e.horarioTexto || "",
    puntoEntrega: e.puntoEntrega,
    whatsapp: e.whatsapp || "",
    logoUrl: e.logoUrl || "",
    instagram: e.instagram || "",
    tiktok: e.tiktok || "",
    ubicacionPabellon: e.ubicacionPabellon || "",
    ubicacionDetalle: e.ubicacionDetalle || ""
  };
}

// Crea el emprendimiento de un usuario
function crearEmprendimientoEnBD(usuarioId, e) {
  return llamarApi("POST", "/emprendimientos", { usuario: { id: usuarioId }, ...datosEmprendimiento(e) });
}

// PUT con todos los campos: actualizar() en el backend los copia todos.
function actualizarEmprendimientoEnBD(e) {
  return llamarApi("PUT", "/emprendimientos/" + e.id, datosEmprendimiento(e));
}

// Campos editables del producto (sin el emprendimiento anidado)
function datosProducto(p) {
  return {
    nombre: p.nombre,
    categoria: p.categoria,
    precio: p.precio,
    stock: p.stock,
    imagenUrl: p.imagenUrl || "",
    visibleEnCatalogo: p.visibleEnCatalogo !== false
  };
}

function obtenerProductosDeBD(emprendimientoId) {
  return llamarApi("GET", "/productos/emprendimiento/" + emprendimientoId);
}

function crearProductoEnBD(emprendimientoId, p) {
  return llamarApi("POST", "/productos", { emprendimiento: { id: emprendimientoId }, ...datosProducto(p) });
}

function actualizarProductoEnBD(p) {
  return llamarApi("PUT", "/productos/" + p.id, datosProducto(p));
}

function eliminarProductoEnBD(id) {
  return llamarApi("DELETE", "/productos/" + id);
}

// ===== Reservas =====

// "Mis reservas" del comprador (la más nueva primero).
function obtenerReservasDe(usuarioId) {
  return llamarApi("GET", "/reservas/comprador/" + usuarioId);
}

// "Pedidos" del emprendedor: reservas de los productos de su emprendimiento.
function obtenerReservasDeEmprendedor(emprendimientoId) {
  return llamarApi("GET", "/reservas/emprendimiento/" + emprendimientoId);
}

// Reservar (si una regla falla: 409 y error.mensaje)
function crearReserva(usuarioId, productoId, cantidad) {
  return llamarApi("POST", "/reservas", {
    comprador: { id: usuarioId },
    producto: { id: productoId },
    cantidad: cantidad
  });
}

// El emprendedor avanza el estado o cancela (al cancelar, el backend devuelve el stock).
function actualizarEstadoReserva(idReserva, nuevoEstado) {
  return llamarApi("PUT", "/reservas/" + idReserva + "/estado", { estado: nuevoEstado });
}

// Ids de los productos más reservados, de mayor a menor (para la portada).
function obtenerIdsPopulares() {
  return llamarApi("GET", "/reservas/populares");
}

// Última vez que el emprendedor vio Pedidos (para el aviso de nuevos)
function obtenerUltimaVezVistoPedidos(emailEmprendedor) {
  const valor = localStorage.getItem("emprendeutp_pedidos_vistos_" + emailEmprendedor.toLowerCase());
  return valor ? parseInt(valor, 10) : 0;
}

function marcarPedidosVistos(emailEmprendedor) {
  localStorage.setItem("emprendeutp_pedidos_vistos_" + emailEmprendedor.toLowerCase(), String(Date.now()));
}

// Catálogo público; aProductoDeCatalogo aplana p.emprendimiento.* para las páginas
async function obtenerCatalogoCompleto() {
  const productos = await llamarApi("GET", "/productos/catalogo");
  return productos.map(aProductoDeCatalogo);
}

function aProductoDeCatalogo(p) {
  const e = p.emprendimiento || {};
  const abierto = !!e.abierto;
  return {
    ...p,
    emprendimientoId: e.id,
    emailEmprendedor: e.usuario ? e.usuario.email : "",
    nombreEmprendimiento: e.nombre || "Emprendimiento UTP",
    logoEmprendimiento: e.logoUrl || "",
    puntoEntrega: e.puntoEntrega || "Por confirmar",
    abierto: abierto,
    // Dónde está hoy: solo si está abierto y marcó un pabellón.
    ubicacionActual: abierto && e.ubicacionPabellon
      ? { pabellon: e.ubicacionPabellon, detalle: e.ubicacionDetalle || "" }
      : null
  };
}

// ===== Panel del admin =====

// Todos los usuarios de la BD (el password nunca viene en la respuesta).
function obtenerUsuariosDeBD() {
  return llamarApi("GET", "/usuarios");
}

// Todos los productos, también los ocultos (admin)
async function obtenerProductosParaAdmin() {
  const productos = await llamarApi("GET", "/productos");
  return productos.map(aProductoDeCatalogo);
}

// Un producto con sus datos actuales de la BD
async function obtenerProductoGlobalPorId(idProducto) {
  try {
    return aProductoDeCatalogo(await llamarApi("GET", "/productos/" + idProducto));
  } catch (error) {
    return null;
  }
}

// Borra los emprendimientos de ejemplo guardados en el navegador (debug.html)
function borrarEmprendimientosDemo() {
  const esDemo = email => email.toLowerCase().startsWith("demo.");

  const productos = obtenerTodosLosProductos();
  const datosEmprendimientos = localStorage.getItem(CLAVE_EMPRENDIMIENTOS);
  const emprendimientos = datosEmprendimientos ? JSON.parse(datosEmprendimientos) : {};

  const correosDemo = [...new Set([...Object.keys(productos), ...Object.keys(emprendimientos)])].filter(esDemo);
  correosDemo.forEach(email => {
    delete productos[email];
    delete emprendimientos[email];
  });

  localStorage.setItem(CLAVE_PRODUCTOS, JSON.stringify(productos));
  localStorage.setItem(CLAVE_EMPRENDIMIENTOS, JSON.stringify(emprendimientos));

  return correosDemo.length;
}
