/**
 * Configuración de diseño para Tailwind CSS (v3 CDN).
 * Debe cargarse inmediatamente después del script de cdn.tailwindcss.com.
 */
tailwind.config = {
  theme: {
    extend: {
      colors: {
        azul: "#0b3b75",
        noche: "#072650",
        arena: "#f3f6fa",
        cielo: "#8cc8ee",
      },
      fontFamily: {
        t: ['"Playfair Display"', "Georgia", "serif"],
        b: ["Figtree", "system-ui", "sans-serif"],
      },
    },
  },
};
