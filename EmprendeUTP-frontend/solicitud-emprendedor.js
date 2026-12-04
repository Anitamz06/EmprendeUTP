document.addEventListener("DOMContentLoaded", async () => {

  const usuarioActivo = obtenerUsuarioSesion();
  if (!usuarioActivo) return;

  const vistaSolicitudExistente = document.getElementById("vistaSolicitudExistente");
  const vistaFormulario = document.getElementById("vistaFormulario");

  // Se pregunta a la BD por la última solicitud de este usuario (null si no tiene).
  let solicitudActiva = null;
  try {
    solicitudActiva = await obtenerUltimaSolicitudDe(usuarioActivo.id);
  } catch (error) {
    console.error("No se pudo consultar la solicitud:", error);
  }

  if (solicitudActiva && solicitudActiva.estado === "pendiente") {
    mostrarEstadoExistente({
      icono: "bi-hourglass-split",
      claseIcono: "bg-warning-subtle text-warning-emphasis",
      titulo: "Tu solicitud está en revisión",
      texto: "Enviaste tu solicitud para \"" + solicitudActiva.nombreEmprendimiento + "\". Un administrador la revisará pronto, verás el resultado aquí mismo."
    });
    return;
  }

  if (solicitudActiva && solicitudActiva.estado === "rechazada") {
    mostrarEstadoExistente({
      icono: "bi-x-circle",
      claseIcono: "bg-danger-subtle text-danger-emphasis",
      titulo: "Tu solicitud anterior fue rechazada",
      texto: "Motivo: " + (solicitudActiva.motivo || "No se indicó un motivo") + ". Puedes enviar una nueva solicitud corrigiendo lo que falló."
    });

    const btnReintentar = document.createElement("button");
    btnReintentar.type = "button";
    btnReintentar.className = "btn btn-primary rounded-pill px-4 mx-auto mt-2";
    btnReintentar.textContent = "Enviar nueva solicitud";
    btnReintentar.addEventListener("click", () => {
      vistaSolicitudExistente.classList.add("d-none");
      vistaFormulario.classList.remove("d-none");
    });
    document.querySelector("#vistaSolicitudExistente .card").appendChild(btnReintentar);
    return;
  }

  inicializarFormulario();

  function mostrarEstadoExistente({ icono, claseIcono, titulo, texto }) {
    vistaFormulario.classList.add("d-none");
    vistaSolicitudExistente.classList.remove("d-none");

    const iconoEl = document.getElementById("iconoEstadoSolicitud");
    iconoEl.className = "d-inline-flex align-items-center justify-content-center rounded-circle mx-auto mb-3 " + claseIcono;
    iconoEl.style.width = "56px";
    iconoEl.style.height = "56px";
    iconoEl.querySelector("i").className = "fs-4 " + icono;

    document.getElementById("tituloEstadoSolicitud").textContent = titulo;
    document.getElementById("textoEstadoSolicitud").textContent = texto;
  }

  function inicializarFormulario() {
    const form = document.getElementById("formSolicitud");
    const nombreEmprendimiento = document.getElementById("nombreEmprendimiento");
    const categoria = document.getElementById("categoria");
    const descripcion = document.getElementById("descripcion");
    const puntoEntrega = document.getElementById("puntoEntrega");
    const whatsapp = document.getElementById("whatsapp");
    const instagram = document.getElementById("instagram");
    const tiktok = document.getElementById("tiktok");
    const veridico = document.getElementById("veridico");

    const PATRON_WHATSAPP = /^9[0-9]{2}\s?[0-9]{3}\s?[0-9]{3}$/;

    form.addEventListener("submit", (evento) => {
      evento.preventDefault();

      const nombreValido = validarTexto(nombreEmprendimiento, 3, "Ingresa el nombre de tu emprendimiento.");
      const categoriaValida = validarSelect(categoria, "Elige una categoría.");
      const descripcionValida = validarTexto(descripcion, 15, "Cuéntanos un poco más, mínimo 15 caracteres.");
      const puntoEntregaValido = validarSelect(puntoEntrega, "Elige un punto de entrega.");
      const whatsappValido = validarPatron(whatsapp, PATRON_WHATSAPP, "Ingresa un número válido, ej: 987 654 321");
      const veridicoValido = validarCheckbox(veridico, "Debes confirmar que la información es verídica.");

      if (!(nombreValido && categoriaValida && descripcionValida && puntoEntregaValido && whatsappValido && veridicoValido)) {
        return;
      }

      enviarSolicitud();
    });

    async function enviarSolicitud() {
      // Estado y fecha los pone el backend
      const solicitud = {
        usuario: { id: usuarioActivo.id },
        nombreEmprendimiento: nombreEmprendimiento.value.trim(),
        categoria: categoria.value,
        descripcion: descripcion.value.trim(),
        puntoEntrega: puntoEntrega.value,
        whatsapp: whatsapp.value.trim(),
        // Opcionales: si los deja vacíos se guarda "" (no se valida nada).
        instagram: instagram.value.trim(),
        tiktok: tiktok.value.trim()
      };

      try {
        // await antes de cambiar de página (si no, se cancela la petición)
        await crearSolicitud(solicitud);
        window.location.href = "dash-usuario.html";
      } catch (error) {
        marcarInvalido(nombreEmprendimiento, "No se pudo enviar la solicitud. ¿Está corriendo Spring Boot?");
      }
    }

    function validarTexto(campo, minimo, mensaje) {
      const valor = campo.value.trim();
      if (valor.length < minimo) {
        marcarInvalido(campo, mensaje);
        return false;
      }
      marcarValido(campo);
      return true;
    }

    function validarSelect(campo, mensaje) {
      if (!campo.value) {
        marcarInvalido(campo, mensaje);
        return false;
      }
      marcarValido(campo);
      return true;
    }

    function validarPatron(campo, patron, mensaje) {
      if (!patron.test(campo.value.trim())) {
        marcarInvalido(campo, mensaje);
        return false;
      }
      marcarValido(campo);
      return true;
    }

    function validarCheckbox(campo, mensaje) {
      if (!campo.checked) {
        marcarInvalido(campo, mensaje);
        return false;
      }
      marcarValido(campo);
      return true;
    }

    function marcarInvalido(campo, mensaje) {
      campo.classList.add("is-invalid");
      campo.classList.remove("is-valid");
      const feedback = obtenerFeedback(campo);
      if (feedback) {
        feedback.textContent = mensaje;
        feedback.style.display = "block";
      }
    }

    function marcarValido(campo) {
      campo.classList.remove("is-invalid");
      campo.classList.add("is-valid");
      const feedback = obtenerFeedback(campo);
      if (feedback) feedback.style.display = "none";
    }

    function obtenerFeedback(campo) {
      return document.getElementById(campo.id + "Feedback");
    }
  }
});
