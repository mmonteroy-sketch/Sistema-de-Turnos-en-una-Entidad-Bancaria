
// Vectores del sistema
let clientes = [];
let clienteActivo = null;

// Objeto Cliente
function Cliente(dni, nombre, capital, pin) {
    this.dni = dni;
    this.nombre = nombre;
    this.capital = parseFloat(capital);
    this.pin = pin;
    this.movimientos = [];
}

// REGISTRO DE CLIENTES

function dniExiste(dni) {
    for (let i = 0; i < clientes.length; i++) {
        if (clientes[i].dni === dni) {
            return true;
        }
    }
    return false;
}

function registrarCliente() {
    const dni = document.getElementById('reg-dni').value.trim();
    const nombre = document.getElementById('reg-nombre').value.trim();
    const capital = document.getElementById('reg-capital').value;
    const pin = document.getElementById('reg-pass').value.trim();

    // Validar DNI
    if (!/^\d{6,10}$/.test(dni)) {
        alert('El DNI debe tener entre 6 y 10 dígitos numéricos.');
        return false;
    }

    // Validar DNI duplicado
    if (dniExiste(dni)) {
        alert('Este DNI ya está registrado en el sistema.');
        return false;
    }

    // Validar nombre
    if (nombre === '') {
        alert('Por favor ingrese su nombre completo.');
        return false;
    }

    // Validar capital
    if (capital === '' || !Number.isFinite(Number(capital)) ||
        parseFloat(capital) < 0) {
        alert('El capital debe ser un monto mayor o igual a 0.');
        return false;
    }

    // Validar PIN
    if (!/^\d{4}$/.test(pin)) {
        alert('La contraseña debe ser de 4 dígitos numéricos.');
        return false;
    }

    // Guardar en el vector de clientes
    const nuevoCliente = new Cliente(dni, nombre, capital, pin);

    clientes.push(nuevoCliente);

    alert('Cliente registrado correctamente.');

    document.querySelector('#pantalla-registro form').reset();
    document.getElementById('login').checked = true;

    return true;
}

// INICIO DE SESIÓN

function iniciarSesion() {
    const dniIngresado = document.getElementById('dni-login').value.trim();
    const pinIngresado = document.getElementById('pass-login').value.trim();

    let clienteEncontrado = null;

    for (let i = 0; i < clientes.length; i++) {
        if (clientes[i].dni === dniIngresado) {
            clienteEncontrado = clientes[i];
            break;
        }
    }

    if (clienteEncontrado === null) {
        alert('DNI no encontrado. Verifique sus datos o regístrese primero.');
        return false;
    }

    // Validar contraseña
    if (clienteEncontrado.pin !== pinIngresado) {
        alert('Contraseña incorrecta. Inténtelo nuevamente.');
        document.getElementById('pass-login').value = '';
        return false;
    }

    // Mantener sesión activa
    clienteActivo = clienteEncontrado;

    alert('Bienvenido, ' + clienteActivo.nombre);

    document.getElementById('bienvenida').checked = true;

    const tituloBienvenida = document.querySelector('.atm-welcome h2');

    if (tituloBienvenida) {
        tituloBienvenida.textContent = 'Bienvenido, ' + clienteActivo.nombre;
    }

    actualizarSaldos();
    consultarMovimientos();

    return true;
}

// CERRAR SESIÓN

function cerrarSesion() {
    if (confirm('¿Está seguro que desea cerrar sesión?')) {

        clienteActivo = null;

        document.getElementById('login').checked = true;
        document.getElementById('dni-login').value = '';
        document.getElementById('pass-login').value = '';

        actualizarSaldos();
        consultarMovimientos();
    }
}

document.addEventListener('DOMContentLoaded', function() {

    // Registro
    const btnRegistrar = document.querySelector(
        '#pantalla-registro .atm-btn-acceder'
    );

    if (btnRegistrar) {
        btnRegistrar.addEventListener('click', registrarCliente);
    }

    // Inicio de sesión
    const btnAcceder = document.getElementById('btn-acceder');

    if (btnAcceder) {
        btnAcceder.addEventListener('click', iniciarSesion);
    }

    // Botón cerrar sesión
    const btnSalir = document.createElement('button');

    btnSalir.className = 'atm-back';
    btnSalir.style.marginTop = '20px';

    btnSalir.innerHTML =
        '<i class="fa-solid fa-right-from-bracket"></i> Cerrar Sesión';

    btnSalir.addEventListener('click', cerrarSesion);

    const pantallaBienvenida = document.querySelector(
        '#pantalla-bienvenida .atm-welcome'
    );

    if (pantallaBienvenida) {
        pantallaBienvenida.appendChild(btnSalir);
    }
});

