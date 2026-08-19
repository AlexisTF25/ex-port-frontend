

const API =
    "http://127.0.0.1:8000/api/reportes/";

const graficas = {};
const datosAnalisisDecision = {};
const datosGraficasGenerales = {};
let reportesVisibles = false;
let datosReportesCargados = false;

const coloresGrafica = [
    "#e67e22", "#f39c12", "#78d49a", "#5dade2",
    "#bb8fce", "#ff846e", "#73c6b6", "#f7dc6f"
];

Chart.defaults.color = "#1f2937";
Chart.defaults.font.family = "'Montserrat', 'Segoe UI', sans-serif";
Chart.defaults.borderColor = "#d8dee8";
Chart.defaults.plugins.legend.labels.color = "#1f2937";
Chart.defaults.plugins.tooltip.backgroundColor = "#1f2937";
Chart.defaults.plugins.tooltip.titleColor = "#ffffff";
Chart.defaults.plugins.tooltip.bodyColor = "#ffffff";
Chart.defaults.plugins.tooltip.borderColor = "rgba(15, 23, 42, 0.2)";

Chart.register({
    id: "etiquetasPorcentaje",
    afterDatasetsDraw(chart) {
        if (!["pie", "doughnut"].includes(chart.config.type)) return;

        const valores = chart.data.datasets[0]?.data || [];
        const total = valores.reduce((suma, valor) => suma + Number(valor || 0), 0);
        if (!total) return;

        const { ctx } = chart;
        const meta = chart.getDatasetMeta(0);
        ctx.save();
        // El contorno oscuro conserva la lectura aun sobre las secciones amarillas.
        ctx.font = "700 14px Montserrat, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        meta.data.forEach((elemento, indice) => {
            const valor = Number(valores[indice] || 0);
            if (!valor) return;
            const porcentaje = (valor / total) * 100;
            if (porcentaje < 5) return;
            const etiqueta = `${porcentaje.toFixed(1)}%`;
            const posicion = elemento.getCenterPoint();
            ctx.lineWidth = 3;
            ctx.strokeStyle = "rgba(255, 255, 255, .9)";
            ctx.strokeText(etiqueta, posicion.x, posicion.y);
        ctx.fillStyle = "#1f2937";
            ctx.fillText(etiqueta, posicion.x, posicion.y);
        });
        ctx.restore();
    }
});

function formatoNumero(valor, decimales = 0) {
    return Number(valor || 0).toLocaleString("es-MX", {
        minimumFractionDigits: decimales,
        maximumFractionDigits: decimales
    });
}

function crearGrafica(id, configuracion) {
    const lienzo = typeof id === "string" ? document.getElementById(id) : id;
    const clave = typeof id === "string" ? id : lienzo.id;
    // Chart.getChart evita reutilizar un canvas si el registro local se pierde.
    const graficaAnterior = graficas[clave] || Chart.getChart(lienzo);
    if (graficaAnterior) graficaAnterior.destroy();
    graficas[clave] = new Chart(lienzo, configuracion);
}

function irAPregunta(destino) {
    const acciones = {
        prediccion: () => prediccionFallas(),
        agrupamiento: () => agruparMaquinas(),
        tiemposMuertos: () => document.getElementById("graficaTiempoMuertoMaquina")
    };
    const objetivo = (acciones[destino] && acciones[destino]()) || document.getElementById(destino);
    const elemento = objetivo instanceof HTMLElement ? objetivo : (
        destino === "prediccion" || destino === "agrupamiento"
            ? document.getElementById("panelResultadoAnalisis")
            : document.getElementById("graficaTiempoMuertoMaquina")
    );
    elemento?.scrollIntoView({ behavior: "smooth", block: "center" });
    elemento?.closest(".card")?.classList.add("question-target");
    setTimeout(() => elemento?.closest(".card")?.classList.remove("question-target"), 1600);
}

function alternarComparacion() {
    const detalle = document.getElementById("detalleComparacion");
    const boton = document.getElementById("botonComparacion");
    const estaVisible = !detalle.classList.contains("is-hidden");

    detalle.classList.toggle("is-hidden", estaVisible);
    boton.textContent = estaVisible
        ? "Ver comparaciÃ³n detallada"
        : "Ocultar comparaciÃ³n detallada";
    boton.setAttribute("aria-expanded", String(!estaVisible));
}

function opcionesCirculares(unidad) {
    return {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: "bottom",
                labels: {
                    color: "#1f2937",
                    boxWidth: 12,
                    padding: 12,
                    font: { size: 12, weight: "600" },
                    generateLabels(chart) {
                        const valores = chart.data.datasets[0].data;
                        const total = valores.reduce((suma, valor) => suma + Number(valor || 0), 0);
                        return chart.data.labels.map((etiqueta, indice) => {
                            const valor = Number(valores[indice] || 0);
                            const porcentaje = total ? (valor / total) * 100 : 0;
                            return {
                                text: `${etiqueta}: ${formatoNumero(valor, 2)} ${unidad} (${porcentaje.toFixed(1)}%)`,
                                fillStyle: chart.data.datasets[0].backgroundColor[indice],
                                hidden: !chart.getDataVisibility(indice),
                                index: indice
                            };
                        });
                    }
                }
            },
            tooltip: {
                callbacks: {
                    label(contexto) {
                        const valores = contexto.dataset.data;
                        const total = valores.reduce((suma, valor) => suma + Number(valor || 0), 0);
                        const valor = Number(contexto.raw || 0);
                        const porcentaje = total ? (valor / total) * 100 : 0;
                        return `${contexto.label}: ${formatoNumero(valor, 2)} ${unidad} (${porcentaje.toFixed(1)}%)`;
                    }
                }
            }
        }
    };
}



// ==========================================
// DASHBOARD
// ==========================================

async function cargarDashboard() {

    const respuesta =
        await fetch(
            API + "dashboard/"
        );

    const datos =
        await respuesta.json();


    document.getElementById(
        "productos"
    ).textContent =
        datos.productos;


    document.getElementById(
        "maquinas"
    ).textContent =
        datos.maquinas;


    document.getElementById(
        "producciones"
    ).textContent =
        datos.producciones;


    document.getElementById(
        "paros"
    ).textContent =
        datos.paros;

}



// ==========================================
// PRODUCCIÃ“N
// ==========================================

async function cargarProduccion() {

    const respuesta =
        await fetch(
            API + "produccion/"
        );

    const datos =
        await respuesta.json();


    document.getElementById(
        "produccionTotal"
    ).textContent =
        datos.cantidad_producida;


    document.getElementById(
        "productividad"
    ).textContent =
        datos.productividad;

}



// ==========================================
// CALIDAD
// ==========================================

async function cargarCalidad() {

    const respuesta =
        await fetch(
            API + "calidad/"
        );

    const datos =
        await respuesta.json();


    document.getElementById(
        "revisados"
    ).textContent =
        datos.cantidad_revisada;


    document.getElementById(
        "aprobados"
    ).textContent =
        datos.cantidad_aprobada;


    document.getElementById(
        "defectuosos"
    ).textContent =
        datos.cantidad_defectuosa;


    document.getElementById(
        "porcentajeDefectos"
    ).textContent =
        datos.porcentaje_defectos
        + "%";

}



// ==========================================
// PAROS
// ==========================================

async function cargarParos() {

    const respuesta =
        await fetch(
            API + "paros/"
        );

    const datos =
        await respuesta.json();


    document.getElementById(
        "tiempoMuerto"
    ).textContent =
        datos.tiempo_muerto_horas
        + " h";

}



// ==========================================
// PRODUCTOS DEFECTUOSOS
// ==========================================

async function cargarDefectos() {
    const respuesta = await fetch(API + "productos-defectos/");
    const datos = await respuesta.json();
    datosGraficasGenerales.defectos = datos;

    crearGrafica("graficaDefectos", {
            type: "bar",
            data: {
                labels: datos.map(x => x.producto),
                datasets: [{
                    label: "Defectos registrados",
                    data: datos.map(x => x.defectos),
                    backgroundColor: "#e67e22",
                    borderColor: "#d96d12",
                    borderWidth: 1,
                    borderRadius: 5
                }]
            },
            options: {
                indexAxis: "y",
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        beginAtZero: true,
                        ticks: { color: "#1f2937", font: { size: 10, weight: "bold" } },
                        grid: { color: "#e9eef5" }
                    },
                    y: {
                        ticks: { color: "#1f2937", font: { size: 10 } },
                        grid: { display: false }
                    }
                },
                plugins: {
                    legend: {
                        display: true,
                        labels: { color: "#1f2937", font: { size: 11, weight: "bold" }, padding: 15 }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return context.dataset.label + ": " + context.raw + " defectos";
                            }
                        }
                    }
                }
            }
    });

}



