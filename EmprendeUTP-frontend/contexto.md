# EmprendeUTP — Contexto y plan del proyecto

> Archivo vivo: se actualiza al terminar cada fase. Antes de cada sesión de trabajo,
> lee la sección **"Dónde estamos"** y continúa con la siguiente casilla sin marcar.

---

## 1. ¿Qué es EmprendeUTP?

Marketplace para el **campus UTP Chimbote**:

- **Emprendedores** (estudiantes que venden comida/bebidas) publican sus productos y ganan visibilidad.
- **Compradores** (estudiantes) ven el catálogo de todos los emprendimientos en un solo lugar y **reservan** productos para recogerlos en un punto del campus.
- **Administrador** aprueba quién puede ser emprendedor y modera los productos.

Curso: **Marcos de Desarrollo Web (100000SI57)** — 2026 Ciclo 2 Agosto.

---

## 2. Decisiones tomadas

| Tema | Decisión | Motivo |
|---|---|---|
| Backend | Spring Boot **4.1.1**, Java **21**, Maven | Es lo que ya tiene tu proyecto `D:\MARCOS DESARROLLO\EmprendeUTP` |
| IDE | IntelliJ IDEA | Lo que usas |
| Estilo de API | **REST** (`@RestController` que devuelve JSON) | Tus controladores ya están hechos así |
| Frontend | HTML + Bootstrap 5.3 + JavaScript puro, usando `fetch()` para hablar con la API. Se queda **en su propia carpeta** y se abre con **Live Server (puerto 5500)** | Así lo hace el docente (`CorsConfig` en *milcositasapp*) |
| Base de datos | **PostgreSQL** | Pedido por ti, igual que el ejemplo del docente |
| Dependencias | Web MVC, Lombok, JPA, H2 (se mantiene, como el docente), driver PostgreSQL (por agregar). Validation se agrega cuando el docente la enseñe | Lo que usan en clase |
| Alcance | **Todo** lo que ya tiene el frontend: núcleo, solicitudes de emprendedor, reservas/pedidos y extras del negocio | Elegido por ti |

### Principio del proyecto

El docente prefiere que se aplique **lo que él enseña en clase**. Antes de usar algo que no se
vio en clase (una librería, una forma de hacer las cosas), se pregunta primero. Si hay dos
formas de hacer algo, se elige la que se usó en clase.

### Thymeleaf (resuelto)

El sílabo menciona Thymeleaf, pero según lo que el docente explicó **no se va a usar**.
Queda como **Fase opcional** al final del plan, por si el docente sugiere implementarlo.

### ⚠️ Pendientes de confirmar (no asumir)

1. *(Resuelto: Thymeleaf no va; ver arriba).*
2. *(Resuelto: el frontend va aparte con Live Server + `CorsConfig`, como el docente).*
3. *(Resuelto: H2 se mantiene en el `pom.xml`, como el docente).*
4. *(Resuelto 2026-10-28: el docente aún no enseñó DTOs. Se usa lo más simple: `@JsonProperty(access = WRITE_ONLY)` en el password y `@JsonIgnoreProperties` para los campos internos de Hibernate; el frontend lee los datos anidados, ej. `p.emprendimiento.nombre`. Si el docente enseña DTOs, se cambia).*

### Patrón del docente (proyecto de referencia `D:\milcositasapp backend`)

Copiar este estilo en EmprendeUTP:

| Capa | Cómo lo hace el docente |
|---|---|
| `application.properties` | `jdbc:postgresql://localhost:5432/<bd>`, `driver-class-name=org.postgresql.Driver`, usuario `postgres`, `ddl-auto=update`, `show-sql=true` |
| `config/CorsConfig` | `WebMvcConfigurer` que permite `/api/**` desde `localhost:5500` y `127.0.0.1:5500` (GET, POST, PUT, DELETE) |
| Controller | Rutas con prefijo **`/api/...`**, inyección **por constructor** (sin `@Autowired`), `ResponseEntity` con `201 CREATED` al crear y `204 noContent` al eliminar, tiene **PUT** para actualizar |
| Service | `@Transactional` en escritura y `@Transactional(readOnly = true)` en lectura. `buscarPorId` usa `orElseThrow(() -> new RuntimeException(...))` en vez de devolver `Optional`. `actualizar` busca el registro y copia campo por campo |
| Repository | `JpaRepository` + consultas derivadas (`findByNombre`, `findByCategoriaId`) |
| Comentarios | Explica cada capa con un comentario arriba de la clase |

---

## 3. Mapa del sílabo → fases del proyecto

| Semana | Unidad | Evaluación | Fases de este plan |
|---|---|---|---|
| 1–4 | U1 Frontend / Bootstrap | APF1 (sem 4) | ✅ Frontend hecho (Fase 0 = revisión) |
| 5–8 | U2 Spring Boot, Spring Web, Thymeleaf | APF2 (sem 8) | ✅ Proyecto Spring creado con entidades y controladores |
| 9–12 | U3 JPA, Hibernate, CRUD, Spring Validator | **APF3 (sem 12)** | Fases 1 → 10 ← **estás aquí** |
| 13–18 | U4 Spring Security, JWT | PROY (sem 18) | Fases 11 → 12 (+ Fase opcional Thymeleaf) |

---

## 4. Estado actual

### 4.1 Frontend (`D:\MARCOS DESARROLLO\emprendeutp_frontend_v3`)

Todo funciona **sin backend**: los datos se guardan en `localStorage` del navegador.

| Archivo | Para qué sirve |
|---|---|
| `index.html` / `index.js` | Portada: buscador y "antojitos populares" (los más reservados) |
| `catalogo.html` / `catalogo.js` | Catálogo con filtro por categoría y búsqueda; modal para reservar |
| `login.html` / `login.js` | Login con correo `U########@utp.edu.pe` |
| `registro.html` / `registro.js` | Registro (siempre crea rol `comprador`) |
| `solicitud-emprendedor.html` / `.js` | El comprador pide ser emprendedor |
| `dash-usuario.html` / `.js` | Panel del comprador: sus reservas, estado de su solicitud y perfil |
| `dash-emprendedor.html` / `.js` | Panel del emprendedor: dashboard, productos (CRUD), stock, perfil del negocio, pedidos, abierto/cerrado con ubicación del día |
| `dash-admin.html` / `.js` | Panel del admin: métricas, solicitudes (aprobar/rechazar), productos (ocultar/mostrar) |
| `auth-nav.js` | Protege páginas según rol (`data-rol-requerido` en `<body>`) y pinta la barra de sesión |
| `storage.js` | **Única capa de datos** (lee/escribe `localStorage`). Es lo que la API va a reemplazar |
| `debug.html` / `.js` | Solo para pruebas (cambiar roles). **No va en el proyecto final** |
| `style.css`, imágenes | Estilos y logos |

