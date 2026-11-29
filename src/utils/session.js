// Utilidades de sesión (JWT).
//
// IMPORTANTE: aquí NO se verifica la firma del token (eso solo lo puede hacer la API
// con su JWT_SECRET). Únicamente se lee la fecha de vencimiento ("exp") para no mostrar
// como activa una sesión cuyo token ya venció. La API sigue siendo la autoridad: si
// responde 401, la sesión también se cierra (ver expirarSesion).

export const EVENTO_SESION_EXPIRADA = "soleco:sesion-expirada";

function leerPayload(token) {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const relleno = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const bytes = Uint8Array.from(atob(relleno), (caracter) => caracter.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

export function tokenVigente(token) {
  if (!token) return false;

  const payload = leerPayload(token);
  if (!payload || typeof payload !== "object") return false;

  // Un token sin "exp" no vence por sí mismo: lo valida la API.
  if (payload.exp === undefined) return true;

  return typeof payload.exp === "number" && payload.exp * 1000 > Date.now();
}

export function sesionVigente() {
  return tokenVigente(localStorage.getItem("token"));
}

// Si el token guardado ya no sirve (vencido o ilegible) lo elimina.
// Devuelve true si hay una sesión vigente.
export function descartarSesionInvalida() {
  const vigente = sesionVigente();

  if (!vigente) {
    localStorage.removeItem("token");
  }

  return vigente;
}

// La API rechazó el token (HTTP 401): se descarta y se avisa a la aplicación
// para que pase a /login.
export function expirarSesion() {
  localStorage.removeItem("token");
  window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA));
}