// ==========================================
// CAUSAS DE PARO
// ==========================================

async function cargarCausas() {

    const respuesta =
        await fetch(
            API + "causas-paro/"
        );

    const datos =
        await respuesta.json();

    datosGraficasGenerales.causasParo = datos;

    crearGrafica(

        "graficaParos",

        {
            type: "pie",
            data: {
                labels: datos.map(x => x.causa),
                datasets: [{
                    data: datos.map(x => x.minutos),
                    backgroundColor: coloresGrafica,
                    borderColor: "#1e2022",
                    borderWidth: 2
                }]
            },
            options: opcionesCirculares("min")
        }

    );

}



// ==========================================
// MÃQUINAS
// ==========================================

async function cargarMaquinas() {
    const respuesta = await fetch(API + "maquinas-fallas/");
    const datos = await respuesta.json();
    datosGraficasGenerales.fallasMaquinas = datos;

    crearGrafica("graficaMaquinas", {
            type: "bar",
            data: {
                labels: datos.map(x => x.maquina),
                datasets: [{
                    label: "Fallas registradas",
                    data: datos.map(x => x.fallas),
                    backgroundColor: "#ff846e",
                    borderColor: "#ff6b50",
                    borderWidth: 1,
                    borderRadius: 5
                }]
            },
            options: {
                indexAxis: "y",
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        beginAtZero: true,
                        ticks: { color: "#1f2937", font: { size: 10, weight: "bold" } },
                        grid: { color: "#e9eef5" }
                    },
                    y: {
                        ticks: { color: "#1f2937", font: { size: 10 } },
                        grid: { display: false }
                    }
                },
                plugins: {
                    legend: {
                        display: true,
                        labels: { color: "#1f2937", font: { size: 11, weight: "bold" }, padding: 15 }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return context.dataset.label + ": " + context.raw + " fallas";
                            }
                        }
                    }
                }
            }
    });

}



// ==========================================
// MANTENIMIENTO
// ==========================================

async function cargarMantenimiento() {

    const respuesta =
        await fetch(
            API + "mantenimiento/"
        );

    const datos =
        await respuesta.json();

    datosGraficasGenerales.mantenimiento = [
        { tipo: "Preventivo", cantidad: Number(datos.preventivos || 0) },
        { tipo: "Correctivo", cantidad: Number(datos.correctivos || 0) }
    ];

    crearGrafica(

        "graficaMantenimiento",

        {
            type: "doughnut",
            data: {
                labels: ["Preventivo", "Correctivo"],
                datasets: [{
                    data: [datos.preventivos, datos.correctivos],
                    backgroundColor: ["#78d49a", "#ff846e"],
                    borderColor: "#1e2022",
                    borderWidth: 2
                }]
            },
            options: opcionesCirculares("servicios")
        }

    );

}



function opcionesBarrasDecision(unidad) {
    return {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: "y",
        scales: {
            x: { beginAtZero: true, ticks: { color: "#1f2937" }, grid: { color: "#d8dee8" } },
            y: { ticks: { color: "#1f2937" }, grid: { display: false } }
        },
        plugins: {
            legend: { display: false },
            tooltip: {
                callbacks: {
                    label(contexto) {
                        return `${contexto.dataset.label}: ${formatoNumero(contexto.raw, 2)} ${unidad}`;
                    }
                }
            }
        }
    };
}

function crearGraficaBarrasDecision(id, etiquetas, valores, etiqueta, unidad, color) {
    crearGrafica(id, {
        type: "bar",
        data: {
            labels: etiquetas,
            datasets: [{
                label: etiqueta,
                data: valores,
                backgroundColor: color,
                borderRadius: 5,
                maxBarThickness: 34
            }]
        },
        options: opcionesBarrasDecision(unidad)
    });
}

function textoSeguro(valor) {
    const contenedor = document.createElement("div");
    contenedor.textContent = String(valor ?? "Sin dato");
    return contenedor.innerHTML;
}

