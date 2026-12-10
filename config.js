// EDITA AQUÍ: es el único archivo que necesitas para cambiar datos.
const CONFIG = {
  whatsapp: "573001325795", // 57 (Colombia) + número, sin + ni espacios
  instagram: "rayo.web", // usuario de Instagram sin @
  estado: "Recibiendo proyectos",
  mostrarPrecios: false,
};
// tipo: define la demostración y el diseño. price: valor mensual en COP (ej. 150000) o null
const SERVICIOS = [
  { tipo: "web", nombre: "Páginas web", price: null,
    problema: "Tu negocio no aparece, o aparece con una página lenta, desordenada o que no se ve bien en el celular.",
    incluye: ["Diseño a la medida de tu marca", "Se ve bien en celular y computador", "Carga rápida", "Botón directo a tu WhatsApp", "Lista para aparecer en Google"] },
  { tipo: "chat", nombre: "Automatización de WhatsApp", price: null,
    problema: "Mensajes sin responder, clientes que se pierden por la demora y las mismas preguntas todo el día.",
    incluye: ["Responde preguntas frecuentes", "Presenta productos y servicios", "Captura clientes potenciales", "Deriva conversaciones a tus empleados", "Envía confirmaciones y recordatorios"] },
  { tipo: "reservas", nombre: "Reservas y citas", price: null,
    problema: "Horarios cruzados, agendas dispersas, cancelaciones tarde y turnos manejados a mano.",
    incluye: ["Permite reservar las 24 horas", "Administra horarios", "Evita reservas duplicadas", "Envía recordatorios", "Administra empleados y servicios"] },
  { tipo: "tienda", nombre: "Comercio electrónico y pagos", price: null,
    problema: "Vender solo por chat o redes, con el catálogo desordenado y los comprobantes revisados uno por uno.",
    incluye: ["Tienda virtual", "Catálogo de productos", "Carrito de compras", "Integración de pagos", "Gestión de pedidos"] },
  { tipo: "panel", nombre: "Paneles de control y analítica", price: null,
    problema: "Datos sueltos en varios lugares y decisiones a ciegas sobre cómo va el negocio.",
    incluye: ["Organiza tus ventas", "Muestra indicadores", "Centraliza la información", "Genera reportes", "Permite consultar resultados"] },
  { tipo: "ia", nombre: "Soluciones con inteligencia artificial", price: null,
    problema: "Tareas repetitivas que se comen las horas: responder, clasificar, resumir y buscar información.",
    incluye: ["Asistentes que responden con la información de tu negocio", "Clasificación y resumen de mensajes", "Apoyo para redactar respuestas", "Conexión con WhatsApp y tus sistemas"] },
];
