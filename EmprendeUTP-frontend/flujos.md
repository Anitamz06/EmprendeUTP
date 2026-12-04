# EmprendeUTP — Flujos de extremo a extremo

> Cada flujo sigue el mismo recorrido: **clic → JavaScript → petición HTTP → Controller → Service → Repository → PostgreSQL → respuesta → pantalla**.
> Los fragmentos de código son copias del código real del proyecto (recortados donde no aportan).

---

## 0. Piezas que participan en todos los flujos

| Pieza | Archivo | Qué hace en cada flujo |
|---|---|---|
| Llamada HTTP | `api.js` → `llamarApi()` | Arma el `fetch`, convierte el objeto a JSON, lee la respuesta y lanza un error con `error.status` y `error.mensaje` |
| Funciones de la API | `storage.js` | Una función por endpoint (`crearReserva`, `aprobarSolicitudEnBD`…) |
| Sesión | `storage.js` → `guardarSesion`, `obtenerUsuarioSesion` | Guarda el correo y una copia del usuario **sin password** en `localStorage` |
| Rol actualizado | `auth-nav.js` | En cada página protege por rol y refresca el usuario desde la BD |
| Permiso del navegador | `config/CorsConfig.java` | Permite que Live Server (`:5500`) llame a `/api/**` con GET, POST, PUT, DELETE |

```javascript
// api.js
const API_URL = "http://localhost:8080/api";

async function llamarApi(metodo, ruta, cuerpo) {
  const opciones = { method: metodo, headers: {} };
  if (cuerpo !== undefined) {
    opciones.headers["Content-Type"] = "application/json";
    opciones.body = JSON.stringify(cuerpo);
  }
  const respuesta = await fetch(API_URL + ruta, opciones);
  if (!respuesta.ok) {
    const error = new Error("Error " + respuesta.status + " en " + metodo + " " + ruta);
    error.status = respuesta.status;
    try {
      const cuerpo = await respuesta.json();
      if (cuerpo && cuerpo.mensaje) error.mensaje = cuerpo.mensaje;
    } catch (e) { }
    throw error;
  }
  if (respuesta.status === 204) return null;
  return respuesta.json();
}
```

> Antes de cada `POST`/`PUT` con JSON, el navegador envía una petición **OPTIONS** (preflight). `CorsConfig` responde que el origen `:5500` está permitido y recién ahí se envía la petición real.

---

## 1. Flujo: Registro de usuario

### Resumen

| Aspecto | Detalle |
|---|---|
| Clic | Botón **"Crear cuenta"** en `registro.html` (`<form id="formRegistro" novalidate>`) |
| JavaScript | `registro.js` (evento `submit`) → `crearUsuario()`; `api.js` → `llamarApi()`; `storage.js` → `guardarSesion()` |
| Datos que se preparan | `{ nombre, email, password }` (nombre y correo con `trim()`) |
| Petición HTTP | `POST http://localhost:8080/api/auth/registro` con cuerpo JSON |
| Endpoint | `AuthController` → `@PostMapping("/registro")` → método `registro()` |
| Método de negocio | `UsuarioService.registrar()` (`@Transactional`) |
| Validaciones | **Frontend:** nombre solo letras (≥ 3), correo `U` + 6–10 dígitos `@utp.edu.pe`, contraseña ≥ 8 con letra + número + símbolo, confirmar contraseña, términos. **Backend:** correo único (409), rol forzado a `comprador`. **BD:** `email` `unique`, columnas `nullable = false` |
| Repositorios | `UsuarioRepository.findByEmail()` y `save()` |
| Entidades | `Usuario` (con `@PrePersist` para valores por defecto) |
| Tablas modificadas | `usuarios` (INSERT) |
| Resultado en pantalla | 201 → se guarda la sesión y se abre `dash-usuario.html`. 409 → mensaje rojo bajo el correo: "Ya existe una cuenta registrada con este correo." |

### Paso a paso

**1. Clic y validación en el navegador** — `registro.js`