function crearTablaDetalle(encabezados, filas) {
    return `<div class="table-responsive"><table class="table detail-table"><thead><tr>${encabezados.map(x => `<th>${textoSeguro(x)}</th>`).join("")}</tr></thead><tbody>${filas.map(fila => `<tr>${fila.map(celda => `<td>${textoSeguro(celda)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}

function generarAnalisisReporte(tipo, reporte, datos, participacion) {
    const promedio = datos.length ? reporte.total / datos.length : 0;
    const variacion = datos.length > 1
        ? Math.max(...datos.map(reporte.valor)) - Math.min(...datos.map(reporte.valor))
        : 0;
    const mensajes = {
        productos: ["La producciÃ³n estÃ¡ concentrada en los productos destacados.", "Usa esta tendencia para planear capacidad, inventario y requerimientos de materiales."],
        materiales: ["El material lÃ­der concentra una parte importante del costo de insumos.", "Si se mantiene este patrÃ³n, prioriza su abastecimiento y revisa oportunidades de reducir merma."],
        maquinas: ["El tiempo muerto identifica el equipo que merece atenciÃ³n primero.", "Si la frecuencia y duraciÃ³n se mantienen, programa mantenimiento preventivo antes del siguiente ciclo de producciÃ³n."],
        lineas: ["La productividad se calcula con el tiempo efectivo de cada lÃ­nea.", "Compara lÃ­neas con menor resultado y revisa paros, carga de trabajo y disponibilidad de equipo."],
        operadores: ["La productividad permite detectar prÃ¡cticas de trabajo que se pueden replicar.", "Da seguimiento a la tendencia por turno y valida calidad antes de usarla como referencia de desempeÃ±o."],
        defectos: ["Los defectos se concentran en los productos con mayor incidencia.", "Si el patrÃ³n continÃºa, revisa parÃ¡metros de proceso e inspecciÃ³n antes de incrementar el volumen."],
        causasParo: ["La causa principal representa la mayor oportunidad de reducir tiempo detenido.", "Si se repite en los prÃ³ximos registros, prioriza una acciÃ³n correctiva sobre esta causa y mide su impacto."],
        fallasMaquinas: ["La mÃ¡quina con mÃ¡s fallas es el principal foco de riesgo operativo.", "Si la frecuencia histÃ³rica se mantiene, conviene planear refacciones y una revisiÃ³n preventiva."],
        mantenimiento: ["La distribuciÃ³n permite evaluar el balance entre mantenimiento preventivo y correctivo.", "Un aumento sostenido del correctivo es una seÃ±al para reforzar el plan preventivo y revisar causas raÃ­z."]
    };
    const [interpretacion, recomendacion] = mensajes[tipo] || ["Este reporte resume el comportamiento registrado.", "ContinÃºa registrando datos para mejorar la precisiÃ³n del anÃ¡lisis."];
    return {
        interpretacion,
        recomendacion,
        promedio,
        variacion,
        pronostico: `Con ${datos.length} registros disponibles, el promedio histÃ³rico es ${formatoNumero(promedio, 2)} ${reporte.unidad}. Si el comportamiento se mantiene, el siguiente periodo podrÃ­a mantenerse cerca de ese promedio; la variaciÃ³n observada es de ${formatoNumero(variacion, 2)}.`
    };
}

function obtenerValorTexto(item, claves, valorDefecto = "â€”") {
    if (!item) return valorDefecto;
    for (const clave of claves) {
        const valor = item[clave];
        if (valor !== undefined && valor !== null && valor !== "") return valor;
    }
    return valorDefecto;
}

function obtenerValorNumero(item, claves, valorDefecto = 0) {
    if (!item) return Number(valorDefecto || 0);
    for (const clave of claves) {
        const valor = item[clave];
        if (valor !== undefined && valor !== null && valor !== "") {
            const numero = Number(valor);
            if (!Number.isNaN(numero)) return numero;
        }
    }
    return Number(valorDefecto || 0);
}

function obtenerReporteExportable(tipo) {
    const datos = datosAnalisisDecision[tipo] || datosGraficasGenerales[tipo] || [];
    const configuraciones = {
        productos: {
            titulo: "ProducciÃ³n por producto",
            unidad: "unidades producidas",
            nombre: x => obtenerValorTexto(x, ["producto", "nombre", "producto_nombre"], "Sin producto"),
            valor: x => obtenerValorNumero(x, ["cantidad_producida", "cantidad", "produccion"], 0),
            columnas: ["Producto", "Unidades", "Tiempo (min)", "Productividad (unid./min)"],
            filas: datos.map(x => [
                obtenerValorTexto(x, ["producto", "nombre", "producto_nombre"], "Sin producto"),
                formatoNumero(obtenerValorNumero(x, ["cantidad_producida", "cantidad", "produccion"], 0)),
                formatoNumero(obtenerValorNumero(x, ["duracion_minutos", "tiempo_produccion_minutos", "tiempo_minutos"], 0), 2),
                formatoNumero(obtenerValorNumero(x, ["duracion_minutos", "tiempo_produccion_minutos", "tiempo_minutos"], 0) ? obtenerValorNumero(x, ["cantidad_producida", "cantidad", "produccion"], 0) / obtenerValorNumero(x, ["duracion_minutos", "tiempo_produccion_minutos", "tiempo_minutos"], 0) : 0, 2)
            ])
        },
        materiales: {
            titulo: "Consumo de materia prima",
            unidad: "costo consumido",
            nombre: x => obtenerValorTexto(x, ["materia_prima", "nombre", "material"], "Sin material"),
            valor: x => obtenerValorNumero(x, ["costo_consumido", "costo"], 0),
            columnas: ["Material", "Cantidad", "Unidad", "Costo consumido", "Productos relacionados"],
            filas: datos.map(x => [
                obtenerValorTexto(x, ["materia_prima", "nombre", "material"], "Sin material"),
                formatoNumero(obtenerValorNumero(x, ["cantidad_consumida", "cantidad"], 0), 2),
                obtenerValorTexto(x, ["unidad", "unidad_medida"], "â€”"),
                `$${formatoNumero(obtenerValorNumero(x, ["costo_consumido", "costo"], 0), 2)}`,
                obtenerValorTexto(x, ["productos", "producto", "tipos_producto"], "Sin producto")
            ])
        },
        maquinas: {
            titulo: "Tiempo muerto por mÃ¡quina",
            unidad: "minutos de tiempo muerto",
            nombre: x => obtenerValorTexto(x, ["maquina", "nombre", "maquina_nombre"], "Sin mÃ¡quina"),
            valor: x => obtenerValorNumero(x, ["tiempo_muerto_minutos", "minutos"], 0),
            columnas: ["MÃ¡quina", "Paros", "Tiempo muerto (min)", "Promedio por paro (min)"],
            filas: datos.map(x => [
                obtenerValorTexto(x, ["maquina", "nombre", "maquina_nombre"], "Sin mÃ¡quina"),
                formatoNumero(obtenerValorNumero(x, ["paros", "cantidad"], 0)),
                formatoNumero(obtenerValorNumero(x, ["tiempo_muerto_minutos", "minutos"], 0), 2),
                formatoNumero(obtenerValorNumero(x, ["paros", "cantidad"], 0) ? obtenerValorNumero(x, ["tiempo_muerto_minutos", "minutos"], 0) / obtenerValorNumero(x, ["paros", "cantidad"], 0) : 0, 2)
            ])
        },
        lineas: {
            titulo: "Eficiencia por lÃ­nea",
            unidad: "unidades producidas",
            nombre: x => obtenerValorTexto(x, ["linea", "linea_produccion", "nombre"], "Sin lÃ­nea"),
            valor: x => obtenerValorNumero(x, ["productividad", "produccion", "cantidad_producida"], 0),
            columnas: ["LÃ­nea", "ProducciÃ³n", "Productividad", "Tiempo efectivo (min)", "Tiempo muerto (min)"],
            filas: datos.map(x => [
                obtenerValorTexto(x, ["linea", "linea_produccion", "nombre"], "Sin lÃ­nea"),
                formatoNumero(obtenerValorNumero(x, ["produccion", "cantidad_producida"], 0)),
                `${formatoNumero(obtenerValorNumero(x, ["productividad"], 0), 2)} unid./min`,
                formatoNumero(obtenerValorNumero(x, ["tiempo_efectivo_minutos", "tiempo_produccion_minutos"], 0), 2),
                formatoNumero(obtenerValorNumero(x, ["tiempo_muerto_minutos", "tiempo_muerto"], 0), 2)
            ])
        },
        operadores: {
            titulo: "Productividad de operadores",
            unidad: "unid./min",
            nombre: x => obtenerValorTexto(x, ["nombre", "operador", "empleado"], "Sin operador"),
            valor: x => obtenerValorNumero(x, ["productividad", "produccion"], 0),
            columnas: ["Operador", "Turno", "LÃ­nea", "ProducciÃ³n", "Productividad", "Defectos"],
            filas: datos.map(x => [
                obtenerValorTexto(x, ["nombre", "operador", "empleado"], "Sin operador"),
                obtenerValorTexto(x, ["turno"], "â€”"),
                obtenerValorTexto(x, ["linea_produccion", "linea"], "â€”"),
                formatoNumero(obtenerValorNumero(x, ["produccion", "cantidad_producida"], 0)),
                `${formatoNumero(obtenerValorNumero(x, ["productividad"], 0), 2)} unid./min`,
                formatoNumero(obtenerValorNumero(x, ["defectos", "cantidad_defectuosa"], 0))
            ])
        },
        factoresDefectos: {
            titulo: "Factores asociados a defectos",
            unidad: "% de defectos",
            nombre: x => `${obtenerValorTexto(x, ["variable"], "Sin variable")}: ${obtenerValorTexto(x, ["valor"], "Sin valor")}`,
            valor: x => obtenerValorNumero(x, ["porcentaje_defectos", "defectos"], 0),
            columnas: ["Variable", "Valor", "% de defectos"],
            filas: datos.map(x => [
                obtenerValorTexto(x, ["variable"], "Sin variable"),
                obtenerValorTexto(x, ["valor"], "Sin valor"),
                `${formatoNumero(obtenerValorNumero(x, ["porcentaje_defectos"], 0), 2)}%`
            ])
        }
    };
    const generales = {
        defectos: ["Productos con mÃ¡s defectos", "defectos registrados", ["producto", "nombre"], ["defectos", "cantidad_defectuosa"], ["Producto", "Defectos"]],
        causasParo: ["Principales causas de paro", "minutos de paro", ["causa", "nombre"], ["minutos", "duracion_minutos"], ["Causa", "Tiempo detenido (min)"]],
        fallasMaquinas: ["MÃ¡quinas con mÃ¡s fallas", "fallas registradas", ["maquina", "nombre", "maquina_nombre"], ["fallas", "cantidad"], ["MÃ¡quina", "Fallas"]],
        mantenimiento: ["Mantenimiento", "servicios realizados", ["tipo", "tipo_mantenimiento", "nombre"], ["cantidad", "servicios", "correctivos", "preventivos"], ["Tipo de mantenimiento", "Servicios"]]
    };
    if (generales[tipo]) {
        const [titulo, unidad, clavesNombre, clavesValor, columnas] = generales[tipo];
        configuraciones[tipo] = {
            titulo,
            unidad,
            nombre: x => obtenerValorTexto(x, clavesNombre, "Sin dato"),
            valor: x => obtenerValorNumero(x, clavesValor, 0),
            columnas: [...columnas, "ParticipaciÃ³n"],
            filas: datos.map(x => [
                obtenerValorTexto(x, clavesNombre, "Sin dato"),
                formatoNumero(obtenerValorNumero(x, clavesValor, 0), 2),
                ""
            ])
        };
    }
    const reporte = configuraciones[tipo];
    if (!reporte || !datos.length) return null;
    reporte.total = datos.reduce((suma, item) => suma + reporte.valor(item), 0);
    reporte.lider = [...datos].sort((a, b) => reporte.valor(b) - reporte.valor(a))[0];
    if (generales[tipo]) {
        reporte.filas.forEach((fila, indice) => {
            fila[fila.length - 1] = `${formatoNumero(reporte.total ? (reporte.valor(datos[indice]) / reporte.total) * 100 : 0, 1)}%`;
        });
    }
    return { datos, reporte };
}

function nombreArchivoReporte(titulo, extension) {
    const fecha = new Date().toISOString().slice(0, 10);
    return `${titulo.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/gi, "-").replace(/(^-|-$)/g, "").toLowerCase()}-${fecha}.${extension}`;
}

function crearLienzoExportable(lienzo) {
    if (!lienzo || !lienzo.width || !lienzo.height) return null;
    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = lienzo.width;
    exportCanvas.height = lienzo.height;
    const contexto = exportCanvas.getContext("2d");
    contexto.fillStyle = "#ffffff";
    contexto.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
    contexto.drawImage(lienzo, 0, 0, exportCanvas.width, exportCanvas.height);
    return exportCanvas;
}

async function cargarDatosReporteSiFaltan() {
    if (datosReportesCargados) return;

    const contenido = document.getElementById("contenidoReportes");
    const boton = document.getElementById("botonReportes");
    const estado = document.getElementById("estadoReportes");

    if (boton) {
        boton.disabled = true;
        boton.textContent = "Cargando datos del reporteâ€¦";
    }
    if (estado) {
        estado.textContent = "Preparando datos para exportaciÃ³nâ€¦";
    }
    if (contenido) {
        contenido.classList.remove("is-hidden");
    }

    try {
        await Promise.all([
            cargarDashboard(), cargarProduccion(), cargarCalidad(), cargarParos(),
            cargarDefectos(), cargarCausas(), cargarMaquinas(), cargarMantenimiento(),
            cargarAnalisisDecision()
        ]);
        datosReportesCargados = true;
        reportesVisibles = true;
        if (estado) {
            estado.textContent = "Reporte listo para exportar.";
        }
    } catch (error) {
        console.error("No se pudo preparar el reporte para exportar:", error);
        throw error;
    } finally {
        if (boton) {
            boton.disabled = false;
            boton.textContent = "Ocultar grÃ¡ficas e informaciÃ³n";
        }
    }
}

async function generarVistaPreviaExportacion(tipo, formato) {
    try {
        await cargarDatosReporteSiFaltan();
    } catch (error) {
        alert("No fue posible cargar los datos del reporte para exportar.");
        return;
    }

    const resultado = obtenerReporteExportable(tipo);
    if (!resultado) {
        alert("AÃºn no hay datos para exportar. Primero muestra y carga el reporte.");
        return;
    }

    const { datos, reporte } = resultado;
    const participacion = reporte.total ? (reporte.valor(reporte.lider) / reporte.total) * 100 : 0;
    const analisis = generarAnalisisReporte(tipo, reporte, datos, participacion);
    const modal = document.getElementById("modalDetalleReporte");
    const titulo = document.getElementById("tituloDetalleReporte");
    const contenido = document.getElementById("contenidoDetalleReporte");
    const footer = modal.querySelector(".detail-modal__footer");

    titulo.textContent = `Vista previa - ${reporte.titulo}`;
    contenido.innerHTML = `
        <div class="export-preview">
            <div class="export-preview__brand">
                <div>
                    <span>EX-Prot</span>
                    <strong>Reporte detallado</strong>
                </div>
                <small>${new Date().toLocaleString("es-MX")}</small>
            </div>
            <div class="export-preview__summary">
                <div>
                    <span>Total analizado</span>
                    <strong>${formatoNumero(reporte.total, 2)} ${reporte.unidad}</strong>
                </div>
                <div>
                    <span>Registros</span>
                    <strong>${formatoNumero(datos.length)}</strong>
                </div>
                <div>
                    <span>Indicador destacado</span>
                    <strong>${textoSeguro(reporte.nombre(reporte.lider))}</strong>
                </div>
            </div>
            <div class="export-preview__insight">
                <h4>Hallazgo principal</h4>
                <p><strong>${textoSeguro(reporte.nombre(reporte.lider))}</strong> tiene el valor mÃ¡s alto con <strong>${formatoNumero(reporte.valor(reporte.lider), 2)}</strong> y representa <strong>${formatoNumero(participacion, 1)}%</strong> del total.</p>
            </div>
            <div class="export-preview__analysis">
                <h4>InterpretaciÃ³n</h4>
                <p>${textoSeguro(analisis.interpretacion)}</p>
                <p><strong>Lectura histÃ³rica:</strong> ${textoSeguro(analisis.pronostico)}</p>
                <p><strong>AcciÃ³n sugerida:</strong> ${textoSeguro(analisis.recomendacion)}</p>
            </div>
            <div class="export-preview__table-wrap">
                <h4>Desglose completo</h4>
                <div class="table-responsive">
                    <table class="table export-preview__table">
                        <thead>
                            <tr>${reporte.columnas.map(columna => `<th>${textoSeguro(columna)}</th>`).join("")}</tr>
                        </thead>
                        <tbody>
                            ${reporte.filas.map(fila => `<tr>${fila.map(celda => `<td>${textoSeguro(celda)}</td>`).join("")}</tr>`).join("")}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    footer.innerHTML = `
        <button class="btn btn-secondary" type="button" onclick="cerrarDetalle()">Cerrar</button>
        <div class="d-flex gap-2">
            <button class="btn btn-success" type="button" onclick="descargarReporte('${tipo}', 'excel')">Exportar Excel</button>
            <button class="btn btn-danger" type="button" onclick="descargarReporte('${tipo}', 'pdf')">Exportar PDF</button>
        </div>
    `;

    modal.showModal();
}

function exportarExcel(reporte, analisis) {
    if (!window.XLSX) throw new Error("La biblioteca de Excel no estÃ¡ disponible.");

    const colorPrincipal = "1F2937";
    const colorAcento = "D96D12";
    const colorSuave = "F8FAFC";
    const colorBorde = "D8DEE8";
    const colorGrisClaro = "E9EEF5";
    const borde = { style: "thin", color: { rgb: colorBorde } };

    const estiloTitulo = {
        font: { name: "Montserrat", sz: 18, bold: true, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: colorPrincipal } },
        border: { top: borde, bottom: borde, left: borde, right: borde },
        alignment: { horizontal: "center", vertical: "center" }
    };
    const estiloSubtitulo = {
        font: { name: "Montserrat", sz: 11, bold: true, color: { rgb: "64748B" } },
        fill: { fgColor: { rgb: "E9EEF5" } },
        border: { top: borde, bottom: borde, left: borde, right: borde },
        alignment: { horizontal: "left", vertical: "center" }
    };
    const estiloSeccion = {
        font: { name: "Montserrat", sz: 11, bold: true, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: colorAcento } },
        border: { top: borde, bottom: borde, left: borde, right: borde },
        alignment: { horizontal: "left", vertical: "center" }
    };
    const estiloEtiqueta = {
        font: { name: "Montserrat", sz: 9, bold: true, color: { rgb: "1F2937" } },
        fill: { fgColor: { rgb: colorGrisClaro } },
        border: { top: borde, bottom: borde, left: borde, right: borde },
        alignment: { horizontal: "left", vertical: "center" }
    };
    const estiloValor = {
        font: { name: "Montserrat", sz: 10, bold: true, color: { rgb: colorPrincipal } },
        fill: { fgColor: { rgb: "FFFFFF" } },
        border: { top: borde, bottom: borde, left: borde, right: borde },
        alignment: { horizontal: "left", vertical: "center", wrapText: false }
    };
    const estiloTexto = {
        font: { name: "Arial", sz: 9, color: { rgb: "1F2937" } },
        fill: { fgColor: { rgb: "FFFFFF" } },
        border: { top: borde, bottom: borde, left: borde, right: borde },
        alignment: { horizontal: "left", vertical: "top", wrapText: true }
    };
    const estiloCabeceraTabla = {
        font: { name: "Montserrat", sz: 10, bold: true, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: colorPrincipal } },
        border: { top: borde, bottom: borde, left: borde, right: borde },
        alignment: { horizontal: "center", vertical: "center", wrapText: true }
    };
    const estiloFilaDatos = {
        font: { name: "Arial", sz: 9, color: { rgb: "1F2937" } },
        fill: { fgColor: { rgb: "FFFFFF" } },
        border: { top: borde, bottom: borde, left: borde, right: borde },
        alignment: { horizontal: "left", vertical: "center", wrapText: false }
    };
    const estiloFilaAlterna = {
        font: { name: "Arial", sz: 9, color: { rgb: "1F2937" } },
        fill: { fgColor: { rgb: colorSuave } },
        border: { top: borde, bottom: borde, left: borde, right: borde },
        alignment: { horizontal: "left", vertical: "center", wrapText: false }
    };

    const aplicarEstilo = (hoja, referencia, estilo) => {
        const rango = XLSX.utils.decode_range(referencia);
        for (let fila = rango.s.r; fila <= rango.e.r; fila++) {
            for (let columna = rango.s.c; columna <= rango.e.c; columna++) {
                const celda = XLSX.utils.encode_cell({ r: fila, c: columna });
                if (hoja[celda]) hoja[celda].s = estilo;
            }
        }
    };

    const aplicarAlturaFila = (hoja, filaInicio, filaFin, altura) => {
        if (!hoja["!rows"]) hoja["!rows"] = [];
        for (let i = filaInicio; i <= filaFin; i++) {
            hoja["!rows"][i] = { hpt: altura };
        }
    };

    const filasDesglose = reporte.filas.map(fila =>
        reporte.columnas.map((_, indice) => fila[indice] ?? "â€”")
    );
    const ultimaColumnaTabla = XLSX.utils.encode_col(reporte.columnas.length - 1);
    const filaFinalTabla = 14 + filasDesglose.length;

    const resumen = [
        ["EX-Prot | Reporte detallado", "", "", "", "", ""],
        [reporte.titulo, "", "", "", "", ""],
        [`Generado: ${new Date().toLocaleString("es-MX")}`, "", "", "", "", ""],
        [],
        ["Indicador destacado", reporte.nombre(reporte.lider), "Valor mÃ¡ximo", `${formatoNumero(reporte.valor(reporte.lider), 2)} ${reporte.unidad}`, "Registros", reporte.filas.length],
        ["Total analizado", `${formatoNumero(reporte.total, 2)} ${reporte.unidad}`, "ParticipaciÃ³n lÃ­der", `${formatoNumero(reporte.total ? (reporte.valor(reporte.lider) / reporte.total) * 100 : 0, 1)}%`, "", ""],
        [],
        ["Hallazgo principal", `${reporte.nombre(reporte.lider)} tiene el valor mÃ¡s alto con ${formatoNumero(reporte.valor(reporte.lider), 2)}.`],
        ["InterpretaciÃ³n", analisis.interpretacion],
        ["Lectura histÃ³rica", analisis.pronostico],
        ["AcciÃ³n sugerida", analisis.recomendacion],
        [],
        ["Desglose completo"],
        reporte.columnas,
        ...filasDesglose
    ];

    const hojaResumen = XLSX.utils.aoa_to_sheet(resumen);
    
    // ConfiguraciÃ³n de anchos de columna adaptativos
    const anchos = [];
    for (let i = 0; i < reporte.columnas.length; i++) {
        anchos.push({ wch: 20 });
    }
    hojaResumen["!cols"] = anchos;

    // Merges para tÃ­tulos y secciones
    hojaResumen["!merges"] = [
        { s: { r: 0, c: 0 }, e: { r: 0, c: Math.max(5, reporte.columnas.length - 1) } },
        { s: { r: 1, c: 0 }, e: { r: 1, c: Math.max(5, reporte.columnas.length - 1) } },
        { s: { r: 2, c: 0 }, e: { r: 2, c: Math.max(5, reporte.columnas.length - 1) } },
        { s: { r: 7, c: 0 }, e: { r: 7, c: 1 } },
        { s: { r: 8, c: 0 }, e: { r: 8, c: 1 } },
        { s: { r: 9, c: 0 }, e: { r: 9, c: 1 } },
        { s: { r: 10, c: 0 }, e: { r: 10, c: 1 } },
        { s: { r: 12, c: 0 }, e: { r: 12, c: Math.max(5, reporte.columnas.length - 1) } }
    ];

    // Alturas de fila
    aplicarAlturaFila(hojaResumen, 0, 0, 24);
    aplicarAlturaFila(hojaResumen, 1, 2, 18);
    aplicarAlturaFila(hojaResumen, 4, 6, 20);
    aplicarAlturaFila(hojaResumen, 7, 11, 30);
    aplicarAlturaFila(hojaResumen, 12, 12, 20);
    aplicarAlturaFila(hojaResumen, 13, 13, 22);

    // Aplicar estilos de encabezado
    aplicarEstilo(hojaResumen, "A1:F1", estiloTitulo);
    aplicarEstilo(hojaResumen, "A2:F2", estiloSubtitulo);
    aplicarEstilo(hojaResumen, "A3:F3", estiloSubtitulo);
    
    // Aplicar estilos de resumen
    aplicarEstilo(hojaResumen, "A5:F5", estiloEtiqueta);
    aplicarEstilo(hojaResumen, "A6:F6", estiloEtiqueta);
    aplicarEstilo(hojaResumen, "A8:F11", estiloTexto);
    
    // Aplicar estilos de secciÃ³n de desglose
    aplicarEstilo(hojaResumen, `A13:${XLSX.utils.encode_col(Math.max(5, reporte.columnas.length - 1))}13`, estiloSeccion);
    aplicarEstilo(hojaResumen, `A14:${ultimaColumnaTabla}14`, estiloCabeceraTabla);

    // Aplicar estilos alternados a datos
    if (filasDesglose.length) {
        const filaInicioDatos = 15;
        for (let i = 0; i < filasDesglose.length; i++) {
            const filaActual = filaInicioDatos + i;
            const estilo = i % 2 === 0 ? estiloFilaDatos : estiloFilaAlterna;
            aplicarEstilo(hojaResumen, `A${filaActual}:${ultimaColumnaTabla}${filaActual}`, estilo);
        }
    }

    hojaResumen["!ref"] = `A1:${ultimaColumnaTabla}${filaFinalTabla}`;
    hojaResumen["!autofilter"] = { ref: `A14:${ultimaColumnaTabla}${Math.max(filaFinalTabla, 14)}` };
    hojaResumen["!sheetViews"] = [{ showGridLines: false }];

    const libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, hojaResumen, "Resumen");
    XLSX.writeFile(libro, nombreArchivoReporte(reporte.titulo, "xlsx"));
}

