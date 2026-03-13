import Tarea from "./clases/Tarea.js";
import GestorTareas from "./clases/GestorTareas.js";

const gestor = new GestorTareas();

const formAddTarea = document.getElementById("form-tarea");

let idTareaEditando = null;

const crearCardTareaTemplate = (tarea) => {
    return `
        <div class="card-tarea">
            <h2>${tarea.nombre}</h2>
            <p>Descripción: ${tarea.descripcion}</p>
            <p>Reponsable: ${tarea.responsable}</p>
            <p>
                Estado: 
                <span class="estado-tarea ${tarea.estado === 'finalizada' ? 'estado-finalizado' : 'estado-pendiente'}"
                        data-id="${tarea.id}"
                        style="cursor: pointer">
                    ${tarea.estado}
                </span>
            </p>
            <p>Fecha de creación: ${tarea.fechaCreacion}</p>
            <p>
                Tiempo restante:
                <span class="contador" data-id="${tarea.id}"></span>
            </p>
            <div class="acciones-tarea">
                <button class="btn-editar" data-id="${tarea.id}">
                    <i class="bi bi-pencil-square me-1"></i> Editar
                </button>
                <button class="btn-eliminar" data-id="${tarea.id}">
                    <i class="bi bi-trash me-1"></i> Eliminar
                </button>
            </div>
        </div>
    `
};

//RECARGAR LAS TAREAS EN LOS CONTENEDORES

const recargarTareas = () => {

    const listaPendientes = document.getElementById("lista-pendientes");
    const listaFinalizadas = document.getElementById("lista-finalizadas");

    const msjPendientes = document.getElementById("contenedor-pendientes");
    const msjFinalizadas = document.getElementById("contenedor-finalizadas");

    const contadorPendientes = document.getElementById("contador-pendientes");
    const contadorFinalizadas = document.getElementById("contador-finalizadas");

    listaPendientes.innerHTML = "";
    listaFinalizadas.innerHTML = "";

    const pendientes = gestor.tareas.filter(t => t.estado === "pendiente");
    const finalizadas = gestor.tareas.filter(t => t.estado === "finalizada");

    contadorPendientes.textContent = pendientes.length;
    contadorFinalizadas.textContent = finalizadas.length;

    if (pendientes.length === 0) {
        msjPendientes.style.display = "flex"; // Mostramos "Sin tareas"
    } else {
        msjPendientes.style.display = "none"; // Ocultamos "Sin tareas"
        pendientes.forEach(tarea => {
            listaPendientes.innerHTML += crearCardTareaTemplate(tarea);
        });
    }

    if (finalizadas.length === 0) {
        msjFinalizadas.style.display = "flex";
    } else {
        msjFinalizadas.style.display = "none";
        finalizadas.forEach(tarea => {
            listaFinalizadas.innerHTML += crearCardTareaTemplate(tarea);
        });
    }
}

const contenedorAlertas = document.getElementById("contenedor-alertas");

const mostrarAlerta = (mensaje, tipo = "exito", duracion = 3000) => {

    const alerta = document.createElement("div");
    alerta.classList.add("alerta-personalizada");

    if (tipo === "proceso") {
        alerta.classList.add("alerta-proceso");
    } else if (tipo === "exito") {
        alerta.classList.add("alerta-exito");
    }

    alerta.innerHTML = tipo === "proceso"
        ? `<i class="bi bi-arrow-repeat me-2"></i> ${mensaje}`
        : `<i class="bi bi-check-circle me-2"></i> ${mensaje}`;

    contenedorAlertas.appendChild(alerta);

    setTimeout(() => {
        alerta.remove();
    }, duracion);
};

