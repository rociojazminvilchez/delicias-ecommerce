export const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function esEmailValido(email) {
  return REGEX_EMAIL.test(email.trim());
}

// Acepta dígitos, espacios, +, -, paréntesis. Entre 8 y 15 dígitos.
export function esTelefonoValido(telefono) {
  if (!/^[\d\s()+-]+$/.test(telefono)) return false;
  const digitos = telefono.replace(/\D/g, "").length;
  return digitos >= 8 && digitos <= 15;
}

// Props para unir un input con su mensaje de error (borde rojo y lectores de pantalla)
export function propsDeError(errores, campo) {
  const tieneError = Boolean(errores[campo]);
  return {
    "aria-invalid": tieneError,
    "aria-describedby": tieneError ? `error-${campo}` : undefined,
  };
}

// Después de validar, lleva la pantalla al primer campo con error y le da foco
export function enfocarPrimerError(formulario) {
  requestAnimationFrame(() => {
    const campo = formulario?.querySelector('[aria-invalid="true"]');
    if (!campo) return;
    // Si el input está oculto (como el de la imagen), se desplaza hasta su bloque
    const destino = campo.closest("fieldset, label") || campo;
    destino.scrollIntoView({ behavior: "smooth", block: "center" });
    campo.focus({ preventScroll: true });
  });
}
export function ariaDeError(id, error) {
  return {
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : undefined,
  };
}