const $ = s => document.querySelector(s);
const NS = "http://www.w3.org/2000/svg";

// Aleatorio con semilla: el trazo no cambia al redimensionar
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

function trazo(el) {
  el.querySelector(":scope > svg.trazo")?.remove();
  const w = el.offsetWidth, h = el.offsetHeight, r = rng(+el.dataset.seed);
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
    // [x1,y1,x2,y2,nx,ny] por lado; nx/ny empuja las líneas hacia adentro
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
}

const link = msg => /^\d{10,15}$/.test(CONFIG.whatsapp)
  ? `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}` : null;

let actual = 0;
function ver(i) {
  actual = i;
  const s = SERVICIOS[i];
  document.querySelectorAll("[role=tab]").forEach((t, k) => {
    t.setAttribute("aria-selected", k === i); t.tabIndex = k === i ? 0 : -1;
  });
  const precio = CONFIG.mostrarPrecios && s.price != null
    ? `<p class="precio">Desde $${s.price.toLocaleString("es-CO")} COP</p>` : "";
  $("#panel").innerHTML = `<h3>${s.nombre}</h3>
    <p class="problema">${s.problema}</p><ul>${s.incluye.map(x => `<li>${x}</li>`).join("")}</ul>${precio}
    <a class="cta" data-msg="Hola RAYO.WEB, me interesa: ${s.nombre}">Preguntar por este servicio</a>`;
  $("#panel").classList.remove("entra"); void $("#panel").offsetWidth; $("#panel").classList.add("entra");
  enlazar();
}

function enlazar() {
  document.querySelectorAll("[data-msg]").forEach(a => {
    const url = link(a.dataset.msg);
    a.href = url || "#"; if (url) { a.target = "_blank"; a.rel = "noopener"; }
    a.onclick = url ? null : e => {
      e.preventDefault();
      const n = $("#aviso"); n.hidden = false;
      clearTimeout(n.t); n.t = setTimeout(() => n.hidden = true, 3500);
    };
  });
}

SERVICIOS.forEach((s, i) => {
  const b = document.createElement("button");
  b.setAttribute("role", "tab"); b.textContent = s.nombre;
  b.onclick = () => ver(i);
  b.onkeydown = e => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    ver((i + d + SERVICIOS.length) % SERVICIOS.length);
    $("#tabs").children[actual].focus();
  };
  $("#tabs").append(b);
});
$("#estado").textContent = CONFIG.estado;
$("#sello").onclick = () => { ver((actual + 1) % SERVICIOS.length); trazo($("#sello")); };
ver(0);

const obs = new ResizeObserver(es => es.forEach(e => trazo(e.target)));
document.querySelectorAll("[data-trazo]").forEach(el => obs.observe(el, { box: "border-box" }));

// Una sección por problema
SERVICIOS.forEach((s, i) => {
  const a = document.createElement("article");
  a.dataset.trazo = ""; a.dataset.seed = 101 + i * 13; a.dataset.capas = 2;
  a.innerHTML = `<h3>${s.nombre}</h3><p>${s.problema}</p><button class="enlace">Ver cómo lo resolvemos</button>`;
  a.querySelector("button").onclick = () => { ver(i); $(".catalogo").scrollIntoView({ behavior: "smooth" }); };
  $("#problemas").append(a); obs.observe(a, { box: "border-box" });
});