// ============================================================
// RETIRO Y DEPÓSITO
// ============================================================

// REQUISITO 24
// Mostrar el saldo actual del cliente

function actualizarSaldos() {

    const saldo = clienteActivo &&
        Number.isFinite(clienteActivo.capital)
        ? clienteActivo.capital : 0;

    const saldos = document.querySelectorAll('.atm-balance span');

    for (let i = 0; i < saldos.length; i++) {
        saldos[i].textContent = '$' + saldo.toFixed(2);
    }
}

// Ocultar monto personalizado de retiro

function ocultarRetiroMonto() {

    const panel = document.querySelector(
        '#pantalla-retiro .retiro-monto-personalizado'
    );

    const input = document.getElementById('monto-retiro');

    if (panel) {
        panel.style.display = 'none';
    }

    if (input) {
        input.value = '';
    }
}

// Ocultar monto personalizado de depósito

function ocultarDepositoMonto() {

    const panel = document.querySelector(
        '#pantalla-deposito .deposito-monto-personalizado'
    );

    const input = document.getElementById('monto-deposito');

    if (panel) {
        panel.style.display = 'none';
    }

    if (input) {
        input.value = '';
    }
}

// Validar monto de la transacción

function validarMontoTransaccion(monto, tipo) {

    if (!Number.isFinite(monto)) {
        alert('Ingrese un monto válido.');
        return false;
    }

    if (monto < 10) {
        alert('El monto mínimo de ' + tipo + ' es $10.');
        return false;
    }

    if (!Number.isInteger(monto / 10)) {
        alert('El monto debe ser múltiplo de $10.');
        return false;
    }

    return true;
}

// REALIZAR RETIRO

function realizarRetiro(valor) {

    if (!clienteActivo) {
        alert('Debe iniciar sesión para realizar un retiro.');
        return false;
    }

    if (valor === '' || valor === null || valor === undefined) {
        alert('Ingrese un monto para retirar.');
        return false;
    }

    const monto = Number(valor);

    if (!validarMontoTransaccion(monto, 'retiro')) {
        return false;
    }

    if (monto > clienteActivo.capital) {
        alert('Fondos insuficientes. Saldo disponible: $' +
            clienteActivo.capital.toFixed(2));

        return false;
    }

    clienteActivo.capital = clienteActivo.capital - monto;

    // Registrar movimiento de retiro
    registrarMovimiento(
        'Retiro',
        'Retiro de efectivo',
        -monto
    );

    actualizarSaldos();

    alert('Retiro exitoso: $' + monto.toFixed(2) +
        '\nSaldo actual: $' + clienteActivo.capital.toFixed(2));

    ocultarRetiroMonto();

    return true;
}

// REALIZAR DEPÓSITO

function realizarDeposito(valor) {

    if (!clienteActivo) {
        alert('Debe iniciar sesión para realizar un depósito.');
        return false;
    }

    if (valor === '' || valor === null || valor === undefined) {
        alert('Ingrese un monto para depositar.');
        return false;
    }

    const monto = Number(valor);

    if (!validarMontoTransaccion(monto, 'depósito')) {
        return false;
    }

    clienteActivo.capital = clienteActivo.capital + monto;

    // Registrar movimiento de depósito
    registrarMovimiento(
        'Depósito',
        'Depósito de efectivo',
        monto
    );

    actualizarSaldos();

    alert('Depósito exitoso: $' + monto.toFixed(2) +
        '\nSaldo actual: $' + clienteActivo.capital.toFixed(2));

    ocultarDepositoMonto();

    return true;
}

// Obtener monto de los botones rápidos

function obtenerMontoBoton(boton) {

    const texto = boton.textContent.trim();

    if (texto === 'Otros') {
        return null;
    }

    const monto = Number(texto.replace('$', '').trim());

    return Number.isFinite(monto) ? monto : null;
}

// Enlazar botones de retiro y depósito

