/* Filtro local reutilizable para los listados administrativos.
   No modifica datos ni peticiones de la API: sólo facilita encontrar
   rápidamente registros ya cargados en la tabla actual. */
(function () {
    function aplicarFiltro(input) {
        const tabla = document.querySelector(input.dataset.filterTarget);
        if (!tabla) return;
        const termino = input.value.trim().toLocaleLowerCase("es-MX");
        tabla.querySelectorAll("tr").forEach(fila => {
            const texto = fila.textContent.toLocaleLowerCase("es-MX");
            fila.hidden = Boolean(termino) && !texto.includes(termino);
        });
    }

    function prepararFiltro(input) {
        if (input.dataset.filterReady) return;
        input.dataset.filterReady = "true";
        input.addEventListener("input", () => aplicarFiltro(input));
        const botones = input.parentElement.querySelectorAll("[data-filter-value]");
        botones.forEach(boton => {
            boton.addEventListener("click", () => {
                input.value = boton.dataset.filterValue;
                botones.forEach(item => item.classList.toggle("active", item === boton));
                aplicarFiltro(input);
            });
        });
        const tabla = document.querySelector(input.dataset.filterTarget);
        if (tabla) {
            new MutationObserver(() => aplicarFiltro(input)).observe(tabla, { childList: true });
        }
    }

    document.addEventListener("click", evento => {
        const botonLimpiar = evento.target.closest("[data-filter-clear]");
        if (!botonLimpiar) return;
        const contenedor = botonLimpiar.closest("[data-filter-controls]");
        const input = contenedor?.querySelector("[data-filter-target]");
        if (!input) return;
        input.value = "";
        contenedor.querySelectorAll("[data-filter-value]").forEach(boton => boton.classList.remove("active"));
        aplicarFiltro(input);
    });

    function iniciar() {
        document.querySelectorAll("[data-filter-target]").forEach(prepararFiltro);
    }

    document.addEventListener("DOMContentLoaded", iniciar);
})();