```javascript
const PATRON_CORREO_UTP = /^U[0-9]{6,10}@utp\.edu\.pe$/;
const PATRON_NOMBRE = /^[A-Za-zÁÉÍÓÚÑáéíóúñ ]+$/;

form.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const nombreValido = validarNombre();
  const emailValido = validarEmail();
  const passwordValido = validarPassword();
  const password2Valido = validarPassword2();
  const terminosValido = validarTerminos();
  if (!(nombreValido && emailValido && passwordValido && password2Valido && terminosValido)) {
    return;
  }
  crearUsuario();
});
```

**2. Preparar los datos y enviar** — `registro.js`

```javascript
async function crearUsuario() {
  try {
    const usuario = await llamarApi("POST", "/auth/registro", {
      nombre: nombre.value.trim(),
      email: email.value.trim(),
      password: password.value
    });
    guardarSesion(usuario);
    window.location.href = "dash-usuario.html";
  } catch (error) {
    if (error.status === 409) {
      marcarInvalido(email, "Ya existe una cuenta registrada con este correo.");
    } else {
      marcarInvalido(email, "No se pudo conectar con el servidor. ¿Está corriendo Spring Boot?");
    }
  }
}
```

**3. Petición HTTP**

```
POST /api/auth/registro
Content-Type: application/json

{ "nombre": "Karen Ruiz", "email": "U24207359@utp.edu.pe", "password": "Prueba123!" }
```

**4. Controller** — `controller/AuthController.java`

```java
@PostMapping("/registro")
public ResponseEntity<Usuario> registro(@RequestBody Usuario usuario) {
    Usuario creado = usuarioService.registrar(usuario);
    if (creado == null) {
        return ResponseEntity.status(HttpStatus.CONFLICT).build();
    }
    return ResponseEntity.status(HttpStatus.CREATED).body(creado);
}
```

`@RequestBody` convierte el JSON en un objeto `Usuario`.

**5. Service** — `service/UsuarioService.java`

```java
@Transactional
public Usuario registrar(Usuario datos) {
    String email = datos.getEmail().trim().toLowerCase();
    if (usuarioRepository.findByEmail(email).isPresent()) {
        return null;
    }
    datos.setEmail(email);
    datos.setRol("comprador");
    datos.setEstadoSolicitud("ninguna");
    return usuarioRepository.save(datos);
}
```

**6. Repository** — `repository/UsuarioRepository.java`

```java
Optional<Usuario> findByEmail(String email);   // SELECT ... FROM usuarios WHERE email = ?
// save() lo hereda de JpaRepository           // INSERT INTO usuarios (...) VALUES (...)
```

**7. Entidad** — `model/Usuario.java`

```java
@Column(unique = true, nullable = false, length = 100)
private String email;

@JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
@Column(nullable = false, length = 255)
private String password;

@PrePersist
private void asignarValoresPorDefecto() {
    if (rol == null) rol = "comprador";
    if (estadoSolicitud == null) estadoSolicitud = "ninguna";
}
```

**8. Respuesta y pantalla** — `201 Created`, **sin password** gracias a `WRITE_ONLY`:

```
{ "id": 7, "nombre": "Karen Ruiz", "email": "u24207359@utp.edu.pe", "rol": "comprador", "estadoSolicitud": "ninguna" }
```

`guardarSesion()` (en `storage.js`) guarda el correo como sesión y una copia del usuario sin password; luego se abre `dash-usuario.html`.

### Archivos que intervienen
`registro.html` · `registro.js` · `api.js` · `storage.js` · `CorsConfig.java` · `AuthController.java` · `UsuarioService.java` · `UsuarioRepository.java` · `Usuario.java` · tabla **usuarios**

---

## 2. Flujo: Aprobación de emprendedor

Tiene dos partes: **(A)** el comprador envía su solicitud y **(B)** el admin la aprueba.

### Resumen

