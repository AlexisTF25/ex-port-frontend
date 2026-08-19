# EX-Prot Frontend

Interfaz web del sistema **EX-Prot**, desarrollada utilizando **HTML, CSS y JavaScript**. El frontend permite a los usuarios interactuar con los diferentes módulos del sistema y consumir los servicios proporcionados por la API backend.

## 📥 Descarga e instalación

1. Descargar el proyecto desde GitHub.
2. Descomprimir el archivo `.zip`.
3. Abrir la carpeta `EX-Prot`.
4. Entrar a la carpeta `frontend`.

La estructura principal debe quedar así:

```text
EX-Prot/
└── frontend/
    ├── index.html
    ├── css/
    ├── js/
    ├── productos/
    ├── materia_prima/
    ├── maquinas/
    ├── produccion/
    ├── calidad/
    ├── mantenimiento/
    ├── paros/
    ├── operadores/
    └── reportes/
```

## ⚙️ Instalación

El frontend **no requiere instalación de frameworks ni dependencias adicionales**.

Solo es necesario abrir la carpeta `frontend` y ejecutar el archivo:

```text
index.html
```

También se puede utilizar un servidor local como **Live Server** para ejecutar el proyecto desde el navegador.

## 🔗 Conexión con la API

El frontend se comunica con la API desarrollada en **Django REST Framework** mediante solicitudes HTTP.

La API debe estar ejecutándose para que las funciones que requieren datos del servidor funcionen correctamente.

URL del backend:

```text
http://127.0.0.1:8000/
```

## 📦 Tecnologías

* HTML5
* CSS3
* JavaScript
* Bootstrap
* Fetch API

## 📁 Módulos

El frontend contiene interfaces para los siguientes módulos:

* Productos
* Materia prima
* Máquinas
* Producción
* Calidad
* Mantenimiento
* Paros de producción
* Operadores
* Reportes y análisis

## ▶️ Ejecución

1. Iniciar la API de Django.
2. Abrir la carpeta `frontend`.
3. Abrir `index.html` en el navegador.
4. Navegar por los diferentes módulos del sistema.

## 🎯 Objetivo

Proporcionar una interfaz web sencilla y organizada para gestionar la información del sistema **EX-Prot** y comunicarse con los servicios de la API backend.
