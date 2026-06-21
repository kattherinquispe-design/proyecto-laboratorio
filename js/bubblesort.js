// Algoritmo de Ordenamiento Bubble Sort con Visualización Animada

// ==========================================
// EJERCICIO 1: ORGANIZADOR DE LISTA DE PRECIOS
// ==========================================
const Precios = [25.50, 12.00, 30.75, 5.25, 18.90];

// ● Implementar una función llamada elboblito_sort
function elboblito_sort(arr) {
    const n = arr.length;
    for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                const temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
            }
        }
    }
    return arr;
}

// ● Imprimir la lista original
console.log("=========================================");
console.log("EJERCICIO 1 - PRECIOS ORIGINAL:");
console.log(JSON.parse(JSON.stringify(Precios))); // Clonar para mantener estado original
console.log("=========================================");

// ● Llamar a la función elboblito_sort con la lista de precios
elboblito_sort(Precios);

// ● Imprimir la lista ordenada
console.log("=========================================");
console.log("EJERCICIO 1 - PRECIOS ORDENADO (elboblito_sort):");
console.log(Precios);
console.log("=========================================");


let pricesArray = [];
let originalArrayString = '';
let isSorting = false;
const ANIMATION_DELAY = 600; // Milisegundos entre pasos

document.addEventListener('DOMContentLoaded', () => {
    // Cargar precios de Ejercicio 1 al cargar la página
    cargarPreciosEjercicio1();

    // Configurar botones
    document.getElementById('btn-generate-prices').addEventListener('click', () => {
        if (isSorting) return;
        generateRandomPrices();
    });

    document.getElementById('btn-sort-prices').addEventListener('click', () => {
        if (isSorting) return;
        runBubbleSort();
    });
});

// Cargar la lista inicial de precios del Ejercicio 1
function cargarPreciosEjercicio1() {
    pricesArray = [25.50, 12.00, 30.75, 5.25, 18.90];
    originalArrayString = pricesArray.map(p => `S/. ${p.toFixed(2)}`).join(', ');
    
    // Actualizar UI
    document.getElementById('bs-before').innerText = `[ ${originalArrayString} ]`;
    document.getElementById('bs-after').innerText = '-';
    
    renderArray();
}

// Generar una lista de precios aleatorios y renderizarlos
function generateRandomPrices() {
    pricesArray = [];
    const size = 6; // Cantidad de elementos
    
    // Lista de precios simulados con decimales realistas
    for (let i = 0; i < size; i++) {
        // Precios aleatorios entre S/. 10 y S/. 500
        const price = parseFloat((Math.random() * 490 + 10).toFixed(2));
        pricesArray.push(price);
    }
    
    originalArrayString = pricesArray.map(p => `S/. ${p.toFixed(2)}`).join(', ');
    
    // Actualizar UI
    document.getElementById('bs-before').innerText = `[ ${originalArrayString} ]`;
    document.getElementById('bs-after').innerText = '-';
    
    renderArray();
}

// Renderizar el array actual en forma de tags y barras visuales
function renderArray(comparingIndices = [], swappingIndices = [], sortedIndices = []) {
    const listTagsContainer = document.getElementById('current-list-tags');
    const arrayContainer = document.getElementById('array-container');
    
    // Limpiar contenedores
    listTagsContainer.innerHTML = '';
    arrayContainer.innerHTML = '';
    
    // Encontrar el precio máximo para escalar las barras proporcionalmente
    const maxPrice = Math.max(...pricesArray, 1);
    
    pricesArray.forEach((price, idx) => {
        // 1. Renderizar Tag
        const tag = document.createElement('span');
        tag.className = 'value-tag';
        if (comparingIndices.includes(idx) || swappingIndices.includes(idx)) {
            tag.classList.add('highlight');
        }
        tag.innerText = `S/. ${price.toFixed(2)}`;
        listTagsContainer.appendChild(tag);
        
        // 2. Renderizar Barra
        const barContainer = document.createElement('div');
        barContainer.className = 'array-bar-container';
        
        // Escalar la altura de la barra entre 40px y 150px
        const height = (price / maxPrice) * 110 + 40;
        
        const bar = document.createElement('div');
        bar.className = 'array-bar';
        bar.style.height = `${height}px`;
        bar.innerText = price.toFixed(0);
        
        // Colores según estado del algoritmo
        if (swappingIndices.includes(idx)) {
            bar.classList.add('swapping');
        } else if (comparingIndices.includes(idx)) {
            bar.classList.add('comparing');
        } else if (sortedIndices.includes(idx)) {
            bar.classList.add('sorted');
        }
        
        const label = document.createElement('span');
        label.className = 'array-label';
        label.innerText = `S/. ${price.toFixed(2)}`;
        
        barContainer.appendChild(bar);
        barContainer.appendChild(label);
        arrayContainer.appendChild(barContainer);
    });
}

// Función auxiliar para pausar la ejecución y dar tiempo a la animación
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Implementación del Algoritmo Bubble Sort Animado
async function runBubbleSort() {
    isSorting = true;
    toggleButtons(false);
    
    const n = pricesArray.length;
    const sortedIndices = [];
    
    // Clono el array para ir ordenando
    let arr = [...pricesArray];
    
    for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
            // Indicar que estamos comparando arr[j] y arr[j+1]
            renderArray([j, j + 1], [], sortedIndices);
            await sleep(ANIMATION_DELAY);
            
            if (arr[j] > arr[j + 1]) {
                // Indicar intercambio (swapping)
                renderArray([], [j, j + 1], sortedIndices);
                await sleep(ANIMATION_DELAY / 2);
                
                // Intercambiar
                const temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
                pricesArray = [...arr];
                
                renderArray([], [j, j + 1], sortedIndices);
                await sleep(ANIMATION_DELAY / 2);
            }
        }
        // El último elemento procesado ya queda ordenado en su posición final
        sortedIndices.push(n - i - 1);
    }
    // El primer elemento restante también queda ordenado
    sortedIndices.push(0);
    
    // Renderizado final ordenado completo
    renderArray([], [], sortedIndices);
    
    // Actualizar texto final (Después)
    const sortedArrayString = pricesArray.map(p => `S/. ${p.toFixed(2)}`).join(', ');
    document.getElementById('bs-after').innerText = `[ ${sortedArrayString} ]`;
    
    showToast('Ordenamiento finalizado correctamente.', 'success');
    
    isSorting = false;
    toggleButtons(true);
}

// Activar o desactivar los controles durante el ordenamiento
function toggleButtons(enabled) {
    const btnGen = document.getElementById('btn-generate-prices');
    const btnSort = document.getElementById('btn-sort-prices');
    
    if (enabled) {
        btnGen.removeAttribute('disabled');
        btnSort.removeAttribute('disabled');
        btnGen.style.opacity = '1';
        btnSort.style.opacity = '1';
    } else {
        btnGen.setAttribute('disabled', 'true');
        btnSort.setAttribute('disabled', 'true');
        btnGen.style.opacity = '0.5';
        btnSort.style.opacity = '0.5';
    }
}