document.addEventListener('DOMContentLoaded', function() {

    // Actualizar saldo al cambiar de pantalla
    const pantallas = document.querySelectorAll(
        'input[name="pantalla"]'
    );

    for (let i = 0; i < pantallas.length; i++) {
        pantallas[i].addEventListener('change', actualizarSaldos);
    }

    const btnAcceder = document.getElementById('btn-acceder');

    if (btnAcceder) {
        btnAcceder.addEventListener('click', actualizarSaldos);
    }

    // Botones rápidos de retiro
    const botonesRetiro = document.querySelectorAll(
        '#pantalla-retiro .atm-billete-btn'
    );

    for (let i = 0; i < botonesRetiro.length; i++) {

        botonesRetiro[i].addEventListener('click', function() {

            const monto = obtenerMontoBoton(this);

            if (monto !== null) {
                realizarRetiro(monto);
            }
        });
    }

    // Botones rápidos de depósito
    const botonesDeposito = document.querySelectorAll(
        '#pantalla-deposito .atm-billete-btn'
    );

    for (let i = 0; i < botonesDeposito.length; i++) {

        botonesDeposito[i].addEventListener('click', function() {

            const monto = obtenerMontoBoton(this);

            if (monto !== null) {
                realizarDeposito(monto);
            }
        });
    }

    // Monto personalizado de retiro
    const btnRetiroPersonalizado = document.querySelector(
        '#pantalla-retiro .retiro-monto-personalizado .atm-btn-retirar'
    );

    if (btnRetiroPersonalizado) {

        btnRetiroPersonalizado.addEventListener('click', function() {

            const input = document.getElementById('monto-retiro');

            realizarRetiro(input ? input.value : '');
        });
    }

    // Monto personalizado de depósito
    const btnDepositoPersonalizado = document.querySelector(
        '#pantalla-deposito .deposito-monto-personalizado .atm-btn-retirar'
    );

    if (btnDepositoPersonalizado) {

        btnDepositoPersonalizado.addEventListener('click', function() {

            const input = document.getElementById('monto-deposito');

            realizarDeposito(input ? input.value : '');
        });
    }

    // Botón cerrar sesión
    const btnSalir = document.querySelector(
        '#pantalla-bienvenida .atm-welcome > button.atm-back'
    );

    if (btnSalir) {
        btnSalir.addEventListener('click', actualizarSaldos);
    }

    actualizarSaldos();
});

// ============================================================
// PAGO DE SERVICIOS
// ============================================================

// Limpiar formulario de pago

function limpiarFormularioPago() {

    const servicio = document.getElementById('servicio-pago');
    const monto = document.getElementById('monto-pago');

    if (servicio) {
        servicio.value = '';
    }

    if (monto) {
        monto.value = '';
    }
}

// Realizar pago de servicio

function realizarPago(servicio, valor) {

    if (!clienteActivo) {
        alert('Debe iniciar sesión para pagar un servicio.');
        return false;
    }

    const nombreServicio = String(servicio || '').trim();

    if (nombreServicio === '') {
        alert('Ingrese el nombre del servicio.');
        return false;
    }

    if (valor === '' || valor === null || valor === undefined) {
        alert('Ingrese el monto a pagar.');
        return false;
    }

    const monto = Number(valor);

    if (!Number.isFinite(monto) || monto < 1) {
        alert('El monto a pagar debe ser mayor o igual a $1.');
        return false;
    }

    const montoRedondeado = Math.round(monto * 100) / 100;

    if (montoRedondeado > clienteActivo.capital) {
        alert('Fondos insuficientes. Saldo disponible: $' +
            clienteActivo.capital.toFixed(2));

        return false;
    }

    clienteActivo.capital = Math.round(
        (clienteActivo.capital - montoRedondeado) * 100
    ) / 100;

    // Registrar movimiento de pago
    registrarMovimiento(
        'Pago',
        'Pago de ' + nombreServicio,
        -montoRedondeado
    );

    actualizarSaldos();

    alert('Pago realizado: ' + nombreServicio +
        ' - $' + montoRedondeado.toFixed(2) +
        '\nSaldo actual: $' + clienteActivo.capital.toFixed(2));

    limpiarFormularioPago();

    return true;
}

// Enlazar formulario de pago

