const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos del frontend directamente desde la raíz y subcarpetas
app.use(express.static(path.join(__dirname)));

// Configuración de la conexión a la base de datos (con variables de entorno y valores por defecto)
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '', // Vacío por defecto
    database: process.env.DB_NAME || 'laboratorio_db',
    multipleStatements: true // Necesario si se ejecutan múltiples consultas
};

const mockDbPath = path.join(__dirname, 'sql', 'mock_db.json');

// MOTOR DE BASE DE DATOS EMULADO (Fallback si no funciona MySQL o XAMPP)
class MockPool {
    constructor() {
        console.log("✔ Motor de Base de Datos Virtual (JSON Local) listo.");
    }

    async getMockData() {
        try {
            if (!fs.existsSync(mockDbPath)) {
                // Si el archivo no existe, lo inicializamos vacío
                return { articulos: [], empleados: [] };
            }
            const data = fs.readFileSync(mockDbPath, 'utf8');
            return JSON.parse(data);
        } catch (e) {
            console.error("Error leyendo mock_db.json, usando datos vacíos:", e);
            return { articulos: [], empleados: [] };
        }
    }

    async saveMockData(data) {
        try {
            fs.writeFileSync(mockDbPath, JSON.stringify(data, null, 2), 'utf8');
        } catch (e) {
            console.error("Error escribiendo en mock_db.json:", e);
        }
    }

    async query(sql, params) {
        const mockDb = await this.getMockData();

        // 2.2. sp_insertar_cinco_articulos
        if (sql.includes('sp_insertar_cinco_articulos')) {
            const nuevos = [
                { codigo: 'ART_TEST1', nombre: 'Rotomartillo SDS 800W', precio: 499.00, stock: 10, marca: 'Bosch', modelo: 'GBH 2-20', fecha_registro: new Date().toISOString() },
                { codigo: 'ART_TEST2', nombre: 'Caja de Herramientas Metálica', precio: 125.00, stock: 5, marca: 'Stanley', modelo: 'STST73822', fecha_registro: new Date().toISOString() },
                { codigo: 'ART_TEST3', nombre: 'Set de Brocas Cobalt 15 pzas', precio: 45.00, stock: 15, marca: 'Makita', modelo: 'D-08660', fecha_registro: new Date().toISOString() },
                { codigo: 'ART_TEST4', nombre: 'Nivel Láser Autonivelante', precio: 320.00, stock: 3, marca: 'DeWalt', modelo: 'DW088K', fecha_registro: new Date().toISOString() },
                { codigo: 'ART_TEST5', nombre: 'Flexómetro Pro Resistente 8m', precio: 59.90, stock: 8, marca: 'Truper', modelo: 'PRO-8', fecha_registro: new Date().toISOString() }
            ];
            let agregados = 0;
            nuevos.forEach(art => {
                if (!mockDb.articulos.some(a => a.codigo === art.codigo)) {
                    mockDb.articulos.push(art);
                    agregados++;
                }
            });
            await this.saveMockData(mockDb);
            return [ { affectedRows: agregados } ];
        }

        // 1. sp_registrar_articulo
        if (sql.includes('sp_registrar_articulo')) {
            const [codigo, nombre, precio, stock, marca, modelo] = params;
            
            // Validar clave primaria duplicada
            if (mockDb.articulos.some(a => a.codigo === codigo)) {
                throw new Error(`Duplicate entry '${codigo}' for key 'PRIMARY'`);
            }
            
            mockDb.articulos.push({
                codigo,
                nombre,
                precio: parseFloat(precio),
                stock: parseInt(stock),
                marca,
                modelo,
                fecha_registro: new Date().toISOString()
            });
            await this.saveMockData(mockDb);
            return [ { affectedRows: 1 } ];
        }

        // 2. sp_listar_articulos
        if (sql.includes('sp_listar_articulos')) {
            // Clonar y ordenar por fecha descendente
            const sorted = [...mockDb.articulos].sort((a, b) => 
                new Date(b.fecha_registro) - new Date(a.fecha_registro)
            );
            return [ [ sorted ] ];
        }

        // 3. sp_contar_articulos_por_marca
        if (sql.includes('sp_contar_articulos_por_marca')) {
            const marcaBusqueda = params[0].toLowerCase().trim();
            const count = mockDb.articulos.filter(a => a.marca.toLowerCase().trim() === marcaBusqueda).length;
            return [ [ [{ cantidad: count, marca: params[0] }] ] ];
        }

        // 4. sp_buscar_articulos_por_modelo
        if (sql.includes('sp_buscar_articulos_por_modelo')) {
            const modeloBusqueda = params[0].toLowerCase().trim();
            const filtered = mockDb.articulos.filter(a => a.modelo.toLowerCase().includes(modeloBusqueda));
            return [ [ filtered ] ];
        }

        // 5. sp_articulos_sin_stock
        if (sql.includes('sp_articulos_sin_stock')) {
            const filtered = mockDb.articulos.filter(a => parseInt(a.stock) === 0);
            return [ [ filtered ] ];
        }

        // 6. sp_empleado_salario_maximo
        if (sql.includes('sp_empleado_salario_maximo')) {
            if (mockDb.empleados.length === 0) {
                return [ [ [] ] ];
            }
            const maxSalary = Math.max(...mockDb.empleados.map(e => e.salario));
            const bestPaid = mockDb.empleados.find(e => e.salario === maxSalary);
            return [ [ [ bestPaid ] ] ];
        }

        throw new Error(`Consulta simulada no implementada: ${sql}`);
    }

