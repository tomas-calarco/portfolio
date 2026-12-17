/* ==========================================================
   TASACIÓN
   Valida el formulario y abre WhatsApp con el mensaje escrito.
   No guarda ni envía datos a ningún servidor.
   ========================================================== */
(() => {
  const form = document.querySelector("#form-tasacion");
  const aviso = document.querySelector("#aviso-tasacion");
  const campos = form.elements;
  form.noValidate = true; // los errores se muestran en español, debajo de cada campo

  // Cada función devuelve el error, o "" si el dato está bien.
  const REVISAR = {
    nombre: (v) => (v ? "" : "Escribí tu nombre."),
    tipo: (v) => (v ? "" : "Elegí el tipo de propiedad."),
    zona: (v) => (v ? "" : "Elegí la zona."),
    metros: (v) => (!v || /^[1-9]\d{0,5}$/.test(v) ? "" : "Escribí solo números, por ejemplo 80."),
  };

  function revisar(nombre) {
    const campo = campos[nombre];
    const error = REVISAR[nombre](campo.value.trim());
    document.querySelector(`#error-${nombre}`).textContent = error;
    if (error) campo.setAttribute("aria-invalid", "true");
    else campo.removeAttribute("aria-invalid");
    return !error;
  }

  // Una vez marcado un error, se vuelve a revisar mientras se corrige.
  form.addEventListener("input", (e) => {
    aviso.textContent = "";
    if (e.target.hasAttribute("aria-invalid")) revisar(e.target.name);
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const conError = Object.keys(REVISAR).filter((n) => !revisar(n));
    if (conError.length) { campos[conError[0]].focus(); return; }
    const metros = campos.metros.value.trim();
    const mensaje = `Hola, soy ${campos.nombre.value.trim()}. Quiero tasar una propiedad. `
      + `Tipo: ${campos.tipo.value}. Zona: ${campos.zona.value}.`
      + (metros ? ` Superficie aproximada: ${metros} m².` : "");
    window.open(Comun.linkWhatsApp(mensaje), "_blank", "noopener");
    aviso.textContent = "Listo. Si WhatsApp no se abrió, revisá que el navegador no haya bloqueado la ventana.";
  });
})();