| Aspecto | (A) Enviar solicitud | (B) Aprobar |
|---|---|---|
| Clic | **"Enviar solicitud"** en `solicitud-emprendedor.html` | **Revisar** → **Aprobar** en el modal de `dash-admin.html` |
| JavaScript | `solicitud-emprendedor.js` → `enviarSolicitud()`; `storage.js` → `crearSolicitud()` | `dash-admin.js` → `abrirModalRevisar()` → `aprobarSolicitud()`; `storage.js` → `aprobarSolicitudEnBD()` |
| Datos | `{ usuario: { id }, nombreEmprendimiento, categoria, descripcion, puntoEntrega, whatsapp, instagram, tiktok }` | Solo el `id` de la solicitud (en la URL) |
| Petición | `POST /api/solicitudes` | `PUT /api/solicitudes/{id}/aprobar` |
| Endpoint | `SolicitudEmprendedorController.enviar()` | `SolicitudEmprendedorController.aprobar()` |
| Método | `SolicitudEmprendedorService.enviar()` | `SolicitudEmprendedorService.aprobar()` (`@Transactional`) |
| Validaciones | **Frontend:** nombre ≥ 3, categoría, descripción ≥ 15, punto de entrega, WhatsApp `9XX XXX XXX`, casilla de veracidad. **Backend:** el usuario debe existir; estado y fecha los pone el backend | El emprendimiento **no se duplica** si ya existe; la solicitud debe existir |
| Repositorios | `UsuarioRepository.findById/save`, `SolicitudEmprendedorRepository.save` | `SolicitudEmprendedorRepository.findById/save`, `UsuarioRepository.save`, `EmprendimientoRepository.findByUsuarioId/save` |
| Entidades | `SolicitudEmprendedor` → `Usuario` (`@ManyToOne`) | `SolicitudEmprendedor`, `Usuario`, `Emprendimiento` (`@OneToOne` con `Usuario`) |
| Tablas | INSERT `solicitudes_emprendedor` · UPDATE `usuarios` (`estado_solicitud = pendiente`) | UPDATE `solicitudes_emprendedor` · UPDATE `usuarios` (`rol = emprendedor`) · INSERT `emprendimientos` |
| Pantalla | Vuelve a `dash-usuario.html`: "Tu solicitud está en revisión" | Se recarga el panel admin; al recargar su página, el comprador pasa solo a `dash-emprendedor.html` |

### (A) Enviar la solicitud

**1. Preparar los datos y enviar** — `solicitud-emprendedor.js`

```javascript
async function enviarSolicitud() {
  const solicitud = {
    usuario: { id: usuarioActivo.id },
    nombreEmprendimiento: nombreEmprendimiento.value.trim(),
    categoria: categoria.value,
    descripcion: descripcion.value.trim(),
    puntoEntrega: puntoEntrega.value,
    whatsapp: whatsapp.value.trim(),
    instagram: instagram.value.trim(),
    tiktok: tiktok.value.trim()
  };
  try {
    await crearSolicitud(solicitud);
    window.location.href = "dash-usuario.html";
  } catch (error) {
    marcarInvalido(nombreEmprendimiento, "No se pudo enviar la solicitud. ¿Está corriendo Spring Boot?");
  }
}
```

```javascript
// storage.js
function crearSolicitud(datos) {
  return llamarApi("POST", "/solicitudes", datos);
}
```

**2. Controller y Service**

```java
// SolicitudEmprendedorController.java
@PostMapping
public ResponseEntity<SolicitudEmprendedor> enviar(@RequestBody SolicitudEmprendedor solicitudEmprendedor) {
    return ResponseEntity.status(HttpStatus.CREATED).body(solicitudEmprendedorService.enviar(solicitudEmprendedor));
}
```

```java
// SolicitudEmprendedorService.java
@Transactional
public SolicitudEmprendedor enviar(SolicitudEmprendedor datos) {
    Usuario usuario = usuarioRepository.findById(datos.getUsuario().getId())
            .orElseThrow(() -> new RuntimeException("No existe el usuario con id: " + datos.getUsuario().getId()));

    datos.setUsuario(usuario);
    datos.setEstado("pendiente");
    datos.setMotivo(null);
    datos.setFecha(LocalDate.now());

    usuario.setEstadoSolicitud("pendiente");
    usuarioRepository.save(usuario);
    return solicitudEmprendedorRepository.save(datos);
}
```

### (B) El admin aprueba

**1. Cargar las solicitudes y abrir el modal** — `dash-admin.js`

