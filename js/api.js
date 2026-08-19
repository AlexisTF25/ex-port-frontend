
const API_URL = "http://127.0.0.1:8000/api";


async function obtenerDatos(endpoint) {

    try {

        const respuesta = await fetch(`${API_URL}/${endpoint}/`);

        if (!respuesta.ok) {
            throw new Error("Error al consultar la API");
        }

        const datos = await respuesta.json();

        return datos;

    } catch (error) {

        console.error("Error:", error);

        return [];

    }
}

