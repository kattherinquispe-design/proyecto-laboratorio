// Gestión de Inventario de Ferretería - Ordenamiento Compuesto (Precio y Nombre)

// Productos iniciales desordenados (del EJERCICIO 2 de "Mi Causha el ferretero")
const productosSemilla = [
    { nombre: 'Martillo', precio: 15.50 },
    { nombre: 'Clavos', precio: 3.75 },
    { nombre: 'Sierra', precio: 45.00 },
    { nombre: 'Destornillador', precio: 15.50 },
    { nombre: 'Cinta Métrica', precio: 8.20 },
    { nombre: 'Llave Inglesa', precio: 15.50 },
    { nombre: 'Guantes', precio: 3.75 }
];

// Array de inventario exacto para cumplir los requisitos literales del EJERCICIO 2
const inventario = [
    { nombre: 'Martillo', precio: 15.50 },
    { nombre: 'Clavos', precio: 3.75 },
    { nombre: 'Sierra', precio: 45.00 },
    { nombre: 'Destornillador', precio: 15.50 },
    { nombre: 'Cinta Métrica', precio: 8.20 },
    { nombre: 'Llave Inglesa', precio: 15.50 },
    { nombre: 'Guantes', precio: 3.75 }
];


let inventarioProductos = [];

document.addEventListener('DOMContentLoaded', () => {
    // Clonar lista de semilla para iniciar
    restaurarInventario();

    // Configurar botones
    document.getElementById('btn-sort-inventory').addEventListener('click', ordenarInventario);
    document.getElementById('btn-restore-inventory').addEventListener('click', restaurarInventario);
});

// Cargar la lista desordenada original
function restaurarInventario() {
    // Clonamos por valor
    inventarioProductos = productosSemilla.map(p => ({ ...p }));
    renderInventario();
    showToast('Lista de inventario restablecida al orden inicial.', 'info');
}

// Renderizar la tabla de productos de ferretería
function renderInventario() {
    const tbody = document.querySelector('#tabla-inventario tbody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    inventarioProductos.forEach((prod, index) => {
        const tr = document.createElement('tr');
        
        // Agregar una clase especial a los precios que están duplicados para ayudar visualmente
        const tienePrecioDuplicado = inventarioProductos.filter(p => p.precio === prod.precio).length > 1;
        const estiloPrecio = tienePrecioDuplicado 
            ? 'color: var(--primary); font-weight: 700;' 
            : 'font-weight: 500;';
            
        tr.innerHTML = `
            <td style="color: var(--text-muted); font-weight: 500; width: 60px;">${index + 1}</td>
            <td style="font-weight: 500;">${escapeHTML(prod.nombre)}</td>
            <td style="${estiloPrecio}">S/. ${prod.precio.toFixed(2)}</td>
        `;
        
        // Agregar efecto de fade-in para simular actualización
        tr.style.animation = 'fadeIn 0.3s ease';
        tbody.appendChild(tr);
    });
}

// Ordenar inventario en la UI llamando a la función del EJERCICIO 2
function ordenarInventario() {
    sort_inventario(inventarioProductos);
    renderInventario();
    showToast('Inventario ordenado por precio y luego alfabéticamente.', 'success');
}

// ● Crear una función llamada sort_inventario
// ● La función debe ordenar la lista primero por precio (en caso de empate de precios, debe ordenarse por nombre alfabéticamente)
function sort_inventario(lista) {
    lista.sort((a, b) => {
        // Criterio 1: Precio (menor a mayor)
        if (a.precio !== b.precio) {
            return a.precio - b.precio;
        }
        // Criterio 2: Nombre (Orden alfabético) si el precio es idéntico
        return a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' });
    });
    return lista;
}

// ● Imprimir la lista de inventario original
console.log("=========================================");
console.log("EJERCICIO 2 - INVENTARIO ORIGINAL:");
console.log(JSON.parse(JSON.stringify(inventario))); // Se clona para mostrar el estado antes de ordenar
console.log("=========================================");

// ● Llamar a la función
sort_inventario(inventario);

// ● Imprimir la lista de inventario ordenada
console.log("=========================================");
console.log("EJERCICIO 2 - INVENTARIO ORDENADO:");
console.log(inventario);
console.log("=========================================");

// Utilidad anti-XSS
function escapeHTML(str) {
    if (!str) return '';
    return str.toString()
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
