// API URL Base
const API_URL = ''; // URL relativa puesto que el frontend es servido por el propio backend

document.addEventListener('DOMContentLoaded', () => {
    // Cargar artículos inicialmente
    listarArticulos();

    // Event Listener del Formulario de Registro
    const formArticulo = document.getElementById('form-articulo');
    if (formArticulo) {
        formArticulo.addEventListener('submit', registrarArticulo);
    }

    // Event Listeners de las Consultas SQL
    document.getElementById('btn-query-marca').addEventListener('click', consultarMarca);
    document.getElementById('btn-query-modelo').addEventListener('click', consultarModelo);
    document.getElementById('btn-query-stock').addEventListener('click', consultarSinStock);
    document.getElementById('btn-query-salario').addEventListener('click', consultarEmpleadoMaxSalario);

    // Event Listener del procedimiento de inserción masiva (5 registros)
    const btnInsertarCinco = document.getElementById('btn-insertar-cinco');
    if (btnInsertarCinco) {
        btnInsertarCinco.addEventListener('click', insertarCincoArticulos);
    }
});

// ==========================================
// 1. OBTENER Y LISTAR ARTÍCULOS
// ==========================================
async function listarArticulos() {
    const tabla = document.getElementById('tabla-articulos');
    const tbody = tabla.querySelector('tbody');
    
    try {
        const response = await fetch(`${API_URL}/api/articulos`);
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.error || 'Error al obtener artículos.');
        }
        
        const articulos = result.data;
        tbody.innerHTML = '';
        
        if (articulos.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center; color: var(--text-muted);">
                        No hay artículos registrados.
                    </td>
                </tr>`;
            return;
        }
        
        articulos.forEach(art => {
            const tr = document.createElement('tr');
            
            const precioFormateado = parseFloat(art.precio).toLocaleString('es-PE', {
                style: 'currency',
                currency: 'PEN'
            });
            
            const badgeStock = art.stock > 0 
                ? `<span class="badge badge-success">En Stock (${art.stock})</span>`
                : `<span class="badge badge-error">Agotado</span>`;
                
            tr.innerHTML = `
                <td style="font-weight: 600; color: var(--primary);">${escapeHTML(art.codigo)}</td>
                <td>${escapeHTML(art.nombre)}</td>
                <td>${escapeHTML(art.marca)}</td>
                <td>${escapeHTML(art.modelo)}</td>
                <td style="font-weight: 500;">${precioFormateado}</td>
                <td>${art.stock}</td>
                <td>${badgeStock}</td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        console.error(err);
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; color: var(--error); font-weight: 500;">
                    <i class="fa-solid fa-triangle-exclamation"></i> Error de conexión: ${escapeHTML(err.message)}
                </td>
            </tr>`;
    }
}

// ==========================================
// 2. REGISTRAR UN NUEVO ARTÍCULO (POST)
// ==========================================
async function registrarArticulo(e) {
    e.preventDefault();
    
    const codigo = document.getElementById('codigo').value.trim();
    const nombre = document.getElementById('nombre').value.trim();
    const precio = document.getElementById('precio').value;
    const stock = document.getElementById('stock').value;
    const marca = document.getElementById('marca').value.trim();
    const modelo = document.getElementById('modelo').value.trim();
    
    const data = { codigo, nombre, precio, stock, marca, modelo };
    
    try {
        const response = await fetch(`${API_URL}/api/articulos`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.error || 'Error al guardar el artículo.');
        }
        
        showToast('Artículo registrado con éxito.', 'success');
        document.getElementById('form-articulo').reset();
        
        // Recargar la lista
        listarArticulos();
    } catch (err) {
        console.error(err);
        showToast(err.message, 'error');
    }
}

// ==========================================
// 3. CONSULTAS DE PROCEDIMIENTOS ALMACENADOS
// ==========================================

// Consulta A: Artículos por marca
async function consultarMarca() {
    const marcaInput = document.getElementById('query-marca-input');
    const marca = marcaInput.value.trim();
    const resultBox = document.getElementById('result-marca');
    
    if (!marca) {
        showToast('Por favor, ingresa una marca.', 'warning');
        return;
    }
    
    resultBox.classList.remove('has-data');
    resultBox.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Consultando...';
    
    try {
        const response = await fetch(`${API_URL}/api/consultas/marca-count?marca=${encodeURIComponent(marca)}`);
        const result = await response.json();
        
        if (!result.success) throw new Error(result.error);
        
        resultBox.classList.add('has-data');
        resultBox.innerHTML = `
            <div style="text-align: center;">
                <span style="font-size: 13px; color: var(--text-secondary); display: block; margin-bottom: 4px;">Marca Consultada: <strong>${escapeHTML(result.data.marca)}</strong></span>
                <span style="font-size: 28px; font-weight: 700; color: var(--primary);">${result.data.cantidad}</span>
                <span style="font-size: 13px; color: var(--text-secondary); display: block; margin-top: 4px;">artículos registrados</span>
            </div>
        `;
    } catch (err) {
        resultBox.innerHTML = `<span style="color: var(--error);"><i class="fa-solid fa-circle-xmark"></i> ${escapeHTML(err.message)}</span>`;
    }
}

// Consulta B: Buscar por modelo
async function consultarModelo() {
    const modeloInput = document.getElementById('query-modelo-input');
    const modelo = modeloInput.value.trim();
    const resultBox = document.getElementById('result-modelo');
    
    if (!modelo) {
        showToast('Por favor, ingresa un modelo.', 'warning');
        return;
    }
    
    resultBox.classList.remove('has-data');
    resultBox.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Buscando...';
    
    try {
        const response = await fetch(`${API_URL}/api/consultas/buscar-modelo?modelo=${encodeURIComponent(modelo)}`);
        const result = await response.json();
        
        if (!result.success) throw new Error(result.error);
        
        const articulos = result.data;
        resultBox.classList.add('has-data');
        
        if (articulos.length === 0) {
            resultBox.innerHTML = '<div style="text-align: center; color: var(--text-muted);">No se encontraron modelos con ese término.</div>';
            return;
        }
        
        let htmlTable = `
            <table style="font-size: 12px;">
                <thead>
                    <tr>
                        <th>Cód.</th>
                        <th>Nombre</th>
                        <th>Marca</th>
                        <th>Modelo</th>
                        <th>Precio</th>
                        <th>Stock</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        articulos.forEach(art => {
            htmlTable += `
                <tr>
                    <td style="font-weight: 600; color: var(--primary);">${escapeHTML(art.codigo)}</td>
                    <td>${escapeHTML(art.nombre)}</td>
                    <td>${escapeHTML(art.marca)}</td>
                    <td>${escapeHTML(art.modelo)}</td>
                    <td>S/. ${parseFloat(art.precio).toFixed(2)}</td>
                    <td>${art.stock}</td>
                </tr>
            `;
        });
        
        htmlTable += '</tbody></table>';
        resultBox.innerHTML = htmlTable;
    } catch (err) {
        resultBox.innerHTML = `<span style="color: var(--error);"><i class="fa-solid fa-circle-xmark"></i> ${escapeHTML(err.message)}</span>`;
    }
}

