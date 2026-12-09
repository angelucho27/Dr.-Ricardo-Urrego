const $ = s => document.querySelector(s);
const NS = "http://www.w3.org/2000/svg";

// 1. OBSERVABILIDAD: registro centralizado de eventos y errores en memoria/consola
window.RAYO_LOGS = [];
function logEvento(nivel, origen, detalle) {
  const entrada = { fecha: new Date().toISOString(), nivel, origen, detalle };
  window.RAYO_LOGS.push(entrada);
  if (window.RAYO_LOGS.length > 50) window.RAYO_LOGS.shift();
  if (nivel === "error") console.error(`[RAYO.WEB:${origen}]`, detalle);
  else if (nivel === "warn") console.warn(`[RAYO.WEB:${origen}]`, detalle);
}

// 2. ERROR BOUNDARY GLOBAL: atrapa fallos inesperados sin congelar la web
window.addEventListener("error", e => {
  logEvento("error", "global", e.message || "Error inesperado de script");
});
window.addEventListener("unhandledrejection", e => {
  logEvento("error", "promesa", String(e.reason || "Promesa rechazada"));
});

// Respaldo seguro por si config.js falla al cargar o viene incompleto
const CFG = typeof CONFIG === "object" && CONFIG !== null
  ? CONFIG
  : { whatsapp: "573001325796", estado: "Recibiendo proyectos", mostrarPrecios: false };

const LISTA_SERVICIOS = Array.isArray(SERVICIOS) && SERVICIOS.length ? SERVICIOS : [];
if (!LISTA_SERVICIOS.length) logEvento("warn", "config", "SERVICIOS llegó vacío o no cargó");

// Helper para aislar cada componente (Error Boundary por sección)
function montarSeguro(nombre, el, fn) {
  if (!el) return;
  try {
    fn(el);
  } catch (err) {
    logEvento("error", nombre, err?.message || err);
    el.innerHTML = `<div class="ventana"><p>No se pudo cargar esta demostración en este momento. Escríbenos por WhatsApp y te la mostramos en vivo.</p></div>`;
  }
}

// Aleatorio con semilla: el trazo no cambia al redimensionar
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

function trazo(el) {
  try {
    el.querySelector(":scope > svg.trazo")?.remove();
    const w = el.offsetWidth, h = el.offsetHeight;
    if (!w || !h) return;
    const r = rng(+el.dataset.seed || 42);
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "trazo"); svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    const j = n => (r() - .5) * n;
    const path = d => {
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", d); p.setAttribute("pathLength", 1); svg.append(p);
    };
    if (el.dataset.trazo === "circulo") {
      for (let i = 0; i < 6; i++) {
        const cx = w/2 + j(w*.14), cy = h/2 + j(h*.14), R = w*(.4 + r()*.07);
        let a = r()*6.28, d = "";
        for (let k = 0; k <= 22; k++, a += .25) {
          d += `${k ? "L" : "M"}${cx + Math.cos(a)*R + j(3)} ${cy + Math.sin(a)*R*.94 + j(3)}`;
        }
        path(d);
      }
    } else {
      const n = +el.dataset.capas || 3;
      [[0,4,w,4,0,1],[w-4,0,w-4,h,-1,0],[w,h-4,0,h-4,0,-1],[4,h,4,0,1,0]].forEach(([x1,y1,x2,y2,nx,ny]) => {
        for (let i = 0; i < n; i++) {
          const o = i*3.5 + j(5), a = r()*.12*(i ? 1 : .2), b = 1 - r()*.12*(i ? 1 : .2);
          const pt = t => [x1+(x2-x1)*t + nx*o + j(4), y1+(y2-y1)*t + ny*o + j(4)];
          path(`M${pt(a)}Q${pt((a+b)/2 + j(.2))} ${pt(b)}`);
        }
      });
    }
    if (!el.dataset.dibujado) { svg.classList.add("dibuja"); setTimeout(() => el.dataset.dibujado = 1, 1500); }
    el.prepend(svg);
  } catch (err) {
    logEvento("warn", "trazo", err?.message || err);
  }
}

