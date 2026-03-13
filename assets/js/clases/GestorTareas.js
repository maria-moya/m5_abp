import Tarea from "./Tarea.js";

class GestorTareas {
    constructor() {
        this.tareas = [];
        this.cargarDesdeLocalStorage();
    }

    agregarTarea(tarea) {
        this.tareas = [...this.tareas, tarea];
        this.guardarEnLocalStorage();
    }

    cambiarEstadoTarea(id) {
        const tarea = this.tareas.find(t => t.id === id);
        if (tarea) tarea.cambiarEstado();
        this.guardarEnLocalStorage();
    }

    eliminarTarea(id){
        this.tareas = [...this.tareas.filter(t => t.id !== id)];
        this.guardarEnLocalStorage();
    }

    editarTarea(id, nombre, descripcion, estado) {
        const tarea = this.tareas.find(t => t.id === id);

        if (tarea) {
            tarea.nombre = nombre;
            tarea.descripcion = descripcion;
            tarea.estado = estado;
            this.guardarEnLocalStorage();
        }
    }

    guardarEnLocalStorage() {
        localStorage.setItem('tareas', JSON.stringify(this.tareas));
    }

    cargarDesdeLocalStorage() {
        const datos = JSON.parse(localStorage.getItem('tareas')) || [];

        this.tareas = datos.map(t => {
            const tarea = Object.assign(new Tarea(t.nombre, t.descripcion, t.estado, t.fechaLimite), t);
            tarea.id = t.id;
            tarea.estado = t.estado;
            tarea.responsable = t.responsable;
            tarea.fechaCreacion = t.fechaCreacion;
            tarea.fechaLimite = t.fechaLimite;
            return tarea;
        });
    }
}

export default GestorTareas;