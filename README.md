# Gestión de Biblioteca (`callbacks_JSON`)

Aplicación de consola en Node.js para gestionar el inventario de una biblioteca simulando lectura y escritura asíncrona de datos en formato JSON mediante callbacks.

## Características

- **Consultar libros:** Lee el almacenamiento JSON simulado y muestra todos los libros en formato JSON.
- **Agregar libros:** Permite registrar nuevos libros con `titulo`, `autor`, `genero` y `disponible`.
- **Actualizar disponibilidad:** Cambia el estado de un libro a `disponible` (`true`) o `prestado` (`false`).
- **Simulación de archivo JSON:** `leerDatos` y `escribirDatos` simulan latencia asíncrona con `setTimeout` y serialización/deserialización real con `JSON.stringify` y `JSON.parse`.

## Estructura

- `biblioteca.js`: Lógica de almacenamiento JSON simulado y funciones con callbacks (`leerDatos`, `escribirDatos`, `mostrarLibros`, `agregarLibro`, `actualizarDisponibilidad`).
- `index.js`: Aplicación de consola interactiva (`readline`) y modo demostración (`--demo`).
- `biblioteca.test.js`: Pruebas automatizadas con `node:test`.

## Uso

Iniciar el menú interactivo en consola:

```bash
npm start
```

Ejecutar la demostración automática:

```bash
npm run demo
```

Ejecutar las pruebas:

```bash
npm test
```
