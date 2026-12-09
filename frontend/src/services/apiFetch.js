// Reemplazo de fetch() para hablar con el backend del interno.
// Hace lo mismo que fetch, pero agrega el token JWT del usuario logueado
// y, si el backend responde 401 (token vencido o inválido), cierra la sesión.
//
// Uso: import { apiFetch } from "../../services/apiFetch";
//      apiFetch(`${apiBase}/api/pedidos`)   // igual que fetch(...)

const CLAVE_USUARIO = "user";

let avisarSesionVencida = null;
let yaAvisado = false;

/** App.jsx registra aquí qué hacer cuando la sesión vence (cerrar sesión). */
export function alVencerSesion(funcion) {
  avisarSesionVencida = funcion;
  yaAvisado = false;
}

export function obtenerToken() {
  try {
    const usuario = JSON.parse(localStorage.getItem(CLAVE_USUARIO) || "null");
    return usuario?.token || null;
  } catch {
    return null;
  }
}

/**
 * true si el usuario guardado tiene un token que todavía no vence.
 * Lee la fecha de vencimiento que viene dentro del token (campo "exp").
 */
export function sesionVigente(usuario) {
  const token = usuario?.token;
  if (!token) return false;
  try {
    const parteDatos = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const datos = JSON.parse(atob(parteDatos));
    return typeof datos.exp === "number" && datos.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

export async function apiFetch(url, opciones = {}) {
  const token = obtenerToken();
  const headers = new Headers(opciones.headers || {});
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const respuesta = await fetch(url, { ...opciones, headers });

  // Solo cerramos sesión si mandamos token y aun así dijo 401:
  // significa que el token venció o ya no es válido.
  if (respuesta.status === 401 && token && avisarSesionVencida && !yaAvisado) {
    yaAvisado = true;
    avisarSesionVencida();
  }

  return respuesta;
}