formAddTarea.addEventListener("submit", async (event) => {
    event.preventDefault();

    let tituloTarea = document.getElementById("nombre-tarea").value;
    let descripcionTarea = document.getElementById("descripcion-tarea").value;
    let estadoTarea = document.getElementById("estado-tarea").value;
    let fechaLimite = document.getElementById("fecha-limite").value;

    mostrarAlerta(
        idTareaEditando ? "Modificando tarea..." : "Creando tarea...", "proceso", 1500
    );

    formAddTarea.querySelector("input[type='submit']").disabled = true;

    setTimeout(async () => {

        let mensaje = "";

        if (idTareaEditando) {
            gestor.editarTarea(idTareaEditando, tituloTarea, descripcionTarea, estadoTarea);
            idTareaEditando = null;

            formAddTarea.querySelector("input[type='submit']").value = "Crear Tarea";
            mensaje = "Cambios realizados correctamente.";

        } else {
            const tarea = new Tarea(tituloTarea, descripcionTarea, estadoTarea, fechaLimite);
            await tarea.asignarResponsable();
            gestor.agregarTarea(tarea);

            mensaje = "Tarea creada correctamente.";
        }

        recargarTareas();
        formAddTarea.reset();

        formAddTarea.querySelector("input[type='submit']").disabled = false;

        mostrarAlerta(mensaje, "exito");
    }, 1500);
});

//EVENTO

document.addEventListener("click", (event) => {
    const elemento = event.target;
    const idTarea = elemento.dataset.id;

    if (!idTarea) return;

    //ELIMINAR TAREA

    if (elemento.closest(".btn-eliminar")) {
        gestor.eliminarTarea(idTarea);

        recargarTareas();
    }

    //CAMBIAR ESTADO

    if (elemento.classList.contains("estado-tarea")) {
        gestor.cambiarEstadoTarea(idTarea);

        recargarTareas();
    }

    //EDITAR TAREA

    if (elemento.closest(".btn-editar")) {
        const tarea = gestor.tareas.find(t => t.id === idTarea);

        document.getElementById("nombre-tarea").value = tarea.nombre;
        document.getElementById("descripcion-tarea").value = tarea.descripcion;
        document.getElementById("estado-tarea").value = tarea.estado;

        idTareaEditando = idTarea;

        document.querySelector("input[type='submit']").value = "Guardar Cambios";
    }
});

document.addEventListener("mouseover", (event) => {
    const card = event.target.closest(".card-tarea");

    if (card) card.classList.add("card-hover");

});

document.addEventListener("mouseout", (event) => {
    const card = event.target.closest(".card-tarea");

    if (card) card.classList.remove("card-hover");

});

//BUSCAR TAREA

const buscador = document.getElementById("buscador");

buscador.addEventListener("keyup", () => {
    const texto = buscador.value.toLowerCase();

    if (texto === "") {
        recargarTareas();
        return;
    }

    const tareasFiltradas = gestor.tareas.filter(t =>
        t.nombre.toLowerCase().includes(texto) ||
        t.descripcion.toLowerCase().includes(texto)
    );

    const listaPendientes = document.getElementById("lista-pendientes");
    const listaFinalizadas = document.getElementById("lista-finalizadas");

    listaPendientes.innerHTML = "";
    listaFinalizadas.innerHTML = "";

    tareasFiltradas.forEach(tarea => {
        if (tarea.estado === "pendiente") {
            listaPendientes.innerHTML += crearCardTareaTemplate(tarea);
        } else {
            listaFinalizadas.innerHTML += crearCardTareaTemplate(tarea);
        }
    });
});

//FUNCION CONTADOR REGRESIVO

const iniciarContadores = () => {
    setInterval(() => {
        const contadores = document.querySelectorAll(".contador");

        contadores.forEach(span => {
            const id = span.dataset.id;
            const tarea = gestor.tareas.find(t => t.id === id);

            if (!tarea) return;

            if (tarea.estado === "finalizada") {
                span.textContent = "Completada";
                span.style.color = "green";
                return;
            }

            if (!tarea.fechaLimite) {
                span.textContent = "Sin fecha límite";
                span.style.color = "black";
                return;
            }

            const ahora = new Date().getTime();
            const limite = new Date(tarea.fechaLimite).getTime();

            const diferencia = limite - ahora;

            if (diferencia <= 0) {
                span.textContent = "⚠️ Vencida";
                span.style.color = "red";
                return;
            }

            const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24));
            const horas = Math.floor((diferencia / (1000 * 60 * 60)) % 24);
            const minutos = Math.floor((diferencia / (1000 * 60)) % 60);
            const segundos = Math.floor((diferencia / 1000) % 60);

            span.textContent = `${dias}d ${horas}h ${minutos}m ${segundos}s`;

            if (diferencia < 3600000) {
                span.style.color = "orange";
            } else {
                span.style.color = "black";
            }
        });
    }, 1000);
}

recargarTareas();
iniciarContadores();




