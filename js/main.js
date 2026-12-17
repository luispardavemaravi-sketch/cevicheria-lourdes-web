/**
 * Lógica principal de renderizado, interactividad y animaciones de scroll.
 * Depende de `SITE_CONFIG` (definido en js/config.js).
 */
(() => {
  "use strict";

  /**
   * Formatea un precio en soles o devuelve "Consultar" si es null.
   * @param {number | null} precio
   * @returns {string}
   */
  function formatearPrecio(precio) {
    return precio == null ? "Consultar" : `S/ ${precio.toFixed(2)}`;
  }

  /**
   * Crea un elemento <img> con manejo seguro de errores (sin atributos inline).
   * @param {string} src - Ruta principal de la imagen.
   * @param {string} alt - Texto alternativo.
   * @param {{ respaldo?: string, lazy?: boolean, delayMs?: number }} opciones
   * @returns {HTMLImageElement}
   */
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

    // Se repite 4 veces para cubrir monitores ultrawide sin cortes en el loop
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
        <p class="mt-5 max-w-md mx-auto md:mx-0">${plato.descripcion}</p>
        <a href="#carta" class="inline-block mt-6 font-bold text-azul underline underline-offset-8">
          Ver en la carta
        </a>
      `;

      articulo.append(contenedorFoto, contenedorTexto);
      fragmento.appendChild(articulo);
    });

    pista.appendChild(fragmento);
  }

  /** Renderiza la lista completa de la carta. */
  function renderizarCarta() {
    const lista = document.getElementById("lista");
    if (!lista) return;

    lista.innerHTML = SITE_CONFIG.platos
      .map(
        (plato) => `
          <li class="py-6 border-b border-azul/20">
            <div class="flex justify-between gap-4">
              <h3 class="text-2xl">${plato.nombre}</h3>
              <b class="whitespace-nowrap text-azul">${formatearPrecio(plato.precio)}</b>
            </div>
            <p class="mt-2">${plato.descripcion}</p>
          </li>
        `,
      )
      .join("");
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

  /** Inyecta enlaces de WhatsApp, teléfono, mapa, dirección y horario en todo el DOM. */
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

    document.querySelectorAll("[data-dir]").forEach((el) => {
      el.textContent = SITE_CONFIG.direccion;
    });

    document.querySelectorAll("[data-hora]").forEach((el) => {
      el.textContent = SITE_CONFIG.horario;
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
    // Activa estilos dependientes de JS solo si este script se ejecutó
    document.documentElement.classList.add("js");

    // 1. Revelado por intersección (.sube y .clip)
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

    // 2. Barra de progreso, header compacto y parallax agrupados en requestAnimationFrame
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
    renderizarGaleria();
    cargarImagenesDestacadas(platosConFoto);
    enlazarDatosContacto();
    configurarControlesCarrusel();
    configurarMenuModal();
    configurarAnimacionesScroll();
  }

  iniciar();
})();