```javascript
async function renderTodo() {
  [solicitudesBD, usuariosBD, productosBD] = await Promise.all([
    cargar(obtenerSolicitudes(), "las solicitudes"),            // GET /api/solicitudes
    cargar(obtenerUsuariosDeBD(), "los usuarios"),
    cargar(obtenerProductosParaAdmin(), "los productos")
  ]);
  renderMetricas();
  renderSolicitudesPendientes();
  ...
}

function abrirModalRevisar(id) {
  const solicitud = solicitudesBD.find(s => mismoId(s.id, id));
  const solicitante = solicitud.usuario;   // el usuario viene anidado (relación @ManyToOne)
  ...
}
```

**2. Clic en "Aprobar"** — `dash-admin.js` y `storage.js`

```javascript
document.getElementById("btnRevisarAprobar").addEventListener("click", () => {
  if (!idSolicitudEnRevision) return;
  modalRevisar.hide();
  aprobarSolicitud(idSolicitudEnRevision);
  idSolicitudEnRevision = null;
});

async function aprobarSolicitud(id) {
  try {
    await aprobarSolicitudEnBD(id);
  } catch (error) {
    alert("No se pudo aprobar la solicitud. ¿Está corriendo Spring Boot?");
  }
  renderTodo();
}
```

```javascript
// storage.js
function aprobarSolicitudEnBD(id) {
  return llamarApi("PUT", "/solicitudes/" + id + "/aprobar");
}
```

**3. Petición:** `PUT /api/solicitudes/12/aprobar` (sin cuerpo)

**4. Controller** — `SolicitudEmprendedorController.java`

```java
@PutMapping("/{id}/aprobar")
public SolicitudEmprendedor aprobar(@PathVariable Long id) {
    return solicitudEmprendedorService.aprobar(id);
}
```

**5. Service: tres cambios en una sola transacción** — `SolicitudEmprendedorService.java`

```java
@Transactional
public SolicitudEmprendedor aprobar(Long id) {
    SolicitudEmprendedor solicitud = buscarPorId(id);
    solicitud.setEstado("aprobada");
    solicitud.setMotivo(null);

    Usuario usuario = solicitud.getUsuario();
    usuario.setRol("emprendedor");
    usuario.setEstadoSolicitud("aprobada");
    usuarioRepository.save(usuario);

    // No duplica el emprendimiento
    if (emprendimientoRepository.findByUsuarioId(usuario.getId()).isEmpty()) {
        Emprendimiento emprendimiento = new Emprendimiento();
        emprendimiento.setUsuario(usuario);
        emprendimiento.setNombre(solicitud.getNombreEmprendimiento());
        emprendimiento.setDescripcion(solicitud.getDescripcion());
        emprendimiento.setCategoria(solicitud.getCategoria());
        emprendimiento.setPuntoEntrega(solicitud.getPuntoEntrega());
        emprendimiento.setWhatsapp(solicitud.getWhatsapp());
        emprendimiento.setInstagram(solicitud.getInstagram());
        emprendimiento.setTiktok(solicitud.getTiktok());
        emprendimiento.setAbierto(false);
        emprendimientoRepository.save(emprendimiento);
    }
    return solicitudEmprendedorRepository.save(solicitud);
}
```

**6. Relaciones que se usan** — entidades

```java
// SolicitudEmprendedor.java   (muchas solicitudes → 1 usuario)
@ManyToOne(fetch = FetchType.LAZY, optional = false)
@JoinColumn(name = "usuario_id", nullable = false)
private Usuario usuario;

// Emprendimiento.java   (1 usuario ↔ 1 emprendimiento)
@OneToOne(fetch = FetchType.LAZY, optional = false)
@JoinColumn(name = "usuario_id", nullable = false, unique = true)
private Usuario usuario;
```

**7. SQL que ejecuta Hibernate (aproximado)**

```
UPDATE usuarios SET rol='emprendedor', estado_solicitud='aprobada' WHERE id=?
SELECT ... FROM emprendimientos WHERE usuario_id=?
INSERT INTO emprendimientos (usuario_id, nombre, descripcion, categoria, ...) VALUES (...)
UPDATE solicitudes_emprendedor SET estado='aprobada', motivo=NULL WHERE id=?
```

**8. El comprador pasa a su panel** — `auth-nav.js` (corre en cada página)

```javascript
const actualizado = await refrescarUsuarioSesion();      // GET /api/usuarios/{id}
if (actualizado && actualizado.rol !== usuario.rol) {
  protegerPaginaSiCorresponde(actualizado);               // rol "emprendedor" → dash-emprendedor.html
  actualizarZonaSesion(actualizado);
  actualizarEnlaceMiCuenta(actualizado);
}
```

Y `dash-emprendedor.js` carga el emprendimiento recién creado:

```javascript
emprendimiento = await obtenerEmprendimientoDeBD(usuarioActivo.id);   // GET /api/emprendimientos/usuario/{id}
productos = await obtenerProductosDeBD(emprendimiento.id);            // GET /api/productos/emprendimiento/{id}
```

### Archivos que intervienen
`solicitud-emprendedor.html/.js` · `dash-admin.html/.js` · `dash-usuario.js` · `dash-emprendedor.js` · `auth-nav.js` · `api.js` · `storage.js` · `SolicitudEmprendedorController.java` · `EmprendimientoController.java` · `SolicitudEmprendedorService.java` · `SolicitudEmprendedorRepository.java` · `UsuarioRepository.java` · `EmprendimientoRepository.java` · `SolicitudEmprendedor.java` · `Usuario.java` · `Emprendimiento.java` · tablas **solicitudes_emprendedor**, **usuarios**, **emprendimientos**

---

## 3. Flujo: Reserva de un producto

### Resumen

| Aspecto | Detalle |
|---|---|
| Clic | **"Ver y reservar"** en una tarjeta de `catalogo.html` → modal → **"Confirmar reserva"** (`btnConfirmarReserva`) |
| JavaScript | `catalogo.js` → `cargarCatalogo()`, `abrirModalProducto()`, evento del botón; `storage.js` → `crearReserva()`; `api.js` |
| Datos | `{ comprador: { id }, producto: { id }, cantidad }`. El precio **no** se envía: lo calcula el backend |
| Petición | `POST /api/reservas` |
| Endpoint | `ReservaController.reservar()` |
| Método | `ReservaService.reservar()` (`@Transactional`) |
| Validaciones | **Frontend:** botón deshabilitado si no hay sesión de comprador, sin stock o negocio cerrado; cantidad entre 1 y el stock. **Backend (409 con mensaje):** solo compradores, cantidad ≥ 1, producto visible, negocio abierto, stock suficiente |
| Repositorios | `UsuarioRepository.findById`, `ProductoRepository.findById/save/existsByEmprendimiento_IdAndStockGreaterThan`, `EmprendimientoRepository.save`, `ReservaRepository.save` |
| Entidades | `Reserva` → `Usuario` (comprador) y → `Producto`; `Producto` → `Emprendimiento` |
| Tablas | UPDATE `productos` (stock) · INSERT `reservas` · UPDATE `emprendimientos` (`abierto = false`) **solo si se vendió la última unidad del negocio** |
| Pantalla | 201 → toast verde "Reservaste…", el catálogo se recarga con el stock nuevo. 409 → toast rojo con el motivo exacto |

### Paso a paso

**1. El catálogo viene de la BD** — `catalogo.js`

```javascript
async function cargarCatalogo() {
  try {
    catalogo = await obtenerCatalogoCompleto();   // GET /api/productos/catalogo
  } catch (error) {
    console.error("No se pudo cargar el catálogo:", error);
    catalogo = [];
  }
}
```

En el modal, el botón se habilita solo si se puede reservar:

```javascript
const puedeReservar = sesionActiva && usuarioComprador && producto.stock > 0 && producto.abierto !== false;
```

**2. Clic en "Confirmar reserva"** — `catalogo.js`

```javascript
btnConfirmarReserva.addEventListener("click", async () => {
  const cantidad = Math.max(1, parseInt(modalCantidad.value || "1", 10));
  const usuarioActivo = obtenerUsuarioSesion();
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
```

**3. Preparar los datos** — `storage.js`

```javascript
function crearReserva(usuarioId, productoId, cantidad) {
  return llamarApi("POST", "/reservas", {
    comprador: { id: usuarioId },
    producto: { id: productoId },
    cantidad: cantidad
  });
}
```

**4. Petición**

```
POST /api/reservas
{ "comprador": { "id": 7 }, "producto": { "id": 15 }, "cantidad": 2 }
```

**5. Controller** — `ReservaController.java`

```java
@PostMapping
public ResponseEntity<?> reservar(@RequestBody Reserva reserva) {
    try {
        return ResponseEntity.status(HttpStatus.CREATED).body(reservaService.reservar(reserva));
    } catch (IllegalStateException e) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("mensaje", e.getMessage()));
    }
}
```

**6. Service: reglas de negocio + stock + reserva** — `ReservaService.java`

```java
@Transactional
public Reserva reservar(Reserva datos) {
    Usuario comprador = usuarioRepository.findById(datos.getComprador().getId()).orElseThrow(...);
    Producto producto = productoRepository.findById(datos.getProducto().getId()).orElseThrow(...);
    Emprendimiento emprendimiento = producto.getEmprendimiento();
    Integer cantidad = datos.getCantidad();

    if (!"comprador".equals(comprador.getRol()))
        throw new IllegalStateException("Solo las cuentas de comprador pueden reservar.");
    if (cantidad == null || cantidad < 1)
        throw new IllegalStateException("La cantidad debe ser al menos 1.");
    if (!Boolean.TRUE.equals(producto.getVisibleEnCatalogo()))
        throw new IllegalStateException("Este producto ya no está disponible.");
    if (!Boolean.TRUE.equals(emprendimiento.getAbierto()))
        throw new IllegalStateException("El emprendimiento está cerrado en este momento.");
    if (producto.getStock() < cantidad)
        throw new IllegalStateException("Ya no hay stock suficiente para esa cantidad (quedan " + producto.getStock() + ").");

    producto.setStock(producto.getStock() - cantidad);
    productoRepository.save(producto);

    // Sin stock en ningún producto → el negocio se cierra
    if (!productoRepository.existsByEmprendimiento_IdAndStockGreaterThan(emprendimiento.getId(), 0)) {
        emprendimiento.setAbierto(false);
        emprendimientoRepository.save(emprendimiento);
    }

    Reserva reserva = new Reserva();
    reserva.setComprador(comprador);
    reserva.setProducto(producto);
    reserva.setCantidad(cantidad);
    reserva.setPrecioUnitario(producto.getPrecio());
    reserva.setTotal(producto.getPrecio().multiply(BigDecimal.valueOf(cantidad)));
    reserva.setPuntoEntrega(puntoDeEntregaActual(emprendimiento));
    reserva.setEstado("Confirmada");
    reserva.setCreadaEn(LocalDateTime.now());
    return reservaRepository.save(reserva);
}
```

**7. Relaciones** — `Reserva.java` y `Producto.java`

```java
// Reserva.java
@JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
@ManyToOne(fetch = FetchType.LAZY, optional = false)
@JoinColumn(name = "usuario_id", nullable = false)
private Usuario comprador;

@JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
@ManyToOne(fetch = FetchType.LAZY, optional = false)
@JoinColumn(name = "producto_id", nullable = false)
private Producto producto;

// Producto.java
@ManyToOne(fetch = FetchType.LAZY, optional = false)
@JoinColumn(name = "emprendimiento_id", nullable = false)
private Emprendimiento emprendimiento;
```

**8. Respuesta** — `201` con la reserva en forma "plana" (los métodos `getNombreProducto()`, `getNombreEmprendimiento()`… de `Reserva` se envían como campos; sin fotos ni password):

```
{ "id": 30, "cantidad": 2, "precioUnitario": 4.5, "total": 9.0, "estado": "Confirmada",
  "puntoEntrega": "Pabellón B · mesa 3", "nombreProducto": "Jugo de fresa",
  "nombreEmprendimiento": "Jugos Maribel", "nombreComprador": "Roberto", ... }
```

Error de ejemplo: `409 { "mensaje": "Ya no hay stock suficiente para esa cantidad (quedan 3)." }` → se muestra en el toast rojo.

