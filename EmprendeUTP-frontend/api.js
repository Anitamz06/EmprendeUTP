
const API_URL = "http://localhost:8080/api";
const CLAVE_TOKEN_API = "emprendeutp_token";

async function llamarApi(metodo, ruta, cuerpo) {
  const opciones = { method: metodo, headers: {} };

  const token = localStorage.getItem(CLAVE_TOKEN_API);
  if (token) {
    opciones.headers["Authorization"] = "Bearer " + token;
  }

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
    } catch (e) {
    }
    throw error;
  }

  if (respuesta.status === 204) return null;

  return respuesta.json();
}