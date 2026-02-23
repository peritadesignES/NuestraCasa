let db = JSON.parse(localStorage.getItem('casa_app_v2')) || {
        movimientos: [],
        eventos: [],
        compras: [],
        historialCompras: [],
        presupuestoInicial: 2000 // Puedes cambiar este valor según vuestro sueldo/presupuesto
    };

    function save() {
        localStorage.setItem('casa_app_v2', JSON.stringify(db));
        updateUI();
    }

    function updateUI() {
        // Cálculo de ahorros totales para la barra
        const ahorroTotal = db.movimientos.filter(m => m.tipo === 'ahorro').reduce((s, m) => s + m.monto, 0);
        const porcentaje = Math.min((ahorroTotal / 30000) * 100, 100);
        document.getElementById('barra-progreso').style.width = porcentaje + '%';
        document.getElementById('txt-ahorro-actual').innerText = ahorroTotal.toLocaleString() + '€ ahorrados';

        // Cálculo de gastos del mes (Gastos manuales + Eventos agendados + Compras hechas)
        const gastosMes = db.movimientos.filter(m => m.tipo === 'gasto' || m.tipo === 'evento' || m.tipo === 'compra')
                                       .reduce((s, m) => s + m.monto, 0);
        
        const disponible = db.presupuestoInicial - gastosMes;
        
        document.getElementById('card-disponible').innerText = disponible.toLocaleString() + '€';
        document.getElementById('card-gastado').innerText = gastosMes.toLocaleString() + '€';

        renderMovimientos();
        renderEventos();
        renderCompras();
    }

    // FINANZAS
    function nuevoMovimiento(descManual, montoManual, tipoManual) {
        const desc = descManual || document.getElementById('f-desc').value;
        const monto = montoManual || parseFloat(document.getElementById('f-monto').value);
        const tipo = tipoManual || document.getElementById('f-tipo').value;

        if(desc && !isNaN(monto)) {
            db.movimientos.unshift({ desc, monto, tipo, fecha: new Date().toLocaleDateString() });
            if(!descManual) { // Limpiar si es manual
                document.getElementById('f-desc').value = '';
                document.getElementById('f-monto').value = '';
            }
            save();
        }
    }

    function renderMovimientos() {
        const html = db.movimientos.map(m => `
            <div class="list-item">
                <span><strong>${m.desc}</strong> <small>(${m.fecha})</small></span>
                <span><span class="tag tag-${m.tipo}">${m.tipo}</span> <b>${m.monto}€</b></span>
            </div>
        `).join('');
        document.getElementById('lista-movimientos').innerHTML = html;
        document.getElementById('movimientos-recientes').innerHTML = html;
    }

    // EVENTOS
    function nuevoEvento() {
        const nombre = document.getElementById('cal-nombre').value;
        const precio = parseFloat(document.getElementById('cal-precio').value);
        const fecha = document.getElementById('cal-fecha').value;

        if(nombre && !isNaN(precio)) {
            db.eventos.unshift({ nombre, precio, fecha });
            // Al agendar, restamos del disponible creando un movimiento automático
            nuevoMovimiento(`Evento: ${nombre}`, precio, 'evento');
            document.getElementById('cal-nombre').value = '';
            document.getElementById('cal-precio').value = '';
            save();
        }
    }

    function renderEventos() {
        document.getElementById('lista-eventos').innerHTML = db.eventos.map(e => `
            <div class="list-item">
                <span>🗓️ ${e.nombre} (${e.fecha})</span>
                <span style="color:var(--danger)">-${e.precio}€</span>
            </div>
        `).join('');
    }

    // COMPRAS
    function nuevaCompra() {
        const item = document.getElementById('shop-item').value;
        if(item) {
            db.compras.push(item);
            document.getElementById('shop-item').value = '';
            save();
        }
    }

    function marcarComprado(index) {
        const precio = prompt(`¿Cuánto os habéis gastado en "${db.compras[index]}"?`);
        const monto = parseFloat(precio);
        
        if(!isNaN(monto)) {
            const itemNombre = db.compras.splice(index, 1);
            db.historialCompras.unshift({ nombre: itemNombre[0], precio: monto, fecha: new Date().toLocaleDateString() });
            // Restar del disponible añadiendo a movimientos
            nuevoMovimiento(`Compra: ${itemNombre[0]}`, monto, 'compra');
            save();
        } else {
            alert("Por favor, introduce un precio válido para restar del disponible.");
        }
    }

    function renderCompras() {
        document.getElementById('lista-compra-activa').innerHTML = db.compras.map((c, i) => `
            <div class="list-item">
                <span>🛒 ${c}</span>
                <button class="btn-add" style="background:var(--secondary); padding:5px 10px" onclick="marcarComprado(${i})">Comprado €</button>
            </div>
        `).join('');

        document.getElementById('historial-compra').innerHTML = db.historialCompras.map(h => `
            <div class="list-item">
                <span style="font-size:0.9rem">${h.nombre}</span>
                <span style="font-weight:bold">${h.precio}€</span>
            </div>
        `).join('');
    }

    function changeTab(index, id) {
        document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
        document.querySelectorAll('.nav-menu li').forEach(l => l.classList.remove('active'));
        document.getElementById(id).classList.add('active');
        document.querySelectorAll('.nav-menu li')[index].classList.add('active');
    }

    updateUI();