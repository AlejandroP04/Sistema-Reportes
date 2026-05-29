// ================= PROTECCIÓN DE RUTA Y USUARIO =================
if (!localStorage.getItem('usuarioActivo')) {
    window.location.href = 'Login.html';
}

const infoElements = document.querySelectorAll('.profile .info p b');
infoElements.forEach(el => el.innerText = localStorage.getItem('usuarioActivo'));

const logoutBtns = document.querySelectorAll('a[href="Login.html"]');
logoutBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        localStorage.removeItem('usuarioActivo');
    });
});

// ================= LÓGICA DEL TEMA =================
const themeToggler = document.querySelector(".theme-toggler");
if(themeToggler) {
    if(localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-theme-variables');
        themeToggler.querySelector('span:nth-child(1)').classList.remove('active');
        themeToggler.querySelector('span:nth-child(2)').classList.add('active');
    }
    themeToggler.addEventListener('click', () => {
        document.body.classList.toggle('dark-theme-variables');
        themeToggler.querySelector('span:nth-child(1)').classList.toggle('active');
        themeToggler.querySelector('span:nth-child(2)').classList.toggle('active');
        localStorage.setItem('theme', document.body.classList.contains('dark-theme-variables') ? 'dark' : 'light');
    });
}

// ================= LÓGICA DEL MENÚ LATERAL (ILUMINACIÓN AZUL) =================
function activarMenuLateral() {
    const sidebarLinks = document.querySelectorAll('.sidebar a');
    let rutaActual = window.location.pathname.split('/').pop(); 

    if (rutaActual === '') rutaActual = 'Dashboard.html';

    sidebarLinks.forEach(link => {
        link.classList.remove('active'); 
        let linkDestino = link.getAttribute('href');
        
        if (rutaActual === linkDestino) {
            link.classList.add('active');
        }
    });

    // Mantener iluminado "Reportes" si estamos en sus sub-páginas
    if (rutaActual === 'Nuevo_Reporte.html' || rutaActual === 'Detalle_Reporte.html' || rutaActual === 'Panel.html') {
        sidebarLinks.forEach(link => {
            let titulo = link.querySelector('h3');
            if (titulo && titulo.innerText === 'Reportes') {
                link.classList.add('active');
            }
        });
    }
}
activarMenuLateral();

// ================= 1. LÓGICA DEL PANEL PRINCIPAL =================
if (document.getElementById('tablaReportesBody')) {
    async function cargarPanel() {
        try {
            const res = await fetch('http://localhost:3000/api/reportes');
            const reportes = await res.json();
            
            document.getElementById('total-reportes').innerText = reportes.length;
            document.getElementById('total-pendientes').innerText = reportes.filter(r => r.estado === 'Pendiente').length;
            document.getElementById('total-atendidos').innerText = reportes.filter(r => r.estado === 'Atendido').length;

            const tbody = document.getElementById('tablaReportesBody');
            tbody.innerHTML = '';
            
            reportes.forEach(rep => {
                let badge = rep.tipo === 'aula' ? 'badge-blue' : (rep.tipo === 'bano' ? 'badge-purple' : 'badge-orange');
                let tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${new Date(rep.fecha).toLocaleDateString()}</td>
                    <td><b>${rep.reportero.substring(0,2).toUpperCase()}</b> ${rep.reportero}</td>
                    <td><span class="${badge}">${rep.tipo.toUpperCase()}</span></td>
                    <td>${rep.edificio}<br><small>${rep.aula}</small></td>
                    <td class="${rep.estado === 'Atendido' ? 'success' : 'warning'}">${rep.estado}</td>
                    <td>
                        <span class="material-symbols-outlined action-icon" title="Ver Detalle" onclick="window.location.href='Detalle_Reporte.html?id=${rep.id}'">visibility</span> 
                        <span class="material-symbols-outlined action-icon" title="Eliminar" onclick="borrarReporte(${rep.id})" style="color: var(--color-danger);">delete</span>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        } catch (error) {
            console.error("Error cargando reportes:", error);
        }
    }
    cargarPanel();
}

window.borrarReporte = async function(id) {
    if(confirm("¿Estás seguro de eliminar el reporte #" + id + "?")) {
        await fetch('http://localhost:3000/api/reportes/' + id, { method: 'DELETE' });
        window.location.reload(); 
    }
}

// ================= 2. LÓGICA DE NUEVO REPORTE =================
if (document.getElementById('formNuevoReporte')) {
    document.getElementById('formNuevoReporte').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        let nuevoReporte = {
            reportero: document.getElementById('inpNombre').value,
            fecha: document.getElementById('inpFecha').value,
            tipo: document.getElementById('inpTipo').value,
            edificio: document.getElementById('inpEdificio').value,
            aula: document.getElementById('inpAula').value,
            urgencia: document.getElementById('inpUrgencia').value,
            limpieza: document.getElementById('inpLimpieza').value,
            iluminacion: document.getElementById('inpIluminacion').checked,
            mobiliario: document.getElementById('inpMobiliario').checked,
            notas: document.getElementById('inpNotas').value
        };

        try {
            const res = await fetch('http://localhost:3000/api/reportes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(nuevoReporte)
            });
            const data = await res.json();
            
            if(data.success) {
                alert('¡Reporte guardado con éxito!');
                window.location.href = 'Panel.html'; 
            }
        } catch (error) {
            alert("Error al guardar el reporte.");
        }
    });
}

// ================= 3. LÓGICA DE DETALLE DE REPORTE =================
if (document.getElementById('det-id')) {
    const urlParams = new URLSearchParams(window.location.search);
    const idReporte = urlParams.get('id');
    
    async function cargarDetalle() {
        try {
            const res = await fetch('http://localhost:3000/api/reportes/' + idReporte);
            if(!res.ok) throw new Error("No encontrado");
            const rep = await res.json();
            
            document.getElementById('det-id').innerText = '#R-' + rep.id;
            document.getElementById('det-fecha-top').innerText = 'Creado el ' + new Date(rep.fecha).toLocaleDateString();
            document.getElementById('det-reportero').innerText = rep.reportero;
            document.getElementById('det-fecha').innerText = new Date(rep.fecha).toLocaleDateString();
            document.getElementById('det-tipo').innerText = rep.tipo.toUpperCase();
            document.getElementById('det-ubicacion').innerText = rep.edificio + ', ' + rep.aula;
            document.getElementById('det-notas').innerText = rep.notas || 'Sin notas adicionales.';
            
            let statusBadge = document.getElementById('det-estado-badge');
            let btnAtendido = document.getElementById('btn-marcar-atendido');
            
            if(rep.estado === 'Atendido') {
                statusBadge.className = 'badge-blue';
                statusBadge.innerText = 'Atendido';
                btnAtendido.style.display = 'none';
                document.getElementById('estado-atencion-texto').innerText = 'Este reporte ya fue solucionado y marcado como atendido.';
            } else {
                statusBadge.className = 'badge-orange';
                statusBadge.innerText = 'Acción Pendiente';
            }

            btnAtendido.addEventListener('click', async function() {
                await fetch('http://localhost:3000/api/reportes/' + rep.id, { method: 'PUT' });
                alert('El reporte se ha marcado como Atendido.');
                window.location.reload();
            });

        } catch (error) {
            alert('Error: Reporte no encontrado.');
            window.location.href = 'Panel.html';
        }
    }
    cargarDetalle();
}