const numeroLimpio = String(CFG.whatsapp || "").replace(/\D/g, "");
const link = msg => /^\d{10,15}$/.test(numeroLimpio)
  ? `https://wa.me/${numeroLimpio}?text=${encodeURIComponent(msg || "Hola RAYO.WEB")}` : null;

function enlazar() {
  document.querySelectorAll("[data-msg]").forEach(a => {
    const url = link(a.dataset.msg);
    a.href = url || "#";
    if (url) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.onclick = () => logEvento("info", "whatsapp_click", a.dataset.msg);
    } else {
      logEvento("warn", "whatsapp", "Número de WhatsApp inválido o vacío en CONFIG");
      a.onclick = e => {
        e.preventDefault();
        const n = $("#aviso");
        if (!n) return;
        n.hidden = false;
        clearTimeout(n.t); n.t = setTimeout(() => n.hidden = true, 3500);
      };
    }
  });
}

const cop = n => "$" + n.toLocaleString("es-CO");
const botones = (arr, f) => arr.map((t, i) => `<button type="button" class="chip" data-i="${i}" ${f?.(i) || ""}>${t}</button>`).join("");
const alPulsar = (el, f) => el?.querySelectorAll("[data-i]").forEach(b => b.onclick = () => f(+b.dataset.i));

function chat(el) {
  const pasos = {
    inicio: ["¡Hola! Soy el asistente de Estudio Demo. ¿En qué te ayudo?", [["Ver servicios", "servicios"], ["Reservar", "reserva"], ["Hablar con alguien", "humano"]]],
    servicios: ["Tenemos: asesoría, sesión completa y plan mensual. ¿Quieres apartar una?", [["Reservar", "reserva"], ["Tengo otra duda", "humano"]]],
    reserva: ["Hay cupo mañana. ¿Qué hora prefieres?", [["10:00 a. m.", "listo"], ["3:00 p. m.", "listo"]]],
    listo: ["Solicitud registrada ✓ Te enviaremos un recordatorio. (Simulación)", [["Empezar de nuevo", "inicio"]]],
    humano: ["Te paso con una persona del equipo.", [["Empezar de nuevo", "inicio"]]],
  };
  el.innerHTML = `<div class="tel"><div class="barra"><b>Estudio Demo</b><small id="est"></small></div><div class="msgs" aria-live="polite"></div><div class="ops"></div></div>`;
  const m = el.querySelector(".msgs"), ops = el.querySelector(".ops"), est = el.querySelector("#est");
  let ocupado = false, tBot = null, tAna = null;
  const burbuja = (t, c) => {
    const hora = new Date().toLocaleTimeString("es-CO", { hour: "numeric", minute: "2-digit" });
    m.insertAdjacentHTML("beforeend", `<p class="${c}">${t}<small>${hora}${c === "yo" ? " ✓✓" : ""}</small></p>`);
    m.scrollTop = m.scrollHeight;
  };
  function bot(k) {
    if (ocupado || !pasos[k]) return;
    ocupado = true;
    clearTimeout(tBot); clearTimeout(tAna);
    ops.innerHTML = ""; est.textContent = "escribiendo…";
    tBot = setTimeout(() => {
      const [t, o] = pasos[k];
      burbuja(t, "bot");
      est.textContent = "respuesta automática";
      ocupado = false;
      if (k === "humano") {
        tAna = setTimeout(() => {
          burbuja("Hola, soy Ana (empleada ficticia). Cuéntame tu caso.", "bot ana");
          est.textContent = "atiende una persona";
        }, 900);
      }
      ops.innerHTML = botones(o.map(x => x[0]));
      alPulsar(ops, i => {
        if (ocupado) return;
        if (o[i][1] === "inicio") m.innerHTML = "";
        burbuja(o[i][0], "yo");
        bot(o[i][1]);
      });
    }, 700);
  }
  burbuja("Hola, ¿qué servicios tienen?", "yo"); bot("inicio");
}

