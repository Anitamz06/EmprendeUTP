document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("formRegistro");
  const nombre = document.getElementById("nombre");
  const email = document.getElementById("email");
  const password = document.getElementById("password");
  const password2 = document.getElementById("password2");
  const terminos = document.getElementById("terminos");

  const PATRON_CORREO_UTP = /^U[0-9]{6,10}@utp\.edu\.pe$/;

  const PATRON_NOMBRE = /^[A-Za-zÁÉÍÓÚÑáéíóúñ ]+$/;

  const PATRON_PASSWORD_LETRA = /[A-Za-z]/;
  const PATRON_PASSWORD_NUMERO = /[0-9]/;
  const PATRON_PASSWORD_ESPECIAL = /[^A-Za-z0-9]/;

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

  password.addEventListener("input", () => {
    if (password2.value) validarPassword2();
  });

  nombre.addEventListener("input", () => {
    const valor = nombre.value.trim();
    if (valor !== "" && !PATRON_NOMBRE.test(valor)) {
      marcarInvalido(nombre, "Debes ingresar solo letras (sin números ni símbolos).");
    } else {
      nombre.classList.remove("is-invalid", "is-valid");
      const feedback = obtenerFeedback(nombre);
      if (feedback) feedback.style.display = "none";
    }
  });

  function validarNombre() {
    const valor = nombre.value.trim();
    if (valor.length < 3) {
      marcarInvalido(nombre, "Ingresa tu nombre y apellidos.");
      return false;
    }
    if (!PATRON_NOMBRE.test(valor)) {
      marcarInvalido(nombre, "El nombre solo puede contener letras (sin números ni símbolos).");
      return false;
    }
    marcarValido(nombre);
    return true;
  }

  function validarEmail() {
    const valor = email.value.trim();
    if (!PATRON_CORREO_UTP.test(valor)) {
      marcarInvalido(email, "Debe ser tu código institucional con 'U' mayúscula, ej: U24207359@utp.edu.pe");
      return false;
    }
    marcarValido(email);
    return true;
  }

  function validarPassword() {
    const valor = password.value;
    if (valor.length < 8) {
      marcarInvalido(password, "La contraseña debe tener mínimo 8 caracteres.");
      return false;
    }
    if (!PATRON_PASSWORD_LETRA.test(valor) || !PATRON_PASSWORD_NUMERO.test(valor) || !PATRON_PASSWORD_ESPECIAL.test(valor)) {
      marcarInvalido(password, "Debe incluir letras, números y al menos un carácter especial.");
      return false;
    }
    marcarValido(password);
    return true;
  }

  function validarPassword2() {
    if (password2.value === "" || password2.value !== password.value) {
      marcarInvalido(password2, "Las contraseñas no coinciden.");
      return false;
    }
    marcarValido(password2);
    return true;
  }

  function validarTerminos() {
    const feedback = document.getElementById("terminosFeedback");
    if (!terminos.checked) {
      terminos.classList.add("is-invalid");
      if (feedback) feedback.style.display = "block";
      return false;
    }
    terminos.classList.remove("is-invalid");
    if (feedback) feedback.style.display = "none";
    return true;
  }

  async function crearUsuario() {
    try {
      const resp = await llamarApi("POST", "/auth/registro", {
        nombre: nombre.value.trim(),
        email: email.value.trim(),
        password: password.value
      });
      guardarToken(resp.token);
      guardarSesion(resp.usuario);
      window.location.href = "dash-usuario.html";
    } catch (error) {
      if (error.status === 409) {
        marcarInvalido(email, "Ya existe una cuenta registrada con este correo.");
      } else {
        marcarInvalido(email, "No se pudo conectar con el servidor. ¿Está corriendo Spring Boot?");
      }
    }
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
});