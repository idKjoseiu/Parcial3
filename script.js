// Espera a que todo el contenido del DOM esté cargado antes de ejecutar el script
document.addEventListener('DOMContentLoaded', () => {

    // --- CONSTANTES Y VARIABLES GLOBALES ---

    // Precios de los boletos. Usar constantes hace el código más legible y fácil de mantener.
    const TICKET_PRICES = {
        vip: 50.00,
        seats: 30.00,
        general: 15.00
    };

    // Objeto para almacenar los totales generales del evento.
    const eventTotals = {
        vip: { tickets: 0, revenue: 0 },
        seats: { tickets: 0, revenue: 0 },
        general: { tickets: 0, revenue: 0 },
        grandTotal: { tickets: 0, revenue: 0 }
    };

    // Referencias a elementos del DOM para evitar búsquedas repetidas.
    const saleForm = document.getElementById('sale-form');
    const clientNameInput = document.getElementById('client-name');
    const vipTicketsInput = document.getElementById('vip-tickets');
    const seatsTicketsInput = document.getElementById('seats-tickets');
    const generalTicketsInput = document.getElementById('general-tickets');
    const errorMessage = document.getElementById('error-message');
    const salesHistoryBody = document.getElementById('sales-history-body');

    // --- MANEJADOR DE EVENTOS DEL FORMULARIO ---

    saleForm.addEventListener('submit', (event) => {
        // Previene el comportamiento por defecto del formulario (recargar la página).
        event.preventDefault();

        // Limpia mensajes de error previos.
        errorMessage.textContent = '';

        // 1. OBTENER Y VALIDAR DATOS DE ENTRADA
        const clientName = clientNameInput.value.trim();
        const vipTickets = parseInt(vipTicketsInput.value, 10) || 0;
        const seatsTickets = parseInt(seatsTicketsInput.value, 10) || 0;
        const generalTickets = parseInt(generalTicketsInput.value, 10) || 0;

        if (!clientName) {
            errorMessage.textContent = 'Por favor, ingrese el nombre del cliente.';
            clientNameInput.focus();
            return;
        }

        const totalTicketsInSale = vipTickets + seatsTickets + generalTickets;
        if (totalTicketsInSale === 0) {
            errorMessage.textContent = 'Debe seleccionar al menos un boleto para registrar la venta.';
            return;
        }

        // 2. CALCULAR TOTALES DE LA VENTA ACTUAL
        const saleDetails = {
            clientName,
            vip: { count: vipTickets, total: vipTickets * TICKET_PRICES.vip },
            seats: { count: seatsTickets, total: seatsTickets * TICKET_PRICES.seats },
            general: { count: generalTickets, total: generalTickets * TICKET_PRICES.general },
        };
        saleDetails.totalSaleAmount = saleDetails.vip.total + saleDetails.seats.total + saleDetails.general.total;

        // 3. ACTUALIZAR TOTALES GENERALES DEL EVENTO
        updateEventTotals(saleDetails);

        // 4. ACTUALIZAR LA INTERFAZ DE USUARIO (DOM)
        updateSummaryUI();
        addSaleToHistoryTable(saleDetails);

        // 5. LIMPIAR EL FORMULARIO PARA LA SIGUIENTE VENTA
        resetForm();
    });

    // --- FUNCIONES AUXILIARES ---

    /**
     * Actualiza el objeto de totales del evento con los datos de la nueva venta.
     * @param {object} saleDetails - Detalles de la venta recién procesada.
     */
    function updateEventTotals(saleDetails) {
        eventTotals.vip.tickets += saleDetails.vip.count;
        eventTotals.vip.revenue += saleDetails.vip.total;

        eventTotals.seats.tickets += saleDetails.seats.count;
        eventTotals.seats.revenue += saleDetails.seats.total;

        eventTotals.general.tickets += saleDetails.general.count;
        eventTotals.general.revenue += saleDetails.general.total;

        eventTotals.grandTotal.tickets += (saleDetails.vip.count + saleDetails.seats.count + saleDetails.general.count);
        eventTotals.grandTotal.revenue += saleDetails.totalSaleAmount;
    }

    /**
     * Actualiza la sección de resumen en el DOM con los valores más recientes.
     */
    function updateSummaryUI() {
        // Formateador para moneda (USD)
        const currencyFormatter = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        });

        // Actualizar resumen VIP
        document.getElementById('total-vip-tickets').textContent = eventTotals.vip.tickets;
        document.getElementById('total-vip-revenue').textContent = currencyFormatter.format(eventTotals.vip.revenue);

        // Actualizar resumen Butacas
        document.getElementById('total-seats-tickets').textContent = eventTotals.seats.tickets;
        document.getElementById('total-seats-revenue').textContent = currencyFormatter.format(eventTotals.seats.revenue);

        // Actualizar resumen General
        document.getElementById('total-general-tickets').textContent = eventTotals.general.tickets;
        document.getElementById('total-general-revenue').textContent = currencyFormatter.format(eventTotals.general.revenue);

        // Actualizar totales generales
        document.getElementById('grand-total-tickets').textContent = eventTotals.grandTotal.tickets;
        document.getElementById('grand-total-revenue').textContent = currencyFormatter.format(eventTotals.grandTotal.revenue);
    }

    /**
     * Agrega una nueva fila a la tabla del historial de ventas.
     * @param {object} saleDetails - Detalles de la venta a agregar.
     */
    function addSaleToHistoryTable(saleDetails) {
        const newRow = document.createElement('tr');
        
        const currencyFormatter = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        });

        newRow.innerHTML = `
            <td>${saleDetails.clientName}</td>
            <td>${saleDetails.vip.count}</td>
            <td>${saleDetails.seats.count}</td>
            <td>${saleDetails.general.count}</td>
            <td>${currencyFormatter.format(saleDetails.totalSaleAmount)}</td>
        `;

        // Inserta la nueva fila al principio del cuerpo de la tabla para ver las ventas de boletos más recientes primero.
        salesHistoryBody.prepend(newRow);
    }

    /**
     * Limpia los campos del formulario y lo prepara para una nueva entrada.
     */
    function resetForm() {
        saleForm.reset(); // Método nativo para limpiar formularios
        clientNameInput.focus(); // Pone el foco en el primer campo para agilizar la siguiente venta.
    }
});