function reservas(el) {
  const servicios = ["Asesoría · 30 min", "Sesión completa · 60 min"], horas = ["9:00", "10:30", "14:00", "16:30"];
  const dias = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i + 1); return d; });
  let s = 0, dia = null, hora = null, ok = false, avisoError = "";
  const fecha = d => d.toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" });
  function pintar() {
    el.innerHTML = `<div class="ventana"><h4>1. Servicio</h4><div class="g-s">${botones(servicios, i => `aria-pressed="${i === s}"`)}</div>
    <h4>2. Día</h4><div class="cal">${botones(dias.map(d => `<small>${d.toLocaleDateString("es-CO", { weekday: "short" })}</small>${d.getDate()}`), i => `aria-pressed="${i === dia}" ${dias[i].getDay() ? "" : "disabled"}`)}</div>
    <h4>3. Hora</h4><div class="g-h">${dia === null ? "<p>Elige primero un día.</p>" : botones(horas, i => `aria-pressed="${i === hora}"`)}</div>
    <button type="button" class="cta ok" ${hora === null ? "disabled" : ""}>Confirmar cita</button>
    <p role="status" class="exito">${avisoError || (ok && dia !== null && hora !== null ? `✓ ${servicios[s]}, ${fecha(dias[dia])} a las ${horas[hora]}.<br>Es una demostración: no se hizo ninguna reserva real.` : "")}</p></div>`;
    alPulsar(el.querySelector(".g-s"), i => { s = i; ok = false; avisoError = ""; pintar(); });
    alPulsar(el.querySelector(".cal"), i => { if (!dias[i]?.getDay()) return; dia = i; hora = null; ok = false; avisoError = ""; pintar(); });
    alPulsar(el.querySelector(".g-h"), i => { hora = i; ok = false; avisoError = ""; pintar(); });
    el.querySelector(".ok").onclick = () => {
      if (dia === null || hora === null) {
        avisoError = "Selecciona un día y una hora antes de confirmar.";
        pintar();
        return;
      }
      ok = true; avisoError = ""; pintar();
    };
  }
  pintar();
}

function tienda(el) {
  const prods = [["Taza de autor", 38000, '<path d="M60 45h60v55q-30 20-60 0zM120 55q35 5 0 35"/>'],
    ["Cuaderno cosido", 29000, '<path d="M60 25h75v100H60zM75 25v100M90 50h30"/>'],
    ["Lámpara de mesa", 120000, '<path d="M65 70l15-45h40l15 45zM100 70v50M70 122h60"/>']];
  const car = [0, 0, 0]; let aviso = "";
  function pintar() {
    const n = car.reduce((a, b) => a + b), total = car.reduce((a, c, i) => a + c * prods[i][1], 0);
    el.innerHTML = `<div class="ventana tienda"><div class="prods">${prods.map((p, i) => `<figure><svg viewBox="0 0 200 150" aria-hidden="true">${p[2]}</svg><figcaption><b>${p[0]}</b><small>${cop(p[1])} · precio demo</small><button type="button" class="chip" data-i="${i}">Añadir</button></figcaption></figure>`).join("")}</div>
    <aside><h4>Carrito (${n})</h4>${n ? "" : "<p>Aún está vacío.</p>"}${car.map((c, i) => c ? `<p>${c} × ${prods[i][0]} <button type="button" class="chip" data-q="${i}" aria-label="Quitar ${prods[i][0]}">−</button></p>` : "").join("")}
    <p><b>Total demo: ${cop(total)}</b></p><button type="button" class="cta ok" ${n ? "" : "disabled"}>Simular pago</button><p role="status">${aviso}</p></aside></div>`;
    alPulsar(el, i => { if (car[i] !== undefined) { car[i]++; aviso = ""; pintar(); } });
    el.querySelectorAll("[data-q]").forEach(b => b.onclick = () => { const idx = +b.dataset.q; if (car[idx] > 0) { car[idx]--; aviso = ""; pintar(); } });
    el.querySelector(".ok").onclick = () => { if (!n) return; car.fill(0); aviso = "✓ Pedido simulado. No se cobró nada."; pintar(); };
  }
  pintar();
}