    async getConnection() {
        return {
            release: () => {}
        };
    }
}

let pool;

// Inicializar la conexión a la base de datos
async function initDb() {
    try {
        pool = mysql.createPool(dbConfig);
        // Validar conexión
        const conn = await pool.getConnection();
        console.log(`=================================================`);
        console.log(`✔ Conectado con éxito a MySQL en ${dbConfig.host}:${dbConfig.port}`);
        console.log(`✔ Base de datos en uso: "${dbConfig.database}"`);
        console.log(`=================================================`);
        conn.release();
    } catch (error) {
        console.warn(`=================================================`);
        console.warn(`⚠️ ALERTA: No se pudo conectar a MySQL real.`);
        console.warn(`Mensaje: ${error.message}`);
        console.warn(`-------------------------------------------------`);
        console.warn(`🔄 ACTIVANDO BASE DE DATOS EMULADA (JSON LOCAL)`);
        console.warn(`   Los datos se almacenarán en sql/mock_db.json`);
        console.warn(`   ¡No necesitas XAMPP activo para esta demostración!`);
        console.warn(`=================================================`);
        
        // Inicializar el pool simulado
        pool = new MockPool();
    }
}

// Inicializar base de datos
initDb();

// Middleware para verificar la conexión a la base de datos en las peticiones API
const checkDbConnection = (req, res, next) => {
    if (!pool) {
        return res.status(500).json({ 
            success: false, 
            error: 'Base de datos no conectada. Por favor, verifica la configuración y estado del servidor MySQL o del Mock.' 
        });
    }
    next();
};

// ==========================================
// ENDPOINTS DE LA API (PROCEDIMIENTOS ALMACENADOS)
// ==========================================

// 1. Registrar artículo (sp_registrar_articulo)
app.post('/api/articulos', checkDbConnection, async (req, res) => {
    const { codigo, nombre, precio, stock, marca, modelo } = req.body;
    
    // Validación básica en el servidor
    if (!codigo || !nombre || precio === undefined || stock === undefined || !marca || !modelo) {
        return res.status(400).json({ success: false, error: 'Todos los campos son obligatorios.' });
    }

    try {
        const [result] = await pool.query(
            'CALL sp_registrar_articulo(?, ?, ?, ?, ?, ?)',
            [codigo, nombre, parseFloat(precio), parseInt(stock), marca, modelo]
        );
        res.status(201).json({ success: true, message: 'Artículo registrado correctamente.', data: result });
    } catch (error) {
        console.error('Error al registrar artículo:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 2.2. Insertar 5 registros de prueba (sp_insertar_cinco_articulos)
app.post('/api/articulos/insertar-cinco', checkDbConnection, async (req, res) => {
    try {
        await pool.query('CALL sp_insertar_cinco_articulos()');
        res.json({ success: true, message: 'Se insertaron 5 artículos de prueba en el almacén.' });
    } catch (error) {
        console.error('Error al insertar cinco artículos:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 2. Obtener todos los artículos (sp_listar_articulos)
app.get('/api/articulos', checkDbConnection, async (req, res) => {
    try {
        const [results] = await pool.query('CALL sp_listar_articulos()');
        // mysql2 devuelve un array donde el primer elemento son las filas del procedimiento almacenado
        res.json({ success: true, data: results[0] });
    } catch (error) {
        console.error('Error al listar artículos:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 3a. Consultar cuántos artículos existen de una marca (sp_contar_articulos_por_marca)
app.get('/api/consultas/marca-count', checkDbConnection, async (req, res) => {
    const { marca } = req.query;
    if (!marca) {
        return res.status(400).json({ success: false, error: 'Debe especificar el parámetro "marca".' });
    }

    try {
        const [results] = await pool.query('CALL sp_contar_articulos_por_marca(?)', [marca]);
        res.json({ success: true, data: results[0][0] });
    } catch (error) {
        console.error('Error al contar artículos por marca:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 3b. Buscar artículos por modelo (sp_buscar_articulos_por_modelo)
app.get('/api/consultas/buscar-modelo', checkDbConnection, async (req, res) => {
    const { modelo } = req.query;
    if (!modelo) {
        return res.status(400).json({ success: false, error: 'Debe especificar el parámetro "modelo".' });
    }

    try {
        const [results] = await pool.query('CALL sp_buscar_articulos_por_modelo(?)', [modelo]);
        res.json({ success: true, data: results[0] });
    } catch (error) {
        console.error('Error al buscar artículos por modelo:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 3c. Mostrar artículos que no tienen stock (sp_articulos_sin_stock)
app.get('/api/consultas/sin-stock', checkDbConnection, async (req, res) => {
    try {
        const [results] = await pool.query('CALL sp_articulos_sin_stock()');
        res.json({ success: true, data: results[0] });
    } catch (error) {
        console.error('Error al obtener artículos sin stock:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 3d. Mostrar el empleado con el salario más alto (sp_empleado_salario_maximo)
app.get('/api/consultas/empleado-max-salario', checkDbConnection, async (req, res) => {
    try {
        const [results] = await pool.query('CALL sp_empleado_salario_maximo()');
        res.json({ success: true, data: results[0][0] || null });
    } catch (error) {
        console.error('Error al obtener empleado con salario máximo:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Endpoint comodín para servir el index.html en cualquier otra ruta
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`=================================================`);
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    console.log(`=================================================`);
});