function exportarPdf(reporte, analisis, tipo) {
    if (!window.jspdf) throw new Error("La biblioteca de PDF no estÃ¡ disponible.");

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    const margen = 15;
    const ancho = 268;
    const colorPrincipal = [31, 41, 55];
    const colorAcento = [217, 109, 18];
    const colorFondo = [248, 250, 252];

    // Encabezado profesional
    pdf.setFillColor(...colorPrincipal);
    pdf.rect(0, 0, 297, 25, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFont("Helvetica", "bold");
    pdf.setFontSize(18);
    pdf.text("EX-Prot", margen, 14);
    pdf.setFont("Helvetica", "normal");
    pdf.setFontSize(10);
    pdf.text("Sistema de Control Industrial", 160, 14);
    
    // LÃ­nea divisoria
    pdf.setDrawColor(...colorAcento);
    pdf.setLineWidth(1);
    pdf.line(margen, 26, 297 - margen, 26);

    // TÃ­tulo del reporte
    pdf.setTextColor(...colorPrincipal);
    pdf.setFont("Helvetica", "bold");
    pdf.setFontSize(14);
    let y = 32;
    pdf.text(reporte.titulo, margen, y);
    y += 7;

    pdf.setFont("Helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(100, 100, 100);
    pdf.text(`Generado: ${new Date().toLocaleString("es-MX")}`, margen, y);
    y += 6;
    pdf.text(`Total analizado: ${formatoNumero(reporte.total, 2)} ${reporte.unidad} | Registros: ${reporte.filas.length}`, margen, y);
    y += 10;

    // Tabla de indicadores clave
    const indicadoresTabla = [
        ["Indicador destacado", reporte.nombre(reporte.lider)],
        ["Valor mÃ¡ximo", `${formatoNumero(reporte.valor(reporte.lider), 2)}`],
        ["ParticipaciÃ³n", `${formatoNumero(reporte.total ? (reporte.valor(reporte.lider) / reporte.total) * 100 : 0, 1)}%`],
        ["InterpretaciÃ³n", analisis.interpretacion],
        ["AcciÃ³n sugerida", analisis.recomendacion]
    ];

    if (typeof pdf.autoTable === "function") {
        pdf.autoTable({
            startY: y,
            margin: { left: margen, right: margen },
            tableWidth: ancho,
            head: [["Concepto", "Detalle"]],
            body: indicadoresTabla,
            theme: "grid",
            styles: {
                fontSize: 8,
                cellPadding: 3,
                overflow: "linebreak",
                valign: "middle",
                textColor: colorPrincipal,
                lineColor: [216, 222, 232]
            },
            headStyles: {
                fillColor: colorAcento,
                textColor: [255, 255, 255],
                fontStyle: "bold",
                fontSize: 9
            },
            alternateRowStyles: {
                fillColor: colorFondo
            },
            columnStyles: {
                0: { cellWidth: 50, fontStyle: "bold" },
                1: { cellWidth: 180 }
            },
            didParseCell: function (cell) {
                if (cell.section === "body" && cell.column.index === 0) {
                    cell.cell.styles.fillColor = [229, 238, 245];
                }
            }
        });
        y = pdf.lastAutoTable.finalY + 10;
    }

    // GrÃ¡fica con mejor tamaÃ±o y calidad
    const lienzosPorReporte = {
        defectos: "graficaDefectos",
        causasParo: "graficaParos",
        fallasMaquinas: "graficaMaquinas",
        mantenimiento: "graficaMantenimiento",
        productos: "graficaProduccionProducto",
        materiales: "graficaConsumoMateriaPrima",
        maquinas: "graficaTiempoMuertoMaquina",
        lineas: "graficaEficienciaLinea",
        operadores: "graficaProductividadOperadores",
        factoresDefectos: "graficaFactoresDefectos"
    };
    
    const lienzo = document.getElementById(lienzosPorReporte[tipo]);
    if (lienzo && lienzo.width && lienzo.height) {
        // Verificar si necesitamos nueva pÃ¡gina
        if (y > 130) {
            pdf.addPage();
            y = margen;
        }
        
        try {
            // Crear canvas exportable con mejor resoluciÃ³n
            const lienzoExportable = crearLienzoExportable(lienzo);
            
            // Encabezado de secciÃ³n de grÃ¡fica
            pdf.setDrawColor(...colorAcento);
            pdf.setLineWidth(0.5);
            pdf.rect(margen, y - 2, ancho, 2, "F");
            
            pdf.setFont("Helvetica", "bold");
            pdf.setFontSize(11);
            pdf.setTextColor(...colorPrincipal);
            pdf.text("VisualizaciÃ³n del reporte", margen, y + 3);
            y += 8;
            
            // Aumentar tamaÃ±o y mejorar calidad de imagen
            const imagenData = lienzoExportable.toDataURL("image/png", 1.0);
            
            // Ajustar tamaÃ±o de la grÃ¡fica segÃºn tipo
            let anchoGrafica = 145;
            let altoGrafica = 80;
            
            // Para grÃ¡ficas de barras horizontales (defectos y mÃ¡quinas), ajustar proporciones
            if (tipo === "defectos" || tipo === "fallasMaquinas") {
                anchoGrafica = 150;
                altoGrafica = Math.min(90, 8 + (lienzo.width / lienzo.height) * 70);
            }
            
            pdf.addImage(imagenData, "PNG", margen, y, anchoGrafica, altoGrafica, undefined, "FAST");
            y += altoGrafica + 8;
        } catch (error) {
            console.error("Error al agregar imagen de grÃ¡fica:", error);
        }
    }

    // Nueva pÃ¡gina para desglose si es necesario
    if (y > 155) {
        pdf.addPage();
        y = margen;
    }

    // Desglose completo
    pdf.setDrawColor(...colorAcento);
    pdf.setLineWidth(0.5);
    pdf.rect(margen, y - 2, ancho, 2, "F");
    
    pdf.setFont("Helvetica", "bold");
    pdf.setFontSize(11);
    pdf.setTextColor(...colorPrincipal);
    pdf.text("Desglose completo", margen, y + 3);
    y += 8;

    // Normalizar filas para asegurar consistencia
    const filasTabla = reporte.filas.map(fila =>
        reporte.columnas.map((_, indice) => fila[indice] ?? "â€”")
    );

    if (typeof pdf.autoTable === "function") {
        pdf.autoTable({
            startY: y,
            margin: { left: margen, right: margen },
            tableWidth: ancho,
            head: [reporte.columnas],
            body: filasTabla,
            theme: "grid",
            styles: {
                fontSize: 7,
                cellPadding: 2,
                overflow: "linebreak",
                valign: "middle",
                textColor: colorPrincipal,
                lineColor: [216, 222, 232]
            },
            headStyles: {
                fillColor: colorPrincipal,
                textColor: [255, 255, 255],
                fontStyle: "bold",
                fontSize: 8,
                cellPadding: 3
            },
            alternateRowStyles: {
                fillColor: colorFondo
            },
            didParseCell: function (cell) {
                if (cell.section === "body") {
                    cell.cell.styles.fontSize = 7;
                    cell.cell.styles.textColor = colorPrincipal;
                }
            }
        });
    }

    pdf.save(nombreArchivoReporte(reporte.titulo, "pdf"));
}

async function descargarReporte(tipo, formato) {
    try {
        await cargarDatosReporteSiFaltan();
    } catch (error) {
        alert("No fue posible cargar los datos del reporte para exportar.");
        return;
    }

    const resultado = obtenerReporteExportable(tipo);
    if (!resultado) {
        alert("AÃºn no hay datos para exportar. Primero muestra y carga el reporte.");
        return;
    }

    const { datos, reporte } = resultado;
    const participacion = reporte.total ? (reporte.valor(reporte.lider) / reporte.total) * 100 : 0;
    const analisis = generarAnalisisReporte(tipo, reporte, datos, participacion);

    try {
        if (formato === "pdf") {
            exportarPdf(reporte, analisis, tipo);
        } else {
            exportarExcel(reporte, analisis);
        }
        cerrarDetalle();
    }
    catch (error) {
        console.error("Error al exportar el reporte:", error);
        alert("No fue posible generar el archivo. Recarga la pÃ¡gina para cargar las herramientas de PDF e intÃ©ntalo nuevamente.");
    }
}

async function exportarReporte(tipo, formato) {
    await generarVistaPreviaExportacion(tipo, formato);
}

function mostrarDetalle(tipo) {
    const datos = datosAnalisisDecision[tipo] || datosGraficasGenerales[tipo] || [];
    const modal = document.getElementById("modalDetalleReporte");
    const titulo = document.getElementById("tituloDetalleReporte");
    const contenido = document.getElementById("contenidoDetalleReporte");
    const configuraciones = {
        productos: {
            titulo: "ProducciÃ³n por producto",
            total: datos.reduce((suma, x) => suma + Number(x.cantidad_producida || 0), 0),
            unidad: "unidades producidas",
            lider: datos[0],
            nombre: x => x.producto,
            valor: x => Number(x.cantidad_producida || 0),
            columnas: ["Producto", "Unidades", "Tiempo (min)", "Productividad (unid./min)"],
            filas: datos.map(x => [x.producto, formatoNumero(x.cantidad_producida), formatoNumero(x.duracion_minutos, 2), formatoNumero(x.duracion_minutos ? x.cantidad_producida / x.duracion_minutos : 0, 2)])
        },
        materiales: {
            titulo: "Consumo de materia prima",
            total: datos.reduce((suma, x) => suma + Number(x.costo_consumido || 0), 0),
            unidad: "de costo consumido",
            lider: datos[0],
            nombre: x => x.materia_prima,
            valor: x => Number(x.costo_consumido || 0),
            columnas: ["Material", "Cantidad", "Unidad", "Costo consumido", "Productos relacionados"],
            filas: datos.map(x => [x.materia_prima, formatoNumero(x.cantidad_consumida, 2), x.unidad || "â€”", `$${formatoNumero(x.costo_consumido, 2)}`, x.productos || "Sin producto"])
        },
        maquinas: {
            titulo: "Tiempo muerto por mÃ¡quina",
            total: datos.reduce((suma, x) => suma + Number(x.tiempo_muerto_minutos || 0), 0),
            unidad: "minutos de tiempo muerto",
            lider: datos[0],
            nombre: x => x.maquina,
            valor: x => Number(x.tiempo_muerto_minutos || 0),
            columnas: ["MÃ¡quina", "Paros", "Tiempo muerto (min)", "Promedio por paro (min)"],
            filas: datos.map(x => [x.maquina, formatoNumero(x.paros), formatoNumero(x.tiempo_muerto_minutos, 2), formatoNumero(x.paros ? x.tiempo_muerto_minutos / x.paros : 0, 2)])
        },
        lineas: {
            titulo: "Eficiencia por lÃ­nea",
            total: datos.reduce((suma, x) => suma + Number(x.produccion || 0), 0),
            unidad: "unidades producidas",
            lider: [...datos].sort((a, b) => Number(b.productividad || 0) - Number(a.productividad || 0))[0],
            nombre: x => x.linea,
            valor: x => Number(x.productividad || 0),
            columnas: ["LÃ­nea", "ProducciÃ³n", "Productividad", "Tiempo efectivo (min)", "Tiempo muerto (min)"],
            filas: datos.map(x => [x.linea, formatoNumero(x.produccion), `${formatoNumero(x.productividad, 2)} unid./min`, formatoNumero(x.tiempo_efectivo_minutos, 2), formatoNumero(x.tiempo_muerto_minutos, 2)])
        },
        operadores: {
            titulo: "Productividad de operadores",
            total: datos.reduce((suma, x) => suma + Number(x.produccion || 0), 0),
            unidad: "unidades producidas",
            lider: [...datos].sort((a, b) => Number(b.productividad || 0) - Number(a.productividad || 0))[0],
            nombre: x => x.nombre,
            valor: x => Number(x.productividad || 0),
            columnas: ["Operador", "Turno", "LÃ­nea", "ProducciÃ³n", "Productividad", "Defectos"],
            filas: datos.map(x => [x.nombre, x.turno || "â€”", x.linea_produccion || "â€”", formatoNumero(x.produccion), `${formatoNumero(x.productividad, 2)} unid./min`, formatoNumero(x.defectos)])
        },
        factoresDefectos: {
            titulo: "Factores asociados a defectos",
            total: datos.reduce((suma, x) => suma + Number(x.porcentaje_defectos || 0), 0),
            unidad: "% de defectos acumulado",
            lider: [...datos].sort((a, b) => Number(b.porcentaje_defectos || 0) - Number(a.porcentaje_defectos || 0))[0],
            nombre: x => `${x.variable}: ${x.valor}`,
            valor: x => Number(x.porcentaje_defectos || 0),
            columnas: ["Variable", "Valor", "% de defectos"],
            filas: datos.map(x => [x.variable, x.valor, `${formatoNumero(x.porcentaje_defectos, 2)}%`])
        }
    };
    const detallesGenerales = {
        defectos: ["Productos con mÃ¡s defectos", "defectos registrados", "producto", "defectos", ["Producto", "Defectos"]],
        causasParo: ["Principales causas de paro", "minutos de paro", "causa", "minutos", ["Causa", "Tiempo detenido (min)"]],
        fallasMaquinas: ["MÃ¡quinas con mÃ¡s fallas", "fallas registradas", "maquina", "fallas", ["MÃ¡quina", "Fallas"]],
        mantenimiento: ["Mantenimiento", "servicios realizados", "tipo", "cantidad", ["Tipo de mantenimiento", "Servicios"]]
    };
    if (detallesGenerales[tipo]) {
        const [tituloGeneral, unidadGeneral, campoNombre, campoValor, encabezados] = detallesGenerales[tipo];
        const totalGeneral = datos.reduce((suma, x) => suma + Number(x[campoValor] || 0), 0);
        configuraciones[tipo] = {
            titulo: tituloGeneral,
            total: totalGeneral,
            unidad: unidadGeneral,
            lider: datos[0],
            nombre: x => x[campoNombre],
            valor: x => Number(x[campoValor] || 0),
            columnas: [...encabezados, "ParticipaciÃ³n"],
            filas: datos.map(x => [
                x[campoNombre],
                formatoNumero(x[campoValor], 2),
                `${formatoNumero(totalGeneral ? Number(x[campoValor] || 0) / totalGeneral * 100 : 0, 1)}%`
            ])
        };
    }
    const reporte = configuraciones[tipo];
    titulo.textContent = reporte.titulo;

    if (!datos.length) {
        contenido.innerHTML = '<p class="text-muted mb-0">No hay informaciÃ³n disponible para elaborar el reporte detallado.</p>';
    } else {
        const participacion = reporte.total ? (reporte.valor(reporte.lider) / reporte.total) * 100 : 0;
        const analisis = generarAnalisisReporte(tipo, reporte, datos, participacion);
        contenido.innerHTML = `
            <div class="detail-kpis">
                <div><span>Total analizado</span><strong>${tipo === "materiales" ? "$" : ""}${formatoNumero(reporte.total, 2)} ${tipo === "materiales" ? "" : reporte.unidad}</strong></div>
                <div><span>Registros</span><strong>${formatoNumero(datos.length)}</strong></div>
                <div><span>Indicador destacado</span><strong>${textoSeguro(reporte.nombre(reporte.lider))}</strong></div>
            </div>
            <section class="detail-chart-panel">
                <h4>VisualizaciÃ³n ampliada</h4>
                <div class="detail-chart"><canvas id="graficaDetalleReporte"></canvas></div>
            </section>
            <section class="detail-insight">
                <h4>Hallazgo principal</h4>
                <p><strong>${textoSeguro(reporte.nombre(reporte.lider))}</strong> tiene el valor mÃ¡s alto con <strong>${formatoNumero(reporte.valor(reporte.lider), 2)}</strong>. ${["materiales", "maquinas", "productos", "defectos", "causasParo", "fallasMaquinas", "mantenimiento"].includes(tipo) ? `Representa ${participacion.toFixed(1)}% del total analizado.` : "Revisa este resultado junto con la producciÃ³n y el tiempo efectivo para tomar decisiones."}</p>
            </section>
            <section class="detail-analysis">
                <h4>AnÃ¡lisis para la toma de decisiones</h4>
                <p>${textoSeguro(analisis.interpretacion)}</p>
                <p><strong>Lectura histÃ³rica:</strong> ${textoSeguro(analisis.pronostico)}</p>
                <p><strong>AcciÃ³n sugerida:</strong> ${textoSeguro(analisis.recomendacion)}</p>
                <small class="text-muted">La estimaciÃ³n usa Ãºnicamente los registros histÃ³ricos cargados; no sustituye una predicciÃ³n estadÃ­stica con series de tiempo completas.</small>
            </section>
            <section><h4>Desglose completo</h4>${crearTablaDetalle(reporte.columnas, reporte.filas)}</section>`;

        crearGrafica("graficaDetalleReporte", {
            type: ["causasParo", "mantenimiento"].includes(tipo) ? "doughnut" : "bar",
            data: {
                labels: datos.map(reporte.nombre),
                datasets: [{
                    label: reporte.unidad,
                    data: datos.map(reporte.valor),
                    backgroundColor: ["causasParo", "mantenimiento"].includes(tipo) ? coloresGrafica : "#e67e22",
                    borderColor: "#1e2022",
                    borderWidth: ["causasParo", "mantenimiento"].includes(tipo) ? 2 : 0,
                    borderRadius: 5,
                    maxBarThickness: 42
                }]
            },
            options: ["causasParo", "mantenimiento"].includes(tipo)
                ? opcionesCirculares(reporte.unidad)
                : opcionesBarrasDecision(reporte.unidad)
        });
    }
    modal.showModal();
}

function cerrarDetalle() {
    document.getElementById("modalDetalleReporte").close();
}


async function cargarAnalisisDecision() {

    const [productos, materiales, maquinas, lineas, operadores, factoresDefectos] = await Promise.all([
        fetch(API + "productos-produccion/").then(r => r.json()),
        fetch(API + "materia-prima-consumo/").then(r => r.json()),
        fetch(API + "maquinas-tiempo-muerto/").then(r => r.json()),
        fetch(API + "lineas/").then(r => r.json()),
        fetch(API + "operadores/").then(r => r.json()),
        fetch(API + "defectos-factores/").then(r => r.json())
    ]);

    Object.assign(datosAnalisisDecision, { productos, materiales, maquinas, lineas, operadores, factoresDefectos });

    crearGraficaBarrasDecision("graficaProduccionProducto", productos.map(x => x.producto), productos.map(x => x.cantidad_producida), "ProducciÃ³n", "unidades", "#e67e22");
    crearGraficaBarrasDecision("graficaConsumoMateriaPrima", materiales.map(x => x.materia_prima), materiales.map(x => x.cantidad_consumida), "Consumo", "unidades", "#78d49a");
    crearGraficaBarrasDecision("graficaTiempoMuertoMaquina", maquinas.map(x => x.maquina), maquinas.map(x => x.tiempo_muerto_minutos), "Tiempo muerto", "min", "#ff846e");
    crearGraficaBarrasDecision("graficaEficienciaLinea", lineas.map(x => x.linea), lineas.map(x => x.productividad), "Productividad", "unid./min", "#5dade2");
    crearGraficaBarrasDecision("graficaProductividadOperadores", operadores.map(x => x.nombre), operadores.map(x => x.productividad), "Productividad", "unid./min", "#bb8fce");
    const factoresPrincipales = factoresDefectos.slice(0, 10);
    crearGraficaBarrasDecision("graficaFactoresDefectos", factoresPrincipales.map(x => `${x.variable}: ${x.valor}`), factoresPrincipales.map(x => x.porcentaje_defectos), "Defectos", "%", "#d96d12");
}


// ==========================================
// PREDICCIÃ“N
// ==========================================

async function prediccionFallas() {
    await ejecutarAnalisis("botonPrediccion", "PredicciÃ³n de posibles fallas", "prediccion-fallas/");

}



// ==========================================
// K-MEANS
// ==========================================

async function agruparMaquinas() {
    await ejecutarAnalisis("botonKmeans", "Agrupamiento de mÃ¡quinas con K-Means", "agrupamiento-maquinas/");

}

function nivelRiesgo(probabilidad) {
    if (probabilidad >= 0.7) return "Alto";
    if (probabilidad >= 0.4) return "Medio";
    return "Bajo";
}

function renderizarPrediccionFallas(datos) {
    if (!datos.predicciones) {
        return `<div class="analysis-message"><h6>AÃºn no se puede generar una predicciÃ³n</h6><p>${textoSeguro(datos.mensaje || "No hay datos suficientes.")}</p><p class="mb-0">Registra las condiciones y los mantenimientos de mÃ¡s mÃ¡quinas para que el sistema pueda comparar casos con y sin fallas.</p></div>`;
    }
    const predicciones = [...datos.predicciones].sort((a, b) => b.probabilidad_falla - a.probabilidad_falla);
    const principal = predicciones[0];
    const precision = Number(datos.precision_prueba || 0) * 100;
    return `
        <div class="analysis-explanation"><h6>Â¿QuÃ© significa este anÃ¡lisis?</h6><p>El sistema compara las condiciones actuales de cada mÃ¡quina con casos anteriores que tuvieron o no tuvieron fallas. El resultado es una <strong>estimaciÃ³n de riesgo</strong>, no una garantÃ­a de que ocurra una falla.</p></div>
        <div class="analysis-summary"><div><span>MÃ¡quinas analizadas</span><strong>${formatoNumero(datos.registros)}</strong></div><div><span>Mayor atenciÃ³n</span><strong>${textoSeguro(principal.maquina)}</strong></div><div><span>Riesgo estimado</span><strong>${(Number(principal.probabilidad_falla) * 100).toFixed(1)}% Â· ${nivelRiesgo(Number(principal.probabilidad_falla))}</strong></div></div>
        <div class="analysis-recommendation"><strong>QuÃ© hacer ahora:</strong> revisa primero <strong>${textoSeguro(principal.maquina)}</strong>. Su resultado es el mÃ¡s alto del grupo; verifica temperatura, vibraciÃ³n, presiÃ³n, horas de operaciÃ³n y mantenimientos pendientes.</div>
        <section class="analysis-note"><h6>QuÃ© tan confiable es la estimaciÃ³n</h6><p>En la prueba interna, el modelo acertÃ³ <strong>${precision.toFixed(0)}%</strong> de los casos evaluados. Esta medida puede cambiar cuando se agregan nuevos registros. Para mejorarla, registra de forma constante las condiciones de operaciÃ³n y el resultado real de cada mantenimiento.</p></section>
        <section><h6>Riesgo por mÃ¡quina</h6>${crearTablaDetalle(["MÃ¡quina", "Riesgo estimado", "Nivel", "RecomendaciÃ³n"], predicciones.map(x => { const riesgo = Number(x.probabilidad_falla); return [x.maquina, `${(riesgo * 100).toFixed(1)}%`, nivelRiesgo(riesgo), riesgo >= 0.7 ? "Revisar con prioridad" : riesgo >= 0.4 ? "Programar revisiÃ³n" : "Mantener seguimiento"]; }))}</section>`;
}

function renderizarAgrupamiento(datos) {
    if (!datos.resultado) {
        return `<div class="analysis-message"><h6>AÃºn no se puede agrupar las mÃ¡quinas</h6><p>${textoSeguro(datos.mensaje || "No hay datos suficientes.")}</p><p class="mb-0">Se requieren al menos tres mÃ¡quinas con sus condiciones de operaciÃ³n registradas.</p></div>`;
    }
    const grupos = [...new Set(datos.resultado.map(x => x.grupo))].sort((a, b) => a - b);
    const resumenGrupos = grupos.map(grupo => ({ grupo, maquinas: datos.resultado.filter(x => x.grupo === grupo) }));
    const varianza = (datos.varianza_explicada || []).reduce((suma, x) => suma + Number(x || 0), 0) * 100;
    return `
        <div class="analysis-explanation"><h6>Â¿QuÃ© significa este anÃ¡lisis?</h6><p>El sistema reuniÃ³ mÃ¡quinas que se comportan de manera parecida considerando horas de operaciÃ³n, temperatura, vibraciÃ³n, presiÃ³n y fallas. <strong>Los nÃºmeros de grupo no son una calificaciÃ³n:</strong> sirven para identificar equipos con perfiles similares.</p></div>
        <div class="analysis-summary"><div><span>MÃ¡quinas analizadas</span><strong>${formatoNumero(datos.resultado.length)}</strong></div><div><span>Perfiles encontrados</span><strong>${formatoNumero(grupos.length)}</strong></div><div><span>InformaciÃ³n resumida</span><strong>${varianza.toFixed(0)}%</strong></div></div>
        <div class="analysis-recommendation"><strong>CÃ³mo usarlo:</strong> compara las mÃ¡quinas dentro del mismo perfil. Si una empieza a presentar fallas, revisa las demÃ¡s de ese grupo y considera acciones de mantenimiento similares.</div>
        <section class="analysis-note"><h6>Perfiles identificados</h6><ul>${resumenGrupos.map(x => `<li><strong>Perfil ${x.grupo + 1}:</strong> ${x.maquinas.length} mÃ¡quina(s): ${x.maquinas.map(y => textoSeguro(y.maquina)).join(", ")}.</li>`).join("")}</ul><p class="mb-0">El ${varianza.toFixed(0)}% indica cuÃ¡nta informaciÃ³n de las condiciones originales se conserva en el resumen visual usado para formar grupos; un porcentaje mayor permite una comparaciÃ³n mÃ¡s representativa.</p></section>
        <section><h6>MÃ¡quinas por perfil</h6>${crearTablaDetalle(["MÃ¡quina", "Perfil", "InterpretaciÃ³n"], datos.resultado.map(x => [x.maquina, `Perfil ${x.grupo + 1}`, "Comparar con las demÃ¡s mÃ¡quinas de este perfil"]))}</section>`;
}

async function ejecutarAnalisis(idBoton, titulo, endpoint) {
    const boton = document.getElementById(idBoton);
    const panel = document.getElementById("panelResultadoAnalisis");
    const resultado = document.getElementById("resultadoAnalisis");

    boton.disabled = true;
    resultado.innerHTML = '<p class="text-muted mb-0">Procesando informaciÃ³nâ€¦</p>';
    document.getElementById("tituloResultadoAnalisis").textContent = titulo;
    panel.classList.remove("is-hidden");

    try {
        const respuesta = await fetch(API + endpoint);
        if (!respuesta.ok) throw new Error("No se pudo ejecutar el anÃ¡lisis.");
        const datos = await respuesta.json();
        resultado.innerHTML = endpoint === "prediccion-fallas/"
            ? renderizarPrediccionFallas(datos)
            : renderizarAgrupamiento(datos);
    } catch (error) {
        console.error(error);
        resultado.innerHTML = '<p class="text-danger mb-0">No fue posible obtener este anÃ¡lisis. Intenta nuevamente.</p>';
    } finally {
        boton.disabled = false;
    }
}



// ==========================================
// INICIAR
// ==========================================

async function iniciar() {
    // El reporte se consulta sÃ³lo cuando el usuario lo solicita.
}

async function alternarReportes() {
    const contenido = document.getElementById("contenidoReportes");
    const boton = document.getElementById("botonReportes");
    const estado = document.getElementById("estadoReportes");

    if (reportesVisibles) {
        contenido.classList.add("is-hidden");
        boton.textContent = "Mostrar grÃ¡ficas e informaciÃ³n";
        boton.setAttribute("aria-expanded", "false");
        estado.textContent = "Reporte oculto.";
        reportesVisibles = false;
        return;
    }

    // Al volver a mostrarlo no se consulta ni se recrea nada: sÃ³lo se muestra.
    if (datosReportesCargados) {
        contenido.classList.remove("is-hidden");
        boton.textContent = "Ocultar grÃ¡ficas e informaciÃ³n";
        boton.setAttribute("aria-expanded", "true");
        estado.textContent = "Reporte mostrado con la informaciÃ³n ya cargada.";
        reportesVisibles = true;
        return;
    }

    boton.disabled = true;
    boton.textContent = "Actualizando reporteâ€¦";
    estado.textContent = "Consultando datos y ajustando las grÃ¡ficasâ€¦";

    try {
        await Promise.all([
            cargarDashboard(), cargarProduccion(), cargarCalidad(), cargarParos(),
            cargarDefectos(), cargarCausas(), cargarMaquinas(), cargarMantenimiento(),
            cargarAnalisisDecision()
        ]);
        contenido.classList.remove("is-hidden");
        boton.textContent = "Ocultar grÃ¡ficas e informaciÃ³n";
        boton.setAttribute("aria-expanded", "true");
        estado.textContent = "Reporte actualizado. Las grÃ¡ficas circulares muestran valor y porcentaje.";
        reportesVisibles = true;
        datosReportesCargados = true;
    } catch (error) {
        console.error("No se pudo cargar el reporte:", error);
        estado.textContent = "No fue posible cargar el reporte. Verifica que el servidor estÃ© disponible.";
        boton.textContent = "Reintentar cargar reporte";
    } finally {
        boton.disabled = false;
    }
}


iniciar();

