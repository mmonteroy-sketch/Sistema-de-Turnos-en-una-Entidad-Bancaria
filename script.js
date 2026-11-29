// Vectores del sistema
let turnos = [];
let numeros = [];
let registrados = [];

// Contadores
let total = 0;
let atendidos = 0;

// Asignar turno
function asignarTurno() {

    let nombre = document.getElementById("nombre").value.trim();

    // Validar nombre vacío
    if (nombre === "") {
        alert("Ingrese el nombre del cliente");
        return;
    }

    // Validar nombres duplicados
    for (let i = 0; i < registrados.length; i++) {

        if (registrados[i].toLowerCase() === nombre.toLowerCase()) {

            alert("El cliente ya tiene un turno registrado");
            return;
        }
    }

    // Agregar nombre al vector
    turnos.push(nombre);
    registrados.push(nombre);

    // Generar número de turno
    total++;

    let numero = "T-" + String(total).padStart(3, "0");

    numeros.push(numero);

    alert("Turno asignado correctamente: " + numero);

    document.getElementById("nombre").value = "";

    document.getElementById("mensaje").innerText = "";

    mostrarTurnos();
    actualizarEstadisticas();
}

// Mostrar los turnos en la tabla
function mostrarTurnos() {

    let tabla = document.getElementById("tabla");

    tabla.innerHTML = "";

    for (let i = 0; i < turnos.length; i++) {

        let fila = tabla.insertRow();

        fila.insertCell().textContent = numeros[i];

        fila.insertCell().textContent = turnos[i];

        let estado = fila.insertCell();

        estado.textContent = "Pendiente";

        estado.className = "pendiente";
    }

    if (turnos.length === 0) {

        let fila = tabla.insertRow();

        let celda = fila.insertCell();

        celda.colSpan = 3;

        celda.textContent = "No hay clientes pendientes";
    }
}

// Atender al siguiente cliente
function atenderSiguiente() {

    if (turnos.length === 0) {

        alert("No hay turnos pendientes");
        return;
    }

    // Mostrar el primer cliente del vector
    document.getElementById("turnoActual").innerText = numeros[0];

    document.getElementById("atencion").innerText = turnos[0];

    // Eliminar el primer cliente del vector
    turnos.shift();
    numeros.shift();

    atendidos++;

    mostrarTurnos();
    actualizarEstadisticas();

    if (turnos.length === 0) {

        document.getElementById("mensaje").innerText =
            "Cierre de jornada: todos los turnos fueron atendidos";
    }
}

// Actualizar las estadísticas
function actualizarEstadisticas() {

    let pendientes = turnos.length;
    let porcentaje = 0;

    if (total > 0) {

        porcentaje = (atendidos / total) * 100;
    }

    document.getElementById("total").innerText = total;

    document.getElementById("atendidos").innerText = atendidos;

    document.getElementById("pendientes").innerText = pendientes;

    document.getElementById("porcentaje").innerText =
        porcentaje.toFixed(0) + "%";

    // Actualizar barra de progreso
    document.getElementById("barra").style.width =
        porcentaje + "%";
}

// Consultar estadísticas del día
function verEstadisticas() {

    actualizarEstadisticas();

    if (turnos.length === 0) {

        document.getElementById("mensaje").innerText =
            "Cierre de jornada: no hay turnos pendientes";

    } else {

        document.getElementById("mensaje").innerText =
            "Estadísticas actualizadas correctamente";
    }
}

// Mostrar tabla al iniciar
mostrarTurnos();