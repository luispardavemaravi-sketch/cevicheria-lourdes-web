/**
 * Lógica principal de renderizado, interactividad, estado horario y armador de pedido.
 * Depende de `SITE_CONFIG` (definido en js/config.js).
 */
(() => {
  "use strict";

  const cantidades = new Map();

  function formatearPrecio(precio) {
    return precio == null ? "Consultar" : `S/ ${precio.toFixed(2)}`;
  }

  function crearImagen(src, alt, opciones = {}) {
    const img = document.createElement("img");
    img.alt = alt;

    if (opciones.lazy) {
      img.loading = "lazy";
    }
    if (typeof opciones.delayMs === "number") {
      img.style.transitionDelay = `${opciones.delayMs}ms`;
    }

    img.addEventListener("error", () => {
      if (opciones.respaldo && img.dataset.fallbackUsado !== "1") {
        img.dataset.fallbackUsado = "1";
        img.src = opciones.respaldo;
      } else {
        img.remove();
      }
    });

    img.src = src;
    return img;
  }

  /** Calcula el estado actual del local según la hora real de Lima (UTC-5). */
  function obtenerEstadoLocal() {
    let dia;
    let horaDecimal;

    try {
      const partes = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Lima",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).formatToParts(new Date());

      const mapa = Object.fromEntries(partes.map((p) => [p.type, p.value]));
      const dias = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      dia = dias[mapa.weekday];
      horaDecimal = (Number(mapa.hour) % 24) + Number(mapa.minute) / 60;
    } catch {
      const ahora = new Date();
      dia = ahora.getDay();
      horaDecimal = ahora.getHours() + ahora.getMinutes() / 60;
    }

    const abierto =
      SITE_CONFIG.diasAbierto.includes(dia) &&
      horaDecimal >= SITE_CONFIG.horarioApertura &&
      horaDecimal < SITE_CONFIG.horarioCierre;

    return {
      abierto,
      texto: abierto
        ? `Abierto ahora · ${SITE_CONFIG.horario}`
        : `Cerrado ahora · Atendemos de ${SITE_CONFIG.horario}`,
    };
  }

  /** Actualiza todos los indicadores [data-estado] en la página. */
  function actualizarEstadoLocal() {
    const { abierto, texto } = obtenerEstadoLocal();
    const colorPunto = abierto ? "bg-emerald-500" : "bg-amber-500";

    document.querySelectorAll("[data-estado]").forEach((el) => {
      el.innerHTML = `
        <span class="inline-block w-2.5 h-2.5 rounded-full ${colorPunto}" aria-hidden="true"></span>
        <span>${texto}</span>
      `;
    });
  }

  /** Renderiza la cinta horizontal continua debajo del hero. */
  function renderizarCinta() {
    const cinta = document.querySelector(".cinta");
    if (!cinta) return;

    const bloqueHTML = SITE_CONFIG.platos
      .map(
        (plato) =>
          `<span class="px-6">${plato.nombre}</span><span class="text-cielo">~</span>`,
      )
      .join("");

    cinta.innerHTML = bloqueHTML.repeat(4);
  }

  /** Renderiza el carrusel horizontal con los platos que tengan fotografía. */
  function renderizarCarruselPlatos(platosConFoto) {
    const pista = document.getElementById("pista");
    if (!pista) return;

    const fragmento = document.createDocumentFragment();

    platosConFoto.forEach((plato) => {
      const articulo = document.createElement("article");
      articulo.className =
        "snap-center shrink-0 w-full grid md:grid-cols-2 items-center gap-8 px-5 md:px-16";

      const contenedorFoto = document.createElement("div");
      contenedorFoto.className =
        "md:order-2 foto clip aspect-square md:aspect-[4/3]";
      contenedorFoto.appendChild(crearImagen(plato.foto, plato.nombre));

      const contenedorTexto = document.createElement("div");
      contenedorTexto.className = "text-center md:text-left md:pl-10";
      contenedorTexto.innerHTML = `
        <h3 class="text-4xl md:text-6xl text-azul">${plato.nombre}</h3>
        <b class="mt-4 block text-xl text-azul">${formatearPrecio(plato.precio)}</b>
        <p class="mt-4 max-w-md mx-auto md:mx-0">${plato.descripcion}</p>
        <a href="#carta" class="inline-block mt-6 font-bold text-azul underline underline-offset-8">
          Ver en la carta
        </a>
      `;

      articulo.append(contenedorFoto, contenedorTexto);
      fragmento.appendChild(articulo);
    });

    pista.appendChild(fragmento);
  }

  /** Renderiza la carta agrupada por categorías con selector de cantidades. */
  function renderizarCarta() {
    const lista = document.getElementById("lista");
    if (!lista) return;

    const categorias = [];
    SITE_CONFIG.platos.forEach((plato, indice) => {
      const nombre = plato.categoria || "Otros";
      let grupo = categorias.find((c) => c.nombre === nombre);
      if (!grupo) {
        grupo = { nombre, items: [] };
        categorias.push(grupo);
      }
      grupo.items.push({ plato, indice });
    });

    lista.innerHTML = categorias
      .map(
        (grupo) => `
          <li class="py-7 border-b border-azul/10 last:border-b-0">
            <h3 class="text-center text-2xl md:text-3xl text-azul font-t italic">
              ${grupo.nombre}
            </h3>
            <ul class="mt-6 space-y-6">
              ${grupo.items
                .map(
                  ({ plato, indice }) => `
                    <li class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div class="flex-1 min-w-0">
                        <div class="flex items-end gap-3">
                          <span class="text-xl md:text-2xl font-semibold text-noche">${plato.nombre}</span>
                          <span class="flex-1 border-b border-dotted border-azul/30 mb-1.5" aria-hidden="true"></span>
                          <b class="whitespace-nowrap text-azul">${formatearPrecio(plato.precio)}</b>
                        </div>
                        <p class="mt-1 text-base text-noche/80">${plato.descripcion}</p>
                      </div>

                      <div class="self-end sm:self-center shrink-0 inline-flex items-center border border-azul/30 bg-arena/60">
                        <button
                          type="button"
                          data-accion="restar"
                          data-plato="${indice}"
                          aria-label="Quitar ${plato.nombre}"
                          disabled
                          class="btn-cant w-9 h-9 grid place-items-center text-azul font-bold disabled:opacity-30"
                        >
                          −
                        </button>
                        <span
                          data-cantidad="${indice}"
                          class="w-8 text-center text-base font-bold tabular-nums text-noche"
                        >
                          0
                        </span>
                        <button
                          type="button"
                          data-accion="sumar"
                          data-plato="${indice}"
                          aria-label="Agregar ${plato.nombre}"
                          class="btn-cant w-9 h-9 grid place-items-center text-azul font-bold"
                        >
                          +
                        </button>
                      </div>
                    </li>
                  `,
                )
                .join("")}
            </ul>
          </li>
        `,
      )
      .join("");
  }

  /** Actualiza la barra inferior de pedido y construye el mensaje de WhatsApp. */
  function actualizarBarraPedido() {
    const barra = document.getElementById("barra-pedido");
    const resumen = document.getElementById("pedido-resumen");
    const enlaceEnviar = document.getElementById("pedido-enviar");
    if (!barra || !resumen || !enlaceEnviar) return;

    let totalPlatos = 0;
    let subtotal = 0;
    let tienePorConfirmar = false;
    const lineas = [];

    SITE_CONFIG.platos.forEach((plato, indice) => {
      const cantidad = cantidades.get(indice) || 0;
      if (cantidad <= 0) return;

      totalPlatos += cantidad;
      if (plato.precio == null) {
        tienePorConfirmar = true;
        lineas.push(`- ${cantidad}x ${plato.nombre} (precio por confirmar)`);
      } else {
        const parcial = plato.precio * cantidad;
        subtotal += parcial;
        lineas.push(
          `- ${cantidad}x ${plato.nombre} (S/ ${parcial.toFixed(2)})`,
        );
      }
    });

    if (totalPlatos === 0) {
      barra.classList.add("translate-y-full", "pointer-events-none");
      barra.setAttribute("aria-hidden", "true");
      document.body.classList.remove("con-pedido");
      return;
    }

    const etiquetaPlatos =
      totalPlatos === 1 ? "1 plato" : `${totalPlatos} platos`;
    let textoTotal;
    if (subtotal > 0 && tienePorConfirmar) {
      textoTotal = `S/ ${subtotal.toFixed(2)} + por confirmar`;
    } else if (subtotal > 0) {
      textoTotal = `S/ ${subtotal.toFixed(2)}`;
    } else {
      textoTotal = "Precio a confirmar";
    }

    resumen.textContent = `${etiquetaPlatos} · ${textoTotal}`;

    const lineaTotalWA =
      subtotal > 0 && tienePorConfirmar
        ? `Total estimado: S/ ${subtotal.toFixed(2)} (+ ítems por confirmar)`
        : subtotal > 0
          ? `Total estimado: S/ ${subtotal.toFixed(2)}`
          : "Total: por confirmar";

    const mensaje = [
      "Hola Cevichería Lourdes, quiero hacer este pedido para llevar:",
      ...lineas,
      "",
      lineaTotalWA,
      `Pago: ${SITE_CONFIG.pagos}`,
      "¿Me confirman disponibilidad y tiempo de recojo?",
    ].join("\n");

    enlaceEnviar.href = `https://wa.me/${SITE_CONFIG.whatsapp}?text=${encodeURIComponent(
      mensaje,
    )}`;

    barra.classList.remove("translate-y-full", "pointer-events-none");
    barra.setAttribute("aria-hidden", "false");
    document.body.classList.add("con-pedido");
  }

  /** Conecta los botones +/- de la carta y el botón Limpiar de la barra inferior. */
  function configurarArmadorPedido() {
    const lista = document.getElementById("lista");
    const botonLimpiar = document.getElementById("pedido-limpiar");
    if (!lista) return;

    lista.addEventListener("click", (evento) => {
      const boton = evento.target.closest("button[data-accion]");
      if (!boton) return;

      const indice = Number(boton.dataset.plato);
      const actual = cantidades.get(indice) || 0;
      const siguiente =
        boton.dataset.accion === "sumar"
          ? Math.min(20, actual + 1)
          : Math.max(0, actual - 1);

      if (siguiente === 0) {
        cantidades.delete(indice);
      } else {
        cantidades.set(indice, siguiente);
      }

      const contador = lista.querySelector(`[data-cantidad="${indice}"]`);
      const botonRestar = lista.querySelector(
        `button[data-accion="restar"][data-plato="${indice}"]`,
      );
      if (contador) contador.textContent = String(siguiente);
      if (botonRestar) botonRestar.disabled = siguiente === 0;

      actualizarBarraPedido();
    });

    if (botonLimpiar) {
      botonLimpiar.addEventListener("click", () => {
        cantidades.clear();
        lista.querySelectorAll("[data-cantidad]").forEach((el) => {
          el.textContent = "0";
        });
        lista
          .querySelectorAll('button[data-accion="restar"]')
          .forEach((btn) => {
            btn.disabled = true;
          });
        actualizarBarraPedido();
      });
    }
  }

  /** Renderiza la grilla asimétrica de galería con fallback automático a Unsplash. */
  function renderizarGaleria() {
    const galeria = document.getElementById("galeria");
    if (!galeria) return;

    const fragmento = document.createDocumentFragment();

    SITE_CONFIG.galeria.forEach((item, indice) => {
      const delayMs = indice * 90;
      const figura = document.createElement("figure");
      figura.className = `foto clip ${indice === 0 ? "col-span-2 row-span-2" : ""}`;
      figura.style.transitionDelay = `${delayMs}ms`;

      const img = crearImagen(item.foto, "Plato de la casa", {
        respaldo: item.respaldo,
        lazy: true,
        delayMs,
      });

      figura.appendChild(img);
      fragmento.appendChild(figura);
    });

    galeria.appendChild(fragmento);
  }

  /** Asigna las imágenes estáticas de Hero y Banda promocional. */
  function cargarImagenesDestacadas(platosConFoto) {
    const asignar = (selector, plato) => {
      const img = document.querySelector(selector);
      if (!img || !plato) return;
      img.addEventListener("error", () => img.remove());
      img.src = plato.foto;
    };

    asignar("[data-hero]", platosConFoto[0]);
    asignar("[data-banda]", platosConFoto[1] || platosConFoto[0]);
  }

  /** Inyecta enlaces de WhatsApp, teléfono, mapa, dirección, horario y medios de pago. */
  function enlazarDatosContacto() {
    const urlWhatsApp = `https://wa.me/${SITE_CONFIG.whatsapp}?text=${encodeURIComponent(
      SITE_CONFIG.mensajeWhatsApp,
    )}`;

    document.querySelectorAll("[data-wa]").forEach((enlace) => {
      enlace.href = urlWhatsApp;
      enlace.target = "_blank";
      enlace.rel = "noopener";
    });

    document.querySelectorAll("[data-tel]").forEach((enlace) => {
      enlace.href = `tel:+${SITE_CONFIG.whatsapp}`;
    });

    document.querySelectorAll("[data-num]").forEach((el) => {
      el.textContent = SITE_CONFIG.telefono;
    });

    document.querySelectorAll("[data-mapa]").forEach((enlace) => {
      enlace.href = SITE_CONFIG.mapa;
    });

    const mapaEmbed = document.querySelector("[data-mapa-embed]");
    if (mapaEmbed) {
      mapaEmbed.src = SITE_CONFIG.mapaEmbed;
    }

    document.querySelectorAll("[data-dir]").forEach((el) => {
      el.textContent = SITE_CONFIG.direccion;
    });

    document.querySelectorAll("[data-hora]").forEach((el) => {
      el.textContent = SITE_CONFIG.horario;
    });

    document.querySelectorAll("[data-pagos]").forEach((el) => {
      el.textContent = SITE_CONFIG.pagos;
    });
  }

  /** Configura los botones Anterior / Siguiente del carrusel de platos. */
  function configurarControlesCarrusel() {
    const pista = document.getElementById("pista");
    if (!pista) return;

    document.querySelectorAll("[data-mov]").forEach((boton) => {
      boton.addEventListener("click", () => {
        const direccion = Number(boton.dataset.mov);
        pista.scrollBy({
          left: direccion * pista.clientWidth,
          behavior: "smooth",
        });
      });
    });
  }

  /** Dibuja y sincroniza los puntos indicadores del carrusel. */
  function configurarPuntosCarrusel() {
    const pista = document.getElementById("pista");
    const puntos = document.getElementById("puntos");
    if (!pista || !puntos) return;

    puntos.innerHTML = Array.from(pista.children)
      .map(
        (_, indice) =>
          `<button type="button" data-ir="${indice}" aria-label="Ir al plato ${indice + 1}" class="punto btn-cant"></button>`,
      )
      .join("");

    function actualizar() {
      const ancho = pista.clientWidth || 1;
      const indice = Math.round(pista.scrollLeft / ancho);
      puntos.querySelectorAll(".punto").forEach((punto, i) => {
        const activo = i === indice;
        punto.classList.toggle("on", activo);
        punto.setAttribute("aria-current", activo ? "true" : "false");
      });
    }

    puntos.querySelectorAll(".punto").forEach((punto) => {
      punto.addEventListener("click", () => {
        pista.scrollTo({
          left: Number(punto.dataset.ir) * pista.clientWidth,
          behavior: "smooth",
        });
      });
    });

    pista.addEventListener("scroll", actualizar, { passive: true });
    window.addEventListener("resize", actualizar);
    actualizar();
  }

  /** Configura la apertura y cierre del menú modal a pantalla completa. */
  function configurarMenuModal() {
    const nav = document.getElementById("nav");
    const botonMenu = document.getElementById("menu");
    if (!nav || !botonMenu) return;

    botonMenu.addEventListener("click", () => nav.showModal());

    nav.querySelectorAll("a").forEach((enlace) => {
      enlace.addEventListener("click", () => nav.close());
    });
  }

  /** Activa revelados al entrar en pantalla, barra de progreso y parallax optimizado. */
  function configurarAnimacionesScroll() {
    document.documentElement.classList.add("js");

    const observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (entrada.isIntersecting) {
            entrada.target.classList.add("on");
            observador.unobserve(entrada.target);
          }
        });
      },
      { threshold: 0.1 },
    );

    document.querySelectorAll(".sube, .clip").forEach((el) => {
      observador.observe(el);
    });

    const barraAvance = document.getElementById("avance");
    const header = document.querySelector("header");
    const imagenesParallax = document.querySelectorAll(".foto img");
    const prefiereMovimientoReducido = matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let cuadroPendiente = false;

    function actualizarEnScroll() {
      cuadroPendiente = false;

      const y = window.scrollY;
      const scrollMaximo =
        document.documentElement.scrollHeight - window.innerHeight;
      const progreso = scrollMaximo > 0 ? y / scrollMaximo : 0;

      if (barraAvance) {
        barraAvance.style.scale = `${progreso} 1`;
      }
      if (header) {
        header.classList.toggle("baja", y > 40);
      }

      if (!prefiereMovimientoReducido) {
        imagenesParallax.forEach((img) => {
          if (!img.parentElement) return;
          const rect = img.parentElement.getBoundingClientRect();
          if (rect.bottom > 0 && rect.top < window.innerHeight) {
            const centroRelativo =
              (rect.top + rect.height / 2 - window.innerHeight / 2) /
              window.innerHeight;
            const desplazamiento = centroRelativo * -0.07 * rect.height;
            img.style.translate = `0 ${desplazamiento}px`;
          }
        });
      }
    }

    function solicitarActualizacion() {
      if (!cuadroPendiente) {
        cuadroPendiente = true;
        requestAnimationFrame(actualizarEnScroll);
      }
    }

    window.addEventListener("scroll", solicitarActualizacion, {
      passive: true,
    });
    actualizarEnScroll();
  }

  /** Punto de entrada de la aplicación. */
  function iniciar() {
    const platosConFoto = SITE_CONFIG.platos.filter((plato) =>
      Boolean(plato.foto),
    );

    renderizarCinta();
    renderizarCarruselPlatos(platosConFoto);
    renderizarCarta();
    configurarArmadorPedido();
    renderizarGaleria();
    cargarImagenesDestacadas(platosConFoto);
    enlazarDatosContacto();
    actualizarEstadoLocal();
    setInterval(actualizarEstadoLocal, 60000);
    configurarControlesCarrusel();
    configurarPuntosCarrusel();
    configurarMenuModal();
    configurarAnimacionesScroll();
  }

  iniciar();
})();
