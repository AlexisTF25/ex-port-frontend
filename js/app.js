async function cargarDashboard() {

    const productos = await obtenerDatos("productos");
    const maquinas = await obtenerDatos("maquinas");
    const produccion = await obtenerDatos("produccion");
    const paros = await obtenerDatos("paros");


    document.getElementById("totalProductos").textContent =
        productos.length;

    document.getElementById("totalMaquinas").textContent =
        maquinas.length;

    document.getElementById("totalProduccion").textContent =
        produccion.length;

    document.getElementById("totalParos").textContent =
        paros.length;
}


document.addEventListener("DOMContentLoaded", () => {

    cargarDashboard();

});

