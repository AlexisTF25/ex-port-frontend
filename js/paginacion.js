/*
 * Controles reutilizables para las respuestas paginadas de Django REST
 * Framework. Cada página contiene siete registros por defecto.
 */
function resultadoPagina(datos) {
    return Array.isArray(datos) ? datos : (datos.results || []);
}

function renderizarPaginacion(tablaId, pagina, cargar) {
    const tabla = document.getElementById(tablaId);
    const contenedor = tabla?.closest('.table-responsive');

    if (!contenedor) return;

    let controles = contenedor.parentElement.querySelector(
        '[data-paginacion-tabla="' + tablaId + '"]'
    );

    if (!controles) {
        controles = document.createElement('div');
        controles.dataset.paginacionTabla = tablaId;
        controles.className =
            'd-flex justify-content-between align-items-center gap-2 mt-3';
        contenedor.insertAdjacentElement('afterend', controles);
    }

    const resultados = resultadoPagina(pagina);
    const total = pagina.count ?? resultados.length;
    const referencia = pagina.next || pagina.previous;
    const paginaActual = referencia
        ? Number(new URL(referencia, window.location.href).searchParams.get('page'))
            + (pagina.next ? -1 : 1)
        : 1;
    const inicio = total ? (paginaActual - 1) * 7 + 1 : 0;
    const fin = Math.min(inicio + resultados.length - 1, total);

    controles.innerHTML = `
        <small class="text-muted">Mostrando ${inicio}–${fin} de ${total} registros · 7 por página</small>
        <div class="btn-group btn-group-sm">
            <button type="button" class="btn btn-outline-secondary" data-anterior
                ${pagina.previous ? '' : 'disabled'}>Anterior</button>
            <button type="button" class="btn btn-primary" data-siguiente
                ${pagina.next ? '' : 'disabled'}>Siguiente</button>
        </div>
    `;

    const urlDePagina = (numeroPagina) => {
        const url = new URL(referencia, window.location.href);
        url.searchParams.set('page', numeroPagina);
        return url.toString();
    };

    controles.querySelector('[data-anterior]').onclick = () =>
        cargar(urlDePagina(paginaActual - 1));
    controles.querySelector('[data-siguiente]').onclick = () =>
        cargar(urlDePagina(paginaActual + 1));
}
