# Proyecto de Laboratorio: Base de Datos y Algoritmos

Este proyecto es una aplicación web interactiva diseñada en una paleta de **colores claros**, estructurada de forma limpia y ordenada. Demuestra la integración de un backend en Node.js (Express) con una base de datos MySQL mediante **procedimientos almacenados**, junto con simulaciones de **algoritmos de ordenamiento**.

---

## 📁 Estructura del Proyecto

El proyecto está organizado de la siguiente manera:

```text
PROYECTO-LABORATORIO/
│
├── package.json          # Dependencias y scripts de Node.js
├── server.js             # Servidor Express y APIs conectadas a MySQL
│
├── index.html            # Interfaz web principal (Dashboard de Laboratorio)
│
├── css/
│   └── estilos.css       # Hoja de estilos con diseño moderno en colores claros
│
├── js/
│   ├── articulos.js      # Consumo de API para artículos y consultas SQL
│   ├── bubblesort.js     # Lógica y animación del algoritmo Bubble Sort de precios
│   └── inventario.js     # Ordenamiento compuesto para productos de ferretería
│
├── sql/
│   ├── usuario.sql       # Creación de la base de datos y usuario de pruebas
│   ├── tablas.sql        # Esquema de tablas e inserción de datos semilla
│   └── procedimientos.sql# Procedimientos almacenados para la lógica del sistema
│
├── img/
│   └── logo.png          # Logotipo del sistema del laboratorio
│
└── README.md             # Instrucciones de uso e instalación
```

---

## 🛠️ Instalación y Configuración

### 1. Configuración de la Base de Datos (MySQL)

Asegúrate de que tu servidor MySQL esté activo (por defecto se ejecuta en el puerto `3306`).

Ejecuta los scripts SQL contenidos en la carpeta `sql/` en tu gestor de base de datos preferido (MySQL Workbench, phpMyAdmin, DBeaver, o consola) en el siguiente orden:

1. **`sql/usuario.sql`**: Crea la base de datos `laboratorio_db` y el usuario de acceso `laboratorio_user` con contraseña `lab_password123`.
2. **`sql/tablas.sql`**: Crea las tablas necesarias (`articulos` y `empleados`) e inserta datos semilla.
3. **`sql/procedimientos.sql`**: Registra todos los procedimientos almacenados solicitados.

### 2. Configuración de Variables de Entorno (Opcional)

Si utilizas una contraseña o usuario de MySQL diferente, puedes crear un archivo llamado `.env` en la raíz del proyecto con la siguiente estructura:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=laboratorio_user
DB_PASSWORD=lab_password123
DB_NAME=laboratorio_db
PORT=3000
```

*Nota: Si no se crea el archivo `.env`, la aplicación intentará conectarse a `localhost:3306` utilizando por defecto el usuario `root` y contraseña vacía.*

### 3. Instalación de Dependencias de Node.js

Abre una terminal en la carpeta del proyecto y ejecuta:

```bash
npm install
```

---

## 🚀 Ejecución del Servidor

Para iniciar el servidor de desarrollo, ejecuta el siguiente comando:

```bash
npm start
```

Verás una salida en consola confirmando que la base de datos se conectó correctamente y que el servidor web se encuentra listo:

```text
=================================================
🚀 Servidor corriendo en http://localhost:3000
=================================================
=================================================
✔ Conectado con éxito a MySQL en localhost:3306
✔ Base de datos en uso: "laboratorio_db"
=================================================
```

Abre tu navegador e ingresa a: **[http://localhost:3000](http://localhost:3000)**

---

## 🖥️ Funcionalidades del Sistema

### 1. Registro de Artículos
- Formulario interactivo que recopila: Código, Nombre, Precio, Stock, Marca y Modelo.
- Guarda los datos de manera persistente en la base de datos invocando el procedimiento almacenado `sp_registrar_articulo`.

### 2. Lista de Artículos
- Tabla en tiempo real que lista los artículos del laboratorio invocando `sp_listar_articulos`.
- Formatea de forma dinámica las monedas locales (S/.) e incluye badges de colores para identificar el stock disponible o si está agotado.

### 3. Consultas de Procedimientos
Ofrece consultas directas a los siguientes procedimientos almacenados de MySQL:
- **Cantidad de Artículos por Marca** (`sp_contar_articulos_por_marca`): Permite consultar el número total de artículos filtrados por una marca.
- **Buscar por Modelo** (`sp_buscar_articulos_por_modelo`): Filtra artículos que coincidan con un texto del modelo.
- **Mostrar sin Stock** (`sp_articulos_sin_stock`): Lista de artículos con stock igual a 0.
- **Empleado con Salario Más Alto** (`sp_empleado_salario_maximo`): Retorna al empleado con mayor remuneración en la empresa (útil para demostrar subconsultas en procedimientos).

### 4. Ordenamiento de Precios (Bubble Sort)
- Simula y grafica en barras verticales una serie de precios desordenados.
- Presionando "Ordenar", se ejecuta el algoritmo **Bubble Sort** animando visualmente cada comparación (barras amarillas) e intercambio (barras rojas) paso a paso hasta dejar la lista ordenada (barras verdes).
- Muestra los arrays antes y después de aplicar el algoritmo.

### 5. Gestión de Inventario (Ferretería)
- Demuestra el ordenamiento compuesto en objetos.
- Permite ordenar una lista precargada de productos ferreteros por **precio** de menor a mayor.
- Si dos productos comparten el mismo precio, se realiza una clasificación secundaria en **orden alfabético** (por nombre).