// Consulta C: Artículos sin stock
async function consultarSinStock() {
    const resultBox = document.getElementById('result-stock');
    
    resultBox.classList.remove('has-data');
    resultBox.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Consultando inventario...';
    
    try {
        const response = await fetch(`${API_URL}/api/consultas/sin-stock`);
        const result = await response.json();
        
        if (!result.success) throw new Error(result.error);
        
        const articulos = result.data;
        resultBox.classList.add('has-data');
        
        if (articulos.length === 0) {
            resultBox.innerHTML = '<div style="text-align: center; color: var(--success); font-weight: 600;"><i class="fa-solid fa-circle-check"></i> ¡Todo el inventario tiene stock disponible!</div>';
            return;
        }
        
        let htmlTable = `
            <table style="font-size: 12px;">
                <thead>
                    <tr>
                        <th>Cód.</th>
                        <th>Nombre</th>
                        <th>Marca</th>
                        <th>Modelo</th>
                        <th>Precio</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        articulos.forEach(art => {
            htmlTable += `
                <tr style="background-color: rgba(239, 68, 68, 0.02);">
                    <td style="font-weight: 600; color: var(--error);">${escapeHTML(art.codigo)}</td>
                    <td>${escapeHTML(art.nombre)}</td>
                    <td>${escapeHTML(art.marca)}</td>
                    <td>${escapeHTML(art.modelo)}</td>
                    <td>S/. ${parseFloat(art.precio).toFixed(2)}</td>
                </tr>
            `;
        });
        
        htmlTable += '</tbody></table>';
        resultBox.innerHTML = htmlTable;
    } catch (err) {
        resultBox.innerHTML = `<span style="color: var(--error);"><i class="fa-solid fa-circle-xmark"></i> ${escapeHTML(err.message)}</span>`;
    }
}

// Consulta D: Empleado con salario máximo
async function consultarEmpleadoMaxSalario() {
    const resultBox = document.getElementById('result-salario');
    
    resultBox.classList.remove('has-data');
    resultBox.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Calculando nómina...';
    
    try {
        const response = await fetch(`${API_URL}/api/consultas/empleado-max-salario`);
        const result = await response.json();
        
        if (!result.success) throw new Error(result.error);
        
        const emp = result.data;
        resultBox.classList.add('has-data');
        
        if (!emp) {
            resultBox.innerHTML = '<div style="text-align: center; color: var(--text-muted);">No hay empleados registrados.</div>';
            return;
        }
        
        const salarioFormateado = parseFloat(emp.salario).toLocaleString('es-PE', {
            style: 'currency',
            currency: 'PEN'
        });
        
        resultBox.innerHTML = `
            <div style="display: flex; align-items: center; gap: 16px; padding: 4px;">
                <div style="background-color: var(--primary-light); color: var(--primary); width: 48px; height: 48px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 22px;">
                    <i class="fa-solid fa-user-tie"></i>
                </div>
                <div>
                    <h4 style="font-family: var(--font-heading); font-size: 16px; color: var(--text-primary); margin-bottom: 2px;">${escapeHTML(emp.nombre)}</h4>
                    <span style="font-size: 12px; color: var(--text-secondary); display: block; margin-bottom: 6px;">Cargo: <strong>${escapeHTML(emp.cargo)}</strong></span>
                    <span class="badge badge-info" style="font-size: 13px; font-weight: 700; padding: 4px 10px;">Salario: ${salarioFormateado}</span>
                </div>
            </div>
        `;
    } catch (err) {
        resultBox.innerHTML = `<span style="color: var(--error);"><i class="fa-solid fa-circle-xmark"></i> ${escapeHTML(err.message)}</span>`;
    }
}

// Utilidad para evitar Inyecciones XSS
function escapeHTML(str) {
    if (!str) return '';
    return str.toString()
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// ==========================================
// EXTRA: INSERTAR 5 REGISTROS DE PRUEBA (POST)
// ==========================================
async function insertarCincoArticulos() {
    try {
        const response = await fetch(`${API_URL}/api/articulos/insertar-cinco`, {
            method: 'POST'
        });
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.error || 'Error al ejecutar sp_insertar_cinco_articulos.');
        }
        
        showToast(result.message, 'success');
        listarArticulos();
    } catch (err) {
        console.error(err);
        showToast(err.message, 'error');
    }
}