### Archivos que intervienen
`catalogo.html` · `catalogo.js` · `api.js` · `storage.js` · `ReservaController.java` · `ReservaService.java` · `ReservaRepository.java` · `ProductoRepository.java` · `UsuarioRepository.java` · `EmprendimientoRepository.java` · `Reserva.java` · `Producto.java` · `Emprendimiento.java` · `Usuario.java` · tablas **reservas**, **productos**, **emprendimientos**

---

## 4. Flujo: Cambio de estado hasta la entrega

`Confirmada` → **"Marcar en punto de recojo"** → `En el punto de recojo` → **"Marcar como entregada"** → `Entregada`
(desde `Confirmada` o `En el punto de recojo` también se puede **Cancelar**, y eso devuelve el stock).

### Resumen

| Aspecto | Detalle |
|---|---|
| Clic | En `dash-emprendedor.html`, pestaña **Pedidos**: botón **"Marcar en punto de recojo"**, luego **"Marcar como entregada"** (o **Cancelar**) |
| JavaScript | `dash-emprendedor.js` → `renderPedidos()` (dibuja los botones), `cambiarEstadoPedido()`, `recargarProductos()`; `storage.js` → `actualizarEstadoReserva()`, `obtenerReservasDeEmprendedor()` |
| Datos | `{ estado: "En el punto de recojo" }` (o `"Entregada"` / `"Cancelada"`) + el id en la URL |
| Petición | `PUT /api/reservas/{id}/estado` |
| Endpoint | `ReservaController.cambiarEstado()` |
| Método | `ReservaService.cambiarEstado()` (`@Transactional`) |
| Validaciones | **Frontend:** solo se muestra el botón del siguiente estado; Cancelar pide confirmación; Entregada/Cancelada no muestran botones. **Backend:** solo transiciones válidas, si no 409 "No se puede pasar de … a …" |
| Repositorios | `ReservaRepository.findById/save`; `ProductoRepository.save` (solo al cancelar) |
| Entidades | `Reserva` → `Producto` |
| Tablas | UPDATE `reservas` (estado) · UPDATE `productos` (stock + cantidad) solo al cancelar |
| Pantalla | Se recarga la tabla de Pedidos con el nuevo estado; el comprador lo ve en **Mis reservas** (`dash-usuario.js`) con un puntito de color |

### Paso a paso

**1. La tabla de Pedidos y el botón del siguiente estado** — `dash-emprendedor.js`

```javascript
const SIGUIENTE_ESTADO = {
  "Confirmada": "En el punto de recojo",
  "En el punto de recojo": "Entregada"
};

async function renderPedidos() {
  let pedidos = await obtenerReservasDeEmprendedor(emprendimiento.id);   // GET /api/reservas/emprendimiento/{id}
  ...
  const siguiente = SIGUIENTE_ESTADO[r.estado];
  // <button class="btn-avanzar-estado" data-id="${r.id}" data-siguiente="${siguiente}">
  ...
}

pedidosTablaBody.querySelectorAll(".btn-avanzar-estado").forEach(btn => {
  btn.addEventListener("click", () => cambiarEstadoPedido(btn.dataset.id, btn.dataset.siguiente));
});
```

**2. Enviar el cambio** — `dash-emprendedor.js` y `storage.js`

```javascript
async function cambiarEstadoPedido(idReserva, nuevoEstado) {
  try {
    await actualizarEstadoReserva(idReserva, nuevoEstado);
  } catch (error) {
    alert(error.mensaje || "No se pudo cambiar el estado. ¿Está corriendo Spring Boot?");
  }
  await recargarProductos();   // vuelve a pedir productos (por el stock) y repinta Pedidos
}
```

```javascript
// storage.js
function actualizarEstadoReserva(idReserva, nuevoEstado) {
  return llamarApi("PUT", "/reservas/" + idReserva + "/estado", { estado: nuevoEstado });
}
```

**3. Petición:** `PUT /api/reservas/30/estado` con `{ "estado": "En el punto de recojo" }`

**4. Controller** — `ReservaController.java`

```java
@PutMapping("/{id}/estado")
public ResponseEntity<?> cambiarEstado(@PathVariable Long id, @RequestBody Reserva datos) {
    try {
        return ResponseEntity.ok(reservaService.cambiarEstado(id, datos.getEstado()));
    } catch (IllegalStateException e) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("mensaje", e.getMessage()));
    }
}
```