document.addEventListener('DOMContentLoaded', function() {

    const formPago = document.querySelector('#pantalla-pago form');

    if (!formPago) {
        return;
    }

    formPago.noValidate = true;

    formPago.addEventListener('submit', function(event) {

        event.preventDefault();

        const servicio = document.getElementById('servicio-pago');
        const monto = document.getElementById('monto-pago');

        realizarPago(
            servicio ? servicio.value : '',
            monto ? monto.value : ''
        );
    });
});

// ============================================================
// CONSULTA DE SALDO Y MOVIMIENTOS
// REQUISITOS 24, 25 Y 26
// ============================================================

// Registrar cada movimiento en el vector del cliente

function registrarMovimiento(tipo, descripcion, monto) {

    if (!clienteActivo) {
        return;
    }

    let movimiento = {
        tipo: tipo,
        descripcion: descripcion,
        monto: monto,
        fecha: new Date().toLocaleString('es-EC')
    };

    // Guardar el movimiento más reciente al inicio del vector
    clienteActivo.movimientos.unshift(movimiento);

    actualizarSaldos();
    consultarMovimientos();
}

// REQUISITO 25
// Mostrar los últimos 5 movimientos realizados

// REQUISITO 26
// Mostrar tipo, descripción, monto y fecha/hora

function consultarMovimientos() {

    // Mostrar saldo actual
    actualizarSaldos();

    let tabla = document.getElementById('movimientos');

    if (!tabla) {
        return;
    }

    // Limpiar tabla
    tabla.innerHTML = '';

    // Verificar si existen movimientos
    if (!clienteActivo || clienteActivo.movimientos.length === 0) {

        tabla.innerHTML = `
            <tr>
                <td colspan="4">
                    No existen movimientos registrados
                </td>
            </tr>
        `;

        return;
    }

    // Recorrer únicamente los últimos 5 movimientos
    for (let i = 0;
         i < clienteActivo.movimientos.length && i < 5;
         i++) {

        let movimiento = clienteActivo.movimientos[i];

        let fila = tabla.insertRow();

        // Tipo de operación
        fila.insertCell().textContent = movimiento.tipo;

        // Descripción
        fila.insertCell().textContent = movimiento.descripcion;

        // Monto de la operación
        fila.insertCell().textContent =
            (movimiento.monto < 0 ? '-$' : '+$') +
            Math.abs(movimiento.monto).toFixed(2);

        // Fecha y hora
        fila.insertCell().textContent = movimiento.fecha;
    }
}

// Crear tabla de movimientos automáticamente

document.addEventListener('DOMContentLoaded', function() {

    const pantallaConsulta = document.getElementById(
        'pantalla-consulta'
    );

    if (!pantallaConsulta) {
        return;
    }

    const titulo = pantallaConsulta.querySelector('h2');

    if (titulo) {
        titulo.textContent = 'Consulta de Saldo y Movimientos';
    }

    const resumen = pantallaConsulta.querySelector('.atm-summary');

    if (resumen) {

        resumen.textContent = 'Últimos 5 movimientos';

        if (!document.getElementById('movimientos')) {

            resumen.insertAdjacentHTML('afterend', `
                <table border="1" cellpadding="8"
                    style="border-collapse: collapse;
                           width: 90%;
                           text-align: center;
                           font-size: 14px;
                           margin-bottom: 10px;">

                    <thead>
                        <tr>
                            <th>Tipo de operación</th>
                            <th>Descripción</th>
                            <th>Monto</th>
                            <th>Fecha y hora</th>
                        </tr>
                    </thead>

                    <tbody id="movimientos">
                        <tr>
                            <td colspan="4">
                                No existen movimientos registrados
                            </td>
                        </tr>
                    </tbody>

                </table>
            `);
        }
    }

    // Permitir desplazamiento para visualizar toda la tabla
    const contenedor = document.querySelector('.atm-container');

    if (contenedor) {
        contenedor.style.overflowY = 'auto';
    }

    // Activar botón Consultar
    const botonConsultar = document.getElementById('consulta');

    if (botonConsultar) {

        botonConsultar.addEventListener('change', function() {

            if (!this.checked) {
                return;
            }

            if (!clienteActivo) {

                alert('Debe iniciar sesión para consultar.');

                document.getElementById('login').checked = true;

                return;
            }

            actualizarSaldos();
            consultarMovimientos();
        });
    }

    actualizarSaldos();
    consultarMovimientos();
});