### 4.2 Backend (`D:\MARCOS DESARROLLO\EmprendeUTP`)

Paquete `com.example.EmprendeUTP` con capas `model` → `repository` → `service` → `controller`.

- 5 entidades: `Usuario`, `Emprendimiento`, `Producto`, `Reserva`, `SolicitudEmprendedor`.
- 5 repositorios `JpaRepository` vacíos.
- 5 servicios con `listarTodos / buscarPorId / guardar / eliminarPorId`.
- 5 controladores REST con GET, GET/{id}, POST, DELETE.
- `application.properties` apunta a **H2 en memoria** (los datos se borran al reiniciar).
- **No tiene** todavía: driver de PostgreSQL, validaciones, PUT, endpoints específicos (login, catálogo, aprobar solicitud…).

### 4.3 Modelo de datos (relaciones)

```
usuarios 1 ──── 0..1 emprendimientos 1 ──── * productos
   │                                            │
   ├── * solicitudes_emprendedor                │
   └── * reservas (comprador) * ────────────────┘
```

---

## 5. Revisión del frontend (hallazgos)

Cosas a corregir/decidir **antes o durante** la conexión con el backend:

| # | Dónde | Hallazgo | Qué hacer |
|---|---|---|---|
| F1 | `index.html` (sección Nosotros, 2 veces) | Clase escrita `col-12.col-md-6` (con punto). Bootstrap no la reconoce, se pierde el tamaño en tablets | ✅ Corregido (2026-10-25) |
| F2 | `dash-admin.html` pestañas **Usuarios** y **Acciones** | Dicen "Próximamente" | ✅ *Usuarios*: lista de solo lectura con buscador (nombre, correo, rol, estado de solicitud). *Acciones*: eliminada (2026-10-25) |
| F3 | Toda la app | No hay forma de crear un **admin** salvo `debug.html` | El backend creará un admin de prueba al arrancar (Fase 4) |
| F4 | `catalogo.js` (confirmar reserva) | Descuenta stock **en el navegador** | En el backend esto lo hará el servicio de reservas, en una sola transacción (Fase 8) |
| F5 | `dash-emprendedor.js` | Imágenes y logos se guardan como texto base64 (hasta 1.5 MB) | En BD: columna `TEXT`. Es lo más simple; se explica en la Fase 6 |
| F6 | `registro.js` / `login.js` | La contraseña viaja y se guarda en texto plano | Normal por ahora; se cifra con BCrypt en la Fase 11 |
| F7 | `login.js` y `auth-nav.js` | `destinoPorRol()` está repetida; en `index.js` y `catalogo.js` se repiten `ICONOS_CATEGORIA`, `badgeDisponibilidad`, `textoPuntoRecojo` | Opcional: moverlas a un archivo común. No es obligatorio |
| F8 | `debug.html` | Herramienta de pruebas | Borrar al final (Fase 12) |

Valores que usa el frontend y que el backend debe respetar **exactamente**:

- **Roles:** `comprador`, `emprendedor`, `admin`
- **Estado de solicitud:** `ninguna`, `pendiente`, `aprobada`, `rechazada`
- **Estado de reserva:** `Confirmada` → `En el punto de recojo` → `Entregada` (o `Cancelada`)
- **Categorías:** `Salados`, `Dulces`, `Bebidas`
- **Puntos de entrega:** `Pabellón A`, `Pabellón B`, `Patio Central`, `Biblioteca`

---

## 6. Entidades vs. lo que necesita el frontend

| Entidad | Le falta / ajustar |
|---|---|
| `Usuario` | Que el `password` **no salga** en el JSON de respuesta |
| `Emprendimiento` | Faltan `logoUrl` (TEXT), `instagram`, `tiktok`, `ubicacionPabellon`, `ubicacionDetalle` (en el JS es `ubicacionActual: {pabellon, detalle}`). `descripcion` es obligatoria pero en el perfil es opcional. `abierto` empieza en `true` pero el frontend lo crea en `false` |
| `Producto` | Faltan `imagenUrl` (TEXT) y `visibleEnCatalogo` (boolean, por defecto `true`) |
| `Reserva` | Falta `puntoEntrega` (texto guardado **al momento** de reservar, porque la ubicación del emprendedor cambia cada día) |
| `SolicitudEmprendedor` | ✅ Tiene `instagram` y `tiktok` (opcionales, se copian al emprendimiento al aprobar). Renombrar la ruta `/solicitudEmprendedors` → `/api/solicitudes` |

**Problema técnico a resolver (Fase 2):** las relaciones son `LAZY` y los controladores devuelven la entidad directamente. Al convertirla a JSON, Jackson se encuentra con objetos "proxy" de Hibernate y falla, y además al devolver un `Producto` se arrastraría su `Emprendimiento` → `Usuario` → **password**.
**Solución elegida:** pequeñas clases **DTO** (Java `record`) que solo tienen los campos que el frontend necesita, con la misma forma que hoy tienen los objetos en `storage.js`.

---

### 6.1 Verificación campo por campo (2026-10-25)

**Coinciden ✅:** las 5 tablas corresponden a los 5 tipos de datos de `storage.js`; los nombres de campos de `Usuario` y `SolicitudEmprendedor`; los valores de texto (`comprador`, `ninguna`, `pendiente`, `Confirmada`); `fecha` de solicitud (`LocalDate` → `"2026-10-25"`, igual que el JS); `precio` (`BigDecimal` llega como número, `toFixed` funciona).

**Problemas que van a aparecer al conectar:**