**5. Service: solo transiciones válidas** — `ReservaService.java`

```java
@Transactional
public Reserva cambiarEstado(Long id, String nuevoEstado) {
    Reserva reserva = buscarPorId(id);
    String actual = reserva.getEstado();

    boolean permitido =
            ("Confirmada".equals(actual) && ("En el punto de recojo".equals(nuevoEstado) || "Cancelada".equals(nuevoEstado)))
            || ("En el punto de recojo".equals(actual) && ("Entregada".equals(nuevoEstado) || "Cancelada".equals(nuevoEstado)));
    if (!permitido) {
        throw new IllegalStateException("No se puede pasar de \"" + actual + "\" a \"" + nuevoEstado + "\".");
    }

    if ("Cancelada".equals(nuevoEstado)) {
        Producto producto = reserva.getProducto();
        producto.setStock(producto.getStock() + reserva.getCantidad());
        productoRepository.save(producto);
    }

    reserva.setEstado(nuevoEstado);
    return reservaRepository.save(reserva);
}
```

**6. Tabla de transiciones**

| Estado actual | Puede pasar a | Efecto extra |
|---|---|---|
| Confirmada | En el punto de recojo · Cancelada | Cancelada devuelve el stock |
| En el punto de recojo | Entregada · Cancelada | Cancelada devuelve el stock |
| Entregada | — (final) | — |
| Cancelada | — (final) | — |

**7. Lo que ve el comprador** — `dash-usuario.js`

```javascript
async function renderReservas() {
  ...
  reservas = await obtenerReservasDe(usuario.id);   // GET /api/reservas/comprador/{id}
  ...
}
```

Cada reserva se muestra con su estado y un puntito de color (coral Confirmada, amarillo En el punto de recojo, verde Entregada, rojo Cancelada).

### Archivos que intervienen
`dash-emprendedor.html` · `dash-emprendedor.js` · `dash-usuario.js` · `api.js` · `storage.js` · `ReservaController.java` · `ReservaService.java` · `ReservaRepository.java` · `ProductoRepository.java` · `Reserva.java` · `Producto.java` · tablas **reservas**, **productos**

---

## 5. Resumen: archivos por flujo

| Archivo | Registro | Aprobación | Reserva | Estado |
|---|---|---|---|---|
| `api.js` | ✔ | ✔ | ✔ | ✔ |
| `storage.js` | ✔ | ✔ | ✔ | ✔ |
| `auth-nav.js` | ✔ | ✔ | ✔ | ✔ |
| `registro.html` / `registro.js` | ✔ | | | |
| `solicitud-emprendedor.html` / `.js` | | ✔ | | |
| `dash-admin.html` / `.js` | | ✔ | | |
| `catalogo.html` / `catalogo.js` | | | ✔ | |
| `dash-emprendedor.html` / `.js` | | ✔ | | ✔ |
| `dash-usuario.html` / `.js` | ✔ | ✔ | ✔ | ✔ |
| `CorsConfig.java` | ✔ | ✔ | ✔ | ✔ |
| `AuthController` + `UsuarioService` | ✔ | | | |
| `SolicitudEmprendedorController` + `Service` | | ✔ | | |
| `ReservaController` + `ReservaService` | | | ✔ | ✔ |
| `UsuarioRepository` | ✔ | ✔ | ✔ | |
| `SolicitudEmprendedorRepository` | | ✔ | | |
| `EmprendimientoRepository` | | ✔ | ✔ | |
| `ProductoRepository` | | | ✔ | ✔ |
| `ReservaRepository` | | | ✔ | ✔ |
| Tabla `usuarios` | INSERT | UPDATE | — | — |
| Tabla `solicitudes_emprendedor` | — | INSERT + UPDATE | — | — |
| Tabla `emprendimientos` | — | INSERT | UPDATE (si se agota) | — |
| Tabla `productos` | — | — | UPDATE (stock) | UPDATE (al cancelar) |
| Tabla `reservas` | — | — | INSERT | UPDATE |