function panel(el) {
  const periodos = [["7 días", "$4.280.000", 38, 52, [30, 45, 38, 62, 55, 80, 72]],
    ["30 días", "$17.940.000", 141, 218, [25, 35, 50, 42, 68, 60, 88]],
    ["90 días", "$49.310.000", 386, 604, [15, 28, 24, 48, 55, 74, 92]]];
  function pintar(k) {
    const dato = periodos[k] || periodos[0];
    const [, v, c, p, d] = dato;
    el.innerHTML = `<div class="ventana dash"><div class="filtros"><b>Resumen · datos ficticios</b><span>${botones(periodos.map(x => x[0]), i => `aria-pressed="${i === k}"`)}</span></div>
    <dl><div><dt>Ventas</dt><dd>${v}</dd></div><div><dt>Clientes</dt><dd>${c}</dd></div><div><dt>Pedidos</dt><dd>${p}</dd></div></dl>
    <svg viewBox="0 0 600 110" role="img" aria-label="Evolución de ventas, demostración"><polyline pathLength="1" points="${d.map((y, i) => `${i * 100},${105 - y}`).join(" ")}"/></svg>
    <h4>Actividad reciente</h4><ul><li>Pedido #104 pagado <small>hace 5 min</small></li><li>Cita confirmada <small>hace 22 min</small></li><li>Nuevo cliente desde WhatsApp <small>hace 1 h</small></li></ul></div>`;
    alPulsar(el, pintar);
  }
  pintar(0);
}

// Render principal protegido
const contSoluciones = $("#soluciones");
if (contSoluciones) {
  contSoluciones.innerHTML = LISTA_SERVICIOS.map((s, i) => {
    const precio = CFG.mostrarPrecios && s.price != null ? `<p><b>Desde ${"$" + Number(s.price).toLocaleString("es-CO")} COP al mes</b></p>` : "";
    const items = Array.isArray(s.incluye) ? s.incluye.map(x => `<li>${x}</li>`).join("") : "";
    return `<section class="servicio s${i} revela" id="s${i}"><div class="texto"><span class="num">0${i + 1}</span><h2>${s.nombre}</h2><p class="problema">${s.problema}</p>
    <ul>${items}</ul>${precio}<a class="cta" data-msg="Hola RAYO.WEB, me interesa: ${s.nombre}">Solicitar información</a></div>
    <div class="demo"><span class="pista">Demostración: tócala ↓</span><div id="d${i}"></div></div></section>`;
  }).join("");
}

[
  ["chat", chat],
  ["reservas", reservas],
  ["tienda", tienda],
  ["panel", panel]
].forEach(([nombre, fn], i) => montarSeguro(nombre, $("#d" + i), fn));

const contIndice = $("#indice");
if (contIndice) {
  contIndice.innerHTML = LISTA_SERVICIOS.map((s, i) => `<a href="#s${i}"><small>0${i + 1}</small> ${s.nombre} →</a>`).join("");
}

enlazar();

// Trazos con respaldo si ResizeObserver no está disponible
if ("ResizeObserver" in window) {
  const ro = new ResizeObserver(es => es.forEach(e => trazo(e.target)));
  document.querySelectorAll("[data-trazo]").forEach(el => ro.observe(el, { box: "border-box" }));
} else {
  document.querySelectorAll("[data-trazo]").forEach(trazo);
}

// Revelado con límite de seguridad (evita secciones invisibles / cargas infinitas)
const bloquesRevela = document.querySelectorAll(".revela");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); }
  }), { threshold: .05 });
  bloquesRevela.forEach(el => io.observe(el));
}
setTimeout(() => bloquesRevela.forEach(el => el.classList.add("visto")), 1500);
