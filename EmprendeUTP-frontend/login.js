document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("formLogin");
  const email = document.getElementById("email");
  const password = document.getElementById("password");
  const loginError = document.getElementById("loginError");

  const PATRON_CORREO_UTP = /^U[0-9]{6,10}@utp\.edu\.pe$/;

  form.addEventListener("submit", (evento) => {
    evento.preventDefault();
    ocultarErrorGeneral();

    const emailValido = validarEmail();
    const passwordValido = validarPassword();

    if (!(emailValido && passwordValido)) {
      return;
    }

    iniciarSesion();
  });

  function validarEmail() {
    const valor = email.value.trim();
    if (!PATRON_CORREO_UTP.test(valor)) {
      marcarInvalido(email, "Ingresa tu código institucional, ej: U24207359@utp.edu.pe");
      return false;
    }
    marcarValido(email);
    return true;
  }

  function validarPassword() {
    if (password.value === "") {
      marcarInvalido(password, "Ingresa tu contraseña.");
      return false;
    }
    marcarValido(password);
    return true;
  }

  async function iniciarSesion() {
    try {
      const resp = await llamarApi("POST", "/auth/login", {
        email: email.value.trim(),
        password: password.value
      });
      guardarToken(resp.token);
      guardarSesion(resp.usuario);
      window.location.href = destinoPorRol(resp.usuario.rol);
    } catch (error) {
      mostrarErrorGeneral(error.status === 401
        ? "Correo o contraseña incorrectos."
        : "No se pudo conectar con el servidor. ¿Está corriendo Spring Boot?");
      password.value = "";
      password.focus();
    }
  }

  function destinoPorRol(rol) {
    if (rol === "admin") return "dash-admin.html";
    if (rol === "emprendedor") return "dash-emprendedor.html";
    return "dash-usuario.html";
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

  function mostrarErrorGeneral(mensaje) {
    if (!loginError) return;
    loginError.textContent = mensaje;
    loginError.classList.remove("d-none");
  }

  function ocultarErrorGeneral() {
    if (!loginError) return;
    loginError.classList.add("d-none");
  }
});