| # | Problema | Dónde se rompe | Cuándo se arregla |
|---|---|---|---|
| B1 | **Los ids cambian de tipo**: en el JS son texto (`"p_lx3k9a"`), en la BD son número (`5`). `btn.dataset.id` siempre da texto `"5"`, y `p.id === "5"` es **false** si `p.id` es `5` | `catalogo.js`, `dash-emprendedor.js`, `dash-admin.js`, `storage.js` (todos los `.find(x => x.id === id)`) | Al migrar cada pantalla: convertir con `Number(id)` |
| B2 | **El frontend identifica por email, el backend por id**: productos, emprendimientos, solicitudes y reservas se guardan por `email` en el JS; en la BD se relacionan por `usuario_id` | Todo `storage.js` | La sesión guardará el `id` del usuario (Fase 3–4) |
| B3 | **`creadaEn` cambia de tipo**: en el JS es un número (`Date.now()`), `LocalDateTime` llega como texto `"2026-10-25T10:15:30"`. Restar textos da `NaN` → el orden falla; `r.creadaEn > ultimaVezVisto` da siempre false → **el aviso de pedidos nuevos nunca aparece** | `storage.js:134`, `storage.js:153`, `dash-emprendedor.js:391` | Fase 8: ordenar en el backend y comparar con `new Date(r.creadaEn).getTime()` |
| B4 | **La forma del JSON es distinta**: el catálogo espera un objeto "plano" (`p.nombreEmprendimiento`, `p.emailEmprendedor`, `p.puntoEntrega`, `p.abierto`, `p.logoEmprendimiento`, `p.ubicacionActual`); la entidad `Producto` devuelve `p.emprendimiento.nombre`… y dentro `emprendimiento.usuario.password` | `catalogo.js`, `index.js`, `dash-admin.js` | Fase 2 (pendiente #4: DTO o lo que enseñe el docente) |
| B5 | **Reserva**: el JS guarda copias (`nombreProducto`, `nombreEmprendimiento`, `categoria`, `emailComprador`, `emailEmprendedor`, `puntoEntrega`); la entidad solo tiene `comprador` y `producto`. Todo se puede sacar de las relaciones **menos `puntoEntrega`** (cambia cada día) | `dash-usuario.js`, `dash-emprendedor.js` | Fase 2 (agregar columna) |
| B6 | **`Emprendimiento.categoria` es obligatoria** en la BD, pero el emprendimiento del JS no tiene categoría (solo la solicitud) | Al crear el emprendimiento y en los datos demo | Fase 7: copiarla de la solicitud aprobada; datos demo con categoría |
| B7 | **`horarioTexto` admite 100 caracteres** en la BD y el `<textarea>` del perfil no tiene límite → error al guardar un horario largo | `dash-emprendedor.html` (`perfilHorario`) | Fase 2/6: `maxlength="100"` en el HTML (o columna más grande) |
| B8 | Campos que el JS usa y la BD no tiene: `Producto.imagenUrl`, `Producto.visibleEnCatalogo`, `Emprendimiento.logoUrl`, `instagram`, `tiktok`, `ubicacionActual` | Ver tabla de arriba | Fase 2 |
| B9 | `Emprendimiento.abierto` empieza en `true` en la BD y en `false` en el JS | Negocio recién aprobado aparece abierto | Fase 2 |

| B10 | `Reserva.estado` tenía `length = 20`, pero `"En el punto de recojo"` tiene 21 caracteres → error al avanzar el pedido | `Reserva.java` | — |

| B11 | **Los valores por defecto de las entidades se ignoraban.** Spring Boot 4 (Jackson 3) convierte el JSON usando el constructor con todos los campos (`@AllArgsConstructor`): lo que no viene en el JSON llega `null`, y `rol = "comprador"`, `estado = "pendiente"`, etc. se pierden → error 500 `not-null property ... rol` al crear un usuario sin rol. El ejemplo del docente no lo muestra porque `Cliente` no tiene valores por defecto | Las 5 entidades | — |

> **Ojo con `PUT`:** `@PrePersist` solo actúa al **crear**. Al actualizar, `actualizar` copia lo que llega; si el JSON no trae un campo obligatorio (ej. `rol`), llega `null` y la BD lo rechaza. El frontend debe enviar el objeto completo en los `PUT`.

**B4 visto en la práctica (2026-10-25):** `GET /api/productos` funciona, pero cada producto trae anidado su emprendimiento → usuario **con el `password`** y un campo extra `"hibernateLazyInitializer":{}`. Sigue pendiente de cómo lo enseñe el docente.

#### Estado de las correcciones (2026-10-25)

| # | Estado | Qué se cambió |
|---|---|---|
| B1 | ✅ Corregido | `storage.js`: nueva función `mismoId(a, b)`; los 14 `.find(x => x.id === id)` de `storage.js`, `catalogo.js`, `dash-admin.js` y `dash-emprendedor.js` la usan |
| B2 | ⏳ Pendiente | Se hace al conectar cada pantalla (Fases 3–8) |
| B3 | ✅ Corregido | `storage.js`: nueva función `aMilisegundos(fecha)`; usada al ordenar reservas y en el aviso de pedidos nuevos (`dash-emprendedor.js`) |
| B4 | ✅ Corregido (2026-10-28) | `@JsonProperty(access = WRITE_ONLY)` en `Usuario.password` y `@JsonIgnoreProperties({"hibernateLazyInitializer","handler"})` en las 5 entidades. El frontend leerá los datos anidados (ej. `p.emprendimiento.nombre`) |
| B5 | ✅ Corregido | `Reserva.java`: columna `puntoEntrega` |
| B6 | ✅ Corregido | Los 3 emprendimientos demo (`storage.js`) y el que se crea al entrar al panel (`dash-emprendedor.js`) ya tienen `categoria` |
| B7 | ✅ Corregido | `maxlength` en los formularios igual al `length` de cada columna (`dash-emprendedor.html`, `solicitud-emprendedor.html`, `registro.html`, `dash-admin.html`) |
| B8 | ✅ Corregido | `Producto.java`: `imagenUrl`, `visibleEnCatalogo`. `Emprendimiento.java`: `logoUrl`, `instagram`, `tiktok`, `ubicacionPabellon`, `ubicacionDetalle` |
| B9 | ✅ Corregido | `Emprendimiento.abierto` empieza en `false` |
| B10 | ✅ Corregido | `Reserva.estado` pasa a `length = 30` |
| B11 | ✅ Corregido | Método `@PrePersist asignarValoresPorDefecto()` en las 5 entidades |

**Se quedan solo en el navegador (no van a la BD):** la sesión (`emprendeutp_sesion`) hasta la Fase 11 y la "última vez que vi pedidos" (`emprendeutp_pedidos_vistos_…`), que es una preferencia de cada navegador.

## 7. Diseño de la API (objetivo)

Todas las rutas empiezan con `/api`.

| Método | Ruta | Quién | Para qué | Reemplaza en `storage.js` |
|---|---|---|---|---|
| POST | `/api/auth/registro` | público | Crear cuenta comprador | `guardarUsuarios` |
| POST | `/api/auth/login` | público | Validar correo y contraseña | `buscarUsuarioPorEmail` |
| GET | `/api/catalogo` | público | Productos visibles + datos del emprendimiento | `obtenerCatalogoCompleto` |
| GET | `/api/catalogo/populares` | público | Top 4 más reservados | conteo en `index.js` |
| GET / PUT | `/api/emprendimientos/mio` | emprendedor | Ver / editar perfil del negocio | `obtener/guardarEmprendimientoDe` |
| PUT | `/api/emprendimientos/mio/estado` | emprendedor | Abrir (con ubicación) / cerrar | switch abierto |
| GET / POST | `/api/productos/mios` | emprendedor | Listar / crear mis productos | `obtener/guardarProductosDe` |
| PUT / DELETE | `/api/productos/{id}` | emprendedor | Editar / eliminar producto | ídem |
| PUT | `/api/productos/{id}/stock` | emprendedor | Cambiar stock | pestaña Stock |
| POST | `/api/solicitudes` | comprador | Enviar solicitud | `crearSolicitud` |
| GET | `/api/solicitudes/mia` | comprador | Ver mi última solicitud | `obtenerSolicitudActivaDe` |
| GET | `/api/solicitudes?estado=pendiente` | admin | Listar solicitudes | `obtenerSolicitudes` |
| PUT | `/api/solicitudes/{id}/aprobar` | admin | Aprobar: rol → emprendedor y crea su emprendimiento | `ascenderUsuarioAEmprendedor` |
| PUT | `/api/solicitudes/{id}/rechazar` | admin | Rechazar con motivo | `actualizarSolicitud` |
| POST | `/api/reservas` | comprador | Reservar (valida y descuenta stock) | `crearReserva` |
| GET | `/api/reservas/mias` | comprador | Mis reservas | `obtenerReservasDe` |
| GET | `/api/reservas/pedidos` | emprendedor | Reservas de mis productos | `obtenerReservasDeEmprendedor` |
| PUT | `/api/reservas/{id}/estado` | emprendedor | Avanzar / cancelar | `actualizarEstadoReserva` |
| GET | `/api/admin/metricas` | admin | Números del dashboard | cálculos en `dash-admin.js` |
| GET | `/api/admin/productos` | admin | Todos los productos (visibles y ocultos) | `obtenerTodosLosProductosParaAdmin` |
| PUT | `/api/admin/productos/{id}/visibilidad` | admin | Ocultar / mostrar | `actualizarVisibilidadProducto` |
| GET | `/api/admin/usuarios` | admin | Lista de usuarios (si se hace F2) | — |

> Hasta la Fase 11 (Security), el frontend enviará el **id del usuario en sesión** en un header
> `X-Usuario-Id` para que el backend sepa quién hace la petición. Es temporal y **no es seguro**;
> sirve para avanzar y luego se reemplaza por JWT.

---

## 7.1 Revisión contra la rúbrica APF3 (2026-10-29)

| # | Criterio (puntos) | Estado | Evidencia en el proyecto | Falta para EXCELENTE |
|---|---|---|---|---|
| 1 | PostgreSQL y configuración (5) | ✅ Cumple | `pom.xml` con `spring-boot-starter-data-jpa`, `spring-boot-starter-webmvc`, `postgresql`, `lombok`; `application.properties` con URL/usuario/driver/`ddl-auto=update`/`show-sql`; datos reales guardados y leídos (usuarios, productos, reservas) | Preparar la demo: crear un dato en la app y mostrarlo en pgAdmin |
| 2 | Capas + JPA/Hibernate + CORS (5) | ✅ Cumple | `model` (5 entidades), `repository` (5, con consultas derivadas), `service` (5, lógica y `@Transactional`), `controller` (6); relaciones `@OneToOne` (Usuario–Emprendimiento) y `@ManyToOne` (Producto→Emprendimiento, Reserva→Producto/Usuario, Solicitud→Usuario); `config/CorsConfig.java` funcionando con Live Server | Saber explicar el recorrido Controller → Service → Repository → BD con un ejemplo (reservar) |
| 3 | Reglas de negocio + CRUD + validación (4) | ✅ Cumple (texto literal de la rúbrica: "validación de datos, restricciones y relaciones"; **no exige Spring Validator**) | CRUD completo; reglas propias (stock, negocio abierto, solo compradores reservan, estados en orden, cancelar devuelve stock, aprobar crea emprendimiento en transacción, no borrar producto con reservas, cierre automático sin stock); validación de datos en los formularios (registro, login, solicitud, producto, stock); restricciones en la BD (`nullable`, `unique`, `length`); relaciones entre entidades | Punto débil (opcional): los formularios validan en el navegador, pero el backend acepta precio/stock negativos o un correo con otro formato si se envían directo con Postman. El sílabo (semana 11) enseña Spring Validator, así que el docente podría preguntarlo en la defensa |
| 4 | Frontend integrado (3) | ⚠️ Revisar nombres | Bootstrap responsivo, todas las pantallas consumen la API (`api.js` + `fetch`) y los cambios se ven en PostgreSQL | La rúbrica nombra `index.html`, `registro.html`, `formulario.html`, `CRUD.html`, `styles.css`, `script.js`. Hay `index.html` y `registro.html`; los demás tienen otros nombres (`solicitud-emprendedor.html`, `dash-emprendedor.html`, `style.css`, varios `.js`). **Confirmar con el docente** si los nombres son obligatorios |
| 5 | Dominio y defensa (3) | ⏳ Preparar | — | Guía de defensa: qué hace cada capa, dónde están las validaciones, por qué cada tecnología, preguntas probables |

**Antes de presentar:** borrar o no mostrar `debug.html` (dice "Solo para pruebas"), reiniciar Spring y Live Server, y tener datos de ejemplo cargados.

---

## 8. Plan por fases

Cada fase indica: **archivos**, **qué aprendes** y **cómo probarla**. No pases a la siguiente sin probar.

### Fase 0 — Revisión del frontend ✅ (2026-10-25)
- [x] Corregir F1 (`col-12.col-md-6` → `col-12 col-md-6`).
- [x] F2: pestaña *Usuarios* con lista de solo lectura; pestaña *Acciones* eliminada.
- [x] Recorrer los flujos con Live Server: registro → solicitud → (rol admin con `debug.html`) aprobar → panel emprendedor → producto → reserva → avanzar estado.
- **Probar:** todo el flujo funciona sin errores en la consola (F12).

### Fase 1 — Conectar PostgreSQL ✅ (2026-10-25)
> Igual que el ejemplo del docente (`milcositasapp`).

- [x] Crear la base `emprendeutp` en pgAdmin (usuario `postgres`).
- [x] `pom.xml`: agregar `org.postgresql:postgresql` con scope `runtime`, debajo de H2 (H2 se queda). Recargar Maven en IntelliJ.
- [x] `application.properties`: reemplazar el bloque de H2 por el de PostgreSQL (URL, `driver-class-name`, usuario, tu clave, `ddl-auto=update`, `show-sql=true`).
- [x] Crear `config/CorsConfig.java` igual al del docente (permite Live Server en el puerto 5500).
- [x] Ejecutar y ver en pgAdmin que Hibernate creó las 5 tablas.
- **Lecciones:** (1) el `username` de PostgreSQL es `postgres`, no `sa` (ese era de H2). (2) Después de cambiar el `pom.xml` hay que **recargar Maven** en IntelliJ; si no, sale `Cannot load driver class: org.postgresql.Driver`.
- **Comprobado:** `GET /usuarios`, `/emprendimientos`, `/productos`, `/reservas`, `/solicitudEmprendedors` responden `[]` (HTTP 200) desde PostgreSQL.
- **Aprendes:** datasource, driver JDBC, cómo Hibernate genera tablas desde `@Entity`.
- **Probar:** la app arranca sin errores y las tablas aparecen en pgAdmin.

### Fase 2 — Ajustar entidades y alinear con el estilo del docente ✅ (salvo validaciones, que esperan al docente)
- [x] Controllers: prefijo `/api/...`, inyección por constructor, `ResponseEntity` (201/204), `PUT` — las 5 entidades (Solicitud en `/api/solicitudes`).
- [x] Services: `@Transactional`, `buscarPorId` con `orElseThrow`, `actualizar` — las 5 entidades. Reserva solo actualiza `estado`; Solicitud solo `estado` y `motivo`.
- [x] `@PrePersist` en las 5 entidades para los valores por defecto (ver B11).
- [x] Agregar los campos faltantes de la sección 6 (hecho al corregir B5–B10).
- [ ] Agregar `spring-boot-starter-validation` y anotaciones (`@NotBlank`, `@Email`, `@Min`, `@Size`…).
- [ ] Crear paquete `dto` con los records de respuesta (`UsuarioDTO`, `ProductoCatalogoDTO`, `ReservaDTO`…).
- [ ] Agregar consultas en repositorios (`findByEmail`, `findByUsuarioId`, `findByEmprendimientoId`, `findByEstado`…).
- **Aprendes:** relaciones JPA, query methods de Spring Data, DTO vs entidad.
- **Probar:** columnas nuevas en pgAdmin; endpoints de prueba con Postman o el navegador.

### Fase 3 — Unir frontend y backend ✅ (2026-10-25)
- [x] Abrir el frontend con Live Server (`http://127.0.0.1:5500`) con el backend corriendo en `localhost:8080`.
- [x] Crear `api.js`: una función `llamarApi(metodo, ruta, cuerpo)` con `fetch` que todas las páginas usarán.
- [x] Agregar `<script src="api.js">` en todas las páginas, **antes** de `storage.js`.
- [x] Probar `llamarApi` desde la consola del navegador (F12): GET, POST y DELETE de un usuario.
- **Aprendes:** `fetch`, `async/await`, JSON, códigos HTTP.
- **Probar:** desde Live Server, `await llamarApi("GET", "/usuarios")` en la consola devuelve la lista de PostgreSQL (sin error de CORS).
- **Lección:** el email es `unique`: repetir el POST con el mismo correo da 500 (y cada intento gasta un id, por eso los ids saltan). En la consola, cambiar el correo en cada prueba.

### Fase 4 — Registro y login ✅ (2026-10-28)
- [x] `AuthController` (`/api/auth/registro` → 201 / 409, `/api/auth/login` → 200 / 401) + `registrar` y `login` en `UsuarioService`. El registro fuerza `rol = comprador`.
- [x] Admin de prueba al arrancar: `config/DatosIniciales.java` (`CommandLineRunner`). Su correo y clave están en ese archivo. **Sin** emprendimientos de ejemplo.
- [x] Sesión: `guardarSesion(usuario)` guarda el correo como sesión + una copia del usuario con su `id` y **sin password**. Puente temporal `sincronizarUsuarioEnApi` para que aprobar/rechazar/enviar solicitud cambie el usuario en la BD (hasta la Fase 7).
- [x] `registro.js` y `login.js` usan la API; `api.js` adjunta `error.status`. `auth-nav.js` no necesitó cambios.
- **Probar:** registrarse, cerrar sesión, entrar; ver la fila nueva en `usuarios`.
- **Pendiente conocido:** la pestaña *Usuarios* y las métricas del admin leen la copia local (solo quienes entraron en ese navegador) hasta la Fase 9.

> **Orden de trabajo (cambiado el 2026-10-28):** 7 → 6 → 5 → 8 → 9, para que los datos existan cuando se necesitan: la solicitud aprobada crea el emprendimiento en la BD → el emprendedor crea productos → aparecen en el catálogo → se reservan.

### Fase 7 — Solicitudes de emprendedor ✅ (2026-10-28)
- [x] Backend: `enviar`, `ultimaDe`, `aprobar` (solicitud aprobada + usuario emprendedor + emprendimiento creado, en una sola `@Transactional`; no duplica si se aprueba dos veces) y `rechazar` en `SolicitudEmprendedorService`. Rutas: `GET /api/solicitudes/usuario/{id}/ultima` (200/204), `PUT /api/solicitudes/{id}/aprobar`, `PUT /api/solicitudes/{id}/rechazar`, `GET /api/emprendimientos/usuario/{id}` (200/204). Repos: `findFirstByUsuarioIdOrderByIdDesc`, `findByUsuarioId`.
- [x] Frontend: `storage.js` (borrado el puente `sincronizarUsuarioEnApi`; nuevas `obtenerUsuarioSesion`, `refrescarUsuarioSesion`, `obtenerSolicitudes`, `obtenerUltimaSolicitudDe`, `crearSolicitud`, `aprobarSolicitudEnBD`, `rechazarSolicitudEnBD`, `obtenerEmprendimientoDeBD`), `auth-nav.js` (refresca el usuario desde la BD en cada página), `solicitud-emprendedor.js`, `dash-usuario.js`, `dash-admin.js`, `dash-emprendedor.js` (toma su emprendimiento de la BD la primera vez) y `debug.js` (roles por API; quitado el botón de solicitud local).
- **Probar:** flujo completo comprador → admin aprueba → el usuario entra a su panel de emprendedor.
- **Nota:** el emprendedor `u24207387` fue aprobado antes de la Fase 7 (con el puente), así que **no tiene fila en `emprendimientos`**. Antes de la Fase 6 hay que darle una (reenviar y aprobar su solicitud, o crearla por la API).

### Fase 6 — Panel del emprendedor ✅ (2026-10-29)
- [x] Backend: `GET /api/productos/emprendimiento/{id}` (`findByEmprendimientoIdOrderByIdAsc`). El perfil, abrir/cerrar y la ubicación usan el `PUT /api/emprendimientos/{id}` que ya existía; los productos usan el CRUD de `/api/productos`.
- [x] Imágenes y logo como base64 en columnas `TEXT` (probado con archivos de 1.5 MB, el máximo del formulario).
- [x] `storage.js`: `datosEmprendimiento`, `crearEmprendimientoEnBD`, `actualizarEmprendimientoEnBD`, `datosProducto`, `obtenerProductosDeBD`, `crearProductoEnBD`, `actualizarProductoEnBD`, `eliminarProductoEnBD`. `dash-emprendedor.js`: Dashboard, Mis productos, Stock, Perfil y abrir/cerrar leen y guardan en la BD. `ubicacionActual {pabellon, detalle}` pasa a `ubicacionPabellon` / `ubicacionDetalle`. Si un emprendedor antiguo no tiene fila en la BD, el panel la crea con lo guardado en el navegador.
- **Probar:** crear/editar/eliminar un producto y cambiar su stock; editar el perfil con logo; abrir el negocio con ubicación y cerrarlo; recargar la página y ver que todo sigue (viene de la BD).
- **Pendiente conocido:** el catálogo y la portada todavía leen `localStorage` (Fase 5), la pestaña *Pedidos* también (Fase 8) y la pestaña *Productos* del admin (Fase 9). Los productos nuevos aparecerán en el catálogo al terminar la Fase 5.

### Fase 5 — Catálogo público ✅ (2026-10-29)
- [x] Backend: `GET /api/productos/catalogo` (`findByVisibleEnCatalogoTrueOrderByIdDesc`): productos visibles con su emprendimiento anidado. Los populares de la portada se siguen calculando en el navegador con las reservas (que pasan a la BD en la Fase 8).
- [x] `storage.js`: `obtenerCatalogoCompleto()` (async, desde la API) + `aProductoDeCatalogo()`, que convierte cada producto a la forma plana que ya usaban las páginas (`nombreEmprendimiento`, `emailEmprendedor`, `puntoEntrega`, `abierto`, `ubicacionActual`). `catalogo.js` carga la lista una vez y filtra sobre ella; `index.js` igual. **Temporal hasta la Fase 8:** al reservar, el stock se descuenta en la BD con un `PUT` y la reserva se guarda en el navegador.
- **Probar:** los productos que crean tus cuentas salen desde la BD; el filtro y la búsqueda siguen funcionando.

### Fase 8 — Reservas y pedidos ✅ (2026-10-29)
- [x] `POST /api/reservas` → `ReservaService.reservar` (`@Transactional`): valida que sea comprador, cantidad ≥ 1, producto visible, negocio abierto y stock suficiente; descuenta el stock y guarda precio, total y punto de entrega (la ubicación del día) calculados por el backend. Si una regla falla responde **409 con `{ "mensaje": "..." }`** (`IllegalStateException` atrapada en el controller); `api.js` lo deja en `error.mensaje`.
- [x] `GET /api/reservas/comprador/{id}`, `GET /api/reservas/emprendimiento/{id}`, `PUT /api/reservas/{id}/estado` (solo avanza en orden o cancela; **cancelar devuelve el stock**; solo el emprendedor cancela), `GET /api/reservas/populares` (ids de los más reservados, sin canceladas). Borrar un producto con reservas → 409 con mensaje.
- [x] `Reserva` en JSON: `comprador` y `producto` son `WRITE_ONLY` y se envían `nombreProducto`, `nombreEmprendimiento`, `nombreComprador`, etc. con métodos `getX()` (misma forma que tenía en localStorage, sin fotos: ~400 caracteres por reserva). Frontend: `storage.js` (reservas por API), `catalogo.js`, `dash-usuario.js`, `dash-emprendedor.js` (Pedidos) e `index.js` (populares).
- **Probar:** reservar, ver bajar el stock, avanzar estados y verlo en el panel del comprador.
- **Lección (Spring Data):** si la entidad tiene un método `getCompradorId()`, `findByCompradorId` se confunde y arma mal la consulta (error 500). Se usa `findByComprador_Id`: el `_` indica "entra a la relación `comprador` y usa su `id`".

### Fase 9 — Panel del administrador ← **estás aquí** (código listo; falta tu prueba en el navegador)
- [x] Sin cambios en el backend: usa `GET /api/usuarios` (sin password), `GET /api/productos` (visibles y ocultos) y `PUT /api/productos/{id}` para ocultar/mostrar (`visibleEnCatalogo`). Las métricas se calculan en el navegador con esas listas.
- [x] `dash-admin.js`: Usuarios, Productos y métricas desde la BD (`Promise.all` carga solicitudes, usuarios y productos a la vez). `storage.js`: `obtenerUsuariosDeBD` y `obtenerProductosParaAdmin` reemplazan a las funciones locales del admin. `dash-emprendedor.js`: etiqueta "Oculto por el admin" en *Mis productos*.
- **Probar:** ocultar un producto y comprobar que desaparece del catálogo.

### Fase 10 — Validaciones y errores (cierre de la unidad 3 / APF3)
- [ ] Repetir en el backend (`@NotBlank`, `@DecimalMin`, `@Min`…) las reglas del formulario de producto que hoy solo valida el navegador: foto obligatoria, nombre ≥ 3 caracteres, precio entre 0.10 y 9999.99 con máx. 2 decimales, stock entero entre 0 y 9999. (El navegador se puede saltar con Postman; el backend no.)
- [ ] `@Valid` en los `@RequestBody`, `ResponseEntity` con códigos correctos (201, 400, 404, 409).
- [ ] `@RestControllerAdvice` para devolver mensajes de error claros en JSON.
- [ ] El frontend muestra esos mensajes (en lugar de fallar en silencio).
- **Probar:** registrar un correo repetido → mensaje "El correo ya está registrado".

### Fase 11 — Spring Security + JWT (unidad 4)
- [ ] `spring-boot-starter-security`, contraseñas con BCrypt.
- [ ] Login devuelve un **token JWT**; el frontend lo envía en `Authorization: Bearer …` (reemplaza `X-Usuario-Id`).
- [ ] Reglas por rol (`/api/admin/**` solo admin, etc.).
- **Probar:** sin token → 401; comprador intentando ruta de admin → 403.

### Fase 12 — Limpieza y presentación final
- [ ] Borrar `debug.html`/`debug.js`, código que ya no se usa de `storage.js`.
- [ ] Revisar responsive en celular.
- [ ] Preparar la demo y la explicación de la arquitectura.

### Fase opcional — Thymeleaf (solo si el docente lo sugiere)
> No se hace salvo que el docente lo pida. Si lo pide, se sigue **la forma en que él lo enseñe**.

- [ ] Agregar la dependencia `spring-boot-starter-thymeleaf`.
- [ ] Mover las páginas de `static/` a `src/main/resources/templates/`.
- [ ] Crear controladores `@Controller` (no `@RestController`) que devuelvan el nombre de la plantilla y pasen datos con `Model`.
- [ ] Reemplazar las partes que hoy pinta JavaScript por atributos Thymeleaf (`th:text`, `th:each`, `th:if`, `th:href`).
- [ ] Opcional: barra de navegación y footer como fragmentos reutilizables (`th:fragment` / `th:replace`).
- **Recomendación:** empezar solo por **una** página (por ejemplo, el catálogo) para mostrarla al docente, sin rehacer todo.
- **Aprendes:** diferencia entre devolver **JSON** (REST) y devolver **HTML** generado en el servidor.

---

## 9. Dónde estamos

- **Fecha de esta versión:** 2026-10-25
- **Fase actual:** Fases 0–8 ✅ (Fase 2 salvo validaciones del backend, que van en la Fase 10). Siguiente: Fase 9.
- **Siguiente paso concreto:** Fase 9 — panel del admin desde la BD (pestaña Usuarios, métricas y ocultar/mostrar productos).

## 10. Bitácora

| Fecha | Qué se hizo |
|---|---|
| 2026-10-25 | Revisión del sílabo, del frontend v3 y del proyecto Spring. Creación de este plan. |
| 2026-10-25 | Thymeleaf no se usa; queda como Fase opcional al final. Principio: aplicar lo que enseña el docente. La Fase 1 se hará con el ejemplo del docente (zip). |
| 2026-10-25 | Revisado `D:\milcositasapp backend`: frontend aparte con Live Server + `CorsConfig`, H2 se mantiene, rutas `/api`, solo GET/POST/PUT/DELETE. Fases 1, 2 y 3 ajustadas a ese estilo. |
| 2026-10-25 | Coherencia frontend ↔ backend: corregidos B1, B3, B5–B10 (ver 6.1). Backend compila; lógica de `storage.js` probada. B2 y B4 quedan para las Fases 2–8. |
| 2026-10-25 | **Fase 1 terminada:** la app conecta a PostgreSQL (`emprendeutp`), Hibernate creó las 5 tablas y los 5 endpoints responden. |
| 2026-10-25 | Fase 0: F1 corregido en `index.html`; F2 → pestaña *Usuarios* (lista de solo lectura con buscador) en `dash-admin.html/js`, pestaña *Acciones* eliminada. |
| 2026-10-25 | Se quitan los 3 emprendimientos de ejemplo (`sembrarCatalogoDemoSiEstaVacio`); `debug.html` tiene un botón para borrar los que ya estaban guardados. Solicitud: Instagram y TikTok opcionales (frontend + `SolicitudEmprendedor.java`), copiados al emprendimiento al aprobar. Admin: botón *Revisar* abre un modal con toda la solicitud y desde ahí Aprobar o Rechazar. |
| 2026-10-25 | *Mis reservas* rediseñado: una tarjeta con filas simples (producto, emprendimiento · punto, total y estado con un puntito de color); se quitó la línea de pasos (stepper). Logo de EmprendeUTP sin círculo ni fondo (`.navbar-logo` en `style.css`). Ojo: el `logoutp.png` actual es RGB sin transparencia, hay que reemplazarlo por un PNG sin fondo con el mismo nombre. |
| 2026-10-25 | Fase 2: services y controllers de Emprendimiento, Producto, Reserva y SolicitudEmprendedor con el molde de Usuario. Encontrado y corregido B11 (valores por defecto ignorados por Jackson 3) con `@PrePersist`. Probado en una copia (puerto 8091): crear usuario → emprendimiento → producto, listar, actualizar y borrar funcionan; datos de prueba borrados. |
| 2026-10-25 | **Fase 3 terminada:** `api.js` con `llamarApi()` incluido en las 9 páginas antes de `storage.js`. GET, POST y DELETE probados desde la consola con Live Server; CORS funciona. |
| 2026-10-25 | Fase 4 (código): la usuaria escribió `AuthController`, `registrar`/`login`, `DatosIniciales`, `api.js`, `storage.js`, `registro.js` y `login.js`. Corregido: `solicitud-emprendedor.js` esperaba el cambio de página sin esperar el `fetch` (el navegador lo cancelaba) → ahora `await`. Probado en copia 8091: registro 201/409, login 200/401, registro con "rol":"admin" queda comprador, aprobar solicitud cambia el rol en la BD. |
| 2026-10-28 | Fase 4 probada por la usuaria en el navegador ✅. Orden de fases cambiado a 7 → 6 → 5 → 8 → 9. B4 resuelto sin DTOs: el password ya no sale en ninguna respuesta y desaparece `hibernateLazyInitializer`; registro, login y PUT siguen funcionando (probado en copia 8091). |
| 2026-10-28 | Fase 7 (código): solicitudes en la BD; aprobar crea el emprendimiento en la misma transacción; `auth-nav.js` refresca el rol desde la BD (al aprobar, el comprador pasa a su panel con solo recargar). Probado con el código real del frontend contra una copia (11 comprobaciones: enviar, ver la última, lista del admin sin password, aprobar, emprendimiento creado con los datos de la solicitud, refresco de rol, aprobar dos veces no duplica, rechazar con motivo, reintentar). Datos de prueba borrados. |
| 2026-10-28 | Fase 6 (código): panel del emprendedor contra la BD (perfil con logo, abrir/cerrar con ubicación, productos CRUD con imagen, stock). Probado contra una copia: 11 comprobaciones, incluidas imágenes de 1.5 MB y la creación automática del emprendimiento para emprendedores antiguos. Datos de prueba borrados. |
| 2026-10-29 | Fase 6 confirmada por la usuaria ✅. Se decide mantener `DatosIniciales.java` (crea el admin si la BD es nueva, ej. en la PC del docente). Fase 5 (código): catálogo y portada desde la BD (`GET /api/productos/catalogo`). Probado contra una copia: 8 comprobaciones (forma plana, sin password, ubicación al abrir, oculto no aparece, reserva descuenta stock en la BD). |
| 2026-10-29 | Fase 5 confirmada por la usuaria ✅. Formulario de producto con validaciones y mensajes (estilo de `registro.js`): **foto obligatoria** (al editar basta la que ya tenía; solo JPG/PNG/WEBP, máx. 1.5 MB), nombre ≥ 3, precio 0.10–9999.99 con máx. 2 decimales, stock entero 0–9999. Corregido `step="0.10"` que no dejaba poner precios como 3.55. 18/18 casos probados. La validación en el backend queda para la Fase 10. Decisión de la usuaria: se permite **stock 0 al crear** (producto agotado desde el inicio). |
| 2026-10-29 | Fase 8 (código): reservas en la BD. Decisiones de la usuaria: cancelar devuelve el stock; solo el emprendedor cancela. Encontrado y corregido un error 500 en "Mis reservas" (nombres de consulta con `_`). Probado contra una copia: 15 comprobaciones (negocio cerrado, stock, solo compradores, forma liviana sin fotos ni password, mis reservas, pedidos, populares, transiciones de estado, cancelar devuelve stock, no borrar producto con reservas). Datos de prueba borrados; los productos de la usuaria intactos. |
| 2026-10-29 | Pestaña *Stock* rediseñada (pedido de la usuaria): número editable (Enter guarda) en vez de botones + / −; estado **Disponible / No disponible** (No disponible = stock 0); "Marcar disponible" abre un modal que **obliga** a poner stock ≥ 1; escribir 0 lo deja No disponible. El switch "Abierto ahora" pasó de la barra lateral a la cabecera de Stock (derecha). En todo el panel "Agotado" pasa a llamarse "No disponible". |
| 2026-10-29 | Catálogo y portada dicen **"No disponible"** (antes "Agotado"); la portada **ya no muestra** productos sin stock (el catálogo sí, con su etiqueta). Regla nueva (decisión de la usuaria): **sin ningún producto con stock, el negocio se cierra solo** — en el panel (al cargar y al cambiar stock) y en el backend (`ReservaService.reservar`, con `existsByEmprendimiento_IdAndStockGreaterThan`) cuando se reserva la última unidad; aviso amarillo en Dashboard y Stock; no deja abrir sin stock. Cancelar devuelve stock pero no reabre (lo abre el emprendedor). Probado contra una copia (5 comprobaciones). |
| 2026-10-29 | Fase 8 confirmada (la usuaria ya hace reservas reales) ✅. Fase 9 (código): panel del admin desde la BD (usuarios, productos con ocultar/mostrar y métricas); el emprendedor ve "Oculto por el admin". Probado contra una copia: 8 comprobaciones (usuarios sin password, admin ve ocultos, ocultar lo saca del catálogo sin tocar sus datos, no se puede reservar un oculto, mostrar lo devuelve, métricas). Datos de prueba borrados. |
| 2026-10-29 | Admin → *Productos*: nueva columna **Disponibilidad** (Disponible + unidades en stock / No disponible) antes del botón de visibilidad. |
| 2026-10-29 | Admin → *Productos*: buscador (producto o emprendimiento); columna **En el catálogo** con el estado (Visible / Oculto) y columna **Acción** con botones de color distinto según la paleta (Ocultar coral suave, Mostrar verde suave: clases `.btn-ocultar` / `.btn-mostrar`); la fila se resalta al pasar el cursor y queda seleccionada al hacer clic (`.tabla-seleccionable`, `.fila-seleccionada` en `style.css`). |
| 2026-10-29 | Ajuste pedido por la usuaria: en *Productos* del admin queda **un solo botón** por producto que muestra el estado (**Visible** verde / **Oculto** coral, clases `.btn-estado-visible` / `.btn-estado-oculto`). Visible → modal *"¿Estás seguro de ocultar este producto?"* → lo oculta; Oculto → lo muestra directo. Se quitó la columna Acción. |
| 2026-10-29 | Fila seleccionada en el admin: **solo coral clarito** (sin barra ni tono más fuerte). Mismo resaltado (cursor y clic) en las tablas de **Usuarios**, **Solicitudes** y **Productos**, con una sola función `activarSeleccionDeFilas(tbody, tabla)` que recuerda la fila elegida de cada tabla. |
| 2026-10-29 | Footer único en las 8 páginas (el de registro: "Crear cuenta"), color café medio `#5A483E` (antes `#3A2E28`) con texto claro. Nombre EmprendeUTP de la barra superior con tipografía **Fredoka** (Google Fonts, clase `.marca-emprendeutp`). Revisión contra la rúbrica APF3 → sección 7.1. |
| 2026-10-29 | Criterio 3 de la rúbrica: no exige Spring Validator (sección 7.1 actualizada). Nueva **`guia-defensa.md`** según la rúbrica (dominio, cómo se llena y el CRUD de cada una de las 5 entidades, reglas, validaciones, recorrido de una petición, preguntas de rigor). **Comentarios del código acortados a una línea de guía** (55 bloques en el backend, 73 en el frontend, sin menciones a fases); verificado que solo cambiaron comentarios. |

---

## 11. Cómo trabajar cada fase

1. Me dices: *"seguimos con la Fase X"*.
2. Te explico **cada archivo**: qué hace, por qué existe y línea por línea lo importante.
3. Tú lo escribes a mano en IntelliJ / VS Code.
4. Lo probamos juntos (consola de IntelliJ, pgAdmin, F12 del navegador).
5. Marco las casillas y actualizo la sección 9 y la bitácora.
