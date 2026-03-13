import { UUID } from "https://unpkg.com/uuidjs@^5";

const obtenerResponsable = async () => {
    try {
        let response = await fetch("https://randomuser.me/api/");

        if (!response.ok) {
            throw new Error("Error al obtener el responsable");
        }

        let data = await response.json();

        let responsable = data.results[0];
        let { name } = responsable;
        let { first, last } = name;

        return `${first} ${last}`;

    } catch (error) {
        console.log("Error en la API: ", error);

        return "Responsable no disponible";
    }
};

class Tarea {
    constructor(nombre, descripcion, estado, fechaLimite) {
        this.id = UUID.generate();
        this.nombre = nombre;
        this.descripcion = descripcion;
        this.estado = estado;
        this.fechaLimite = fechaLimite;
        this.responsable = null;
        this.fechaCreacion = new Date().toLocaleString("es-CL");
    }

    cambiarEstado() {
        this.estado = this.estado === "pendiente" ? "finalizada" : "pendiente";
    }

    async asignarResponsable() {
        this.responsable = await obtenerResponsable();
        return this.responsable;
    }
}

export default Tarea;