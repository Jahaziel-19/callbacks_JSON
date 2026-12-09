const DEFAULT_DELAY_MS = 600;

const DATOS_INICIALES = {
  libros: [
    {
      titulo: "Cien años de soledad",
      autor: "Gabriel García Márquez",
      genero: "Realismo mágico",
      disponible: true,
    },
    {
      titulo: "1984",
      autor: "George Orwell",
      genero: "Distopía",
      disponible: true,
    },
    {
      titulo: "El Principito",
      autor: "Antoine de Saint-Exupéry",
      genero: "Fábula",
      disponible: false,
    },
  ],
};

/**
 * Crea un almacenamiento simulado de archivo JSON en memoria.
 * @param {object} [datosIniciales] Objeto inicial de la biblioteca.
 * @param {number} [delayMs] Retraso simulado en milisegundos.
 */
function crearBiblioteca(datosIniciales = DATOS_INICIALES, delayMs = DEFAULT_DELAY_MS) {
  let archivoJsonSimulado = JSON.stringify(datosIniciales, null, 2);

  /**
   * Normaliza el estado de disponibilidad a booleano.
   * Acepta booleanos o los textos "disponible" / "prestado".
   * @param {boolean|string} valor
   * @returns {boolean|null}
   */
  function normalizarDisponibilidad(valor) {
    if (typeof valor === "boolean") {
      return valor;
    }

    if (typeof valor === "string") {
      const texto = valor.trim().toLowerCase();
      if (texto === "disponible") return true;
      if (texto === "prestado") return false;
    }

    return null;
  }

  /**
   * Convierte el estado booleano a su representación legible.
   * @param {boolean} disponible
   * @returns {string}
   */
  function formatearEstado(disponible) {
    return disponible ? "disponible" : "prestado";
  }

  /**
   * Simula la lectura asincrónica de un archivo JSON usando un callback.
   * @param {(error: Error|null, datos?: { libros: Array<object> }) => void} callback
   */
  function leerDatos(callback) {
    setTimeout(() => {
      try {
        const datos = JSON.parse(archivoJsonSimulado);
        callback(null, datos);
      } catch (error) {
        callback(new Error(`Error al leer los datos JSON: ${error.message}`));
      }
    }, delayMs);
  }

  /**
   * Simula la escritura asincrónica en un archivo JSON usando un callback.
   * @param {{ libros: Array<object> }} nuevosDatos
   * @param {(error: Error|null) => void} callback
   */
  function escribirDatos(nuevosDatos, callback) {
    setTimeout(() => {
      try {
        if (!nuevosDatos || !Array.isArray(nuevosDatos.libros)) {
          callback(new Error("Estructura de datos inválida: se esperaba una propiedad 'libros'."));
          return;
        }
        archivoJsonSimulado = JSON.stringify(nuevosDatos, null, 2);
        callback(null);
      } catch (error) {
        callback(new Error(`Error al escribir los datos JSON: ${error.message}`));
      }
    }, delayMs);
  }

  /**
   * Consulta todos los libros almacenados en formato JSON.
   * @param {(error: Error|null, jsonFormateado?: string, datos?: { libros: Array<object> }) => void} [callback]
   */
  function mostrarLibros(callback) {
    leerDatos((error, datos) => {
      if (error) {
        if (callback) callback(error);
        return;
      }

      const jsonFormateado = JSON.stringify(datos, null, 2);
      if (callback) {
        callback(null, jsonFormateado, datos);
      } else {
        console.log("\nInventario de libros (JSON):");
        console.log(jsonFormateado);
      }
    });
  }

  /**
   * Agrega un nuevo libro al inventario y simula el guardado en JSON.
   * @param {string} titulo
   * @param {string} autor
   * @param {string} genero
   * @param {boolean|string} disponible
   * @param {(error: Error|null, libroAgregado?: object) => void} callback
   */
  function agregarLibro(titulo, autor, genero, disponible, callback) {
    const tituloLimpio = typeof titulo === "string" ? titulo.trim() : "";
    const autorLimpio = typeof autor === "string" ? autor.trim() : "";
    const generoLimpio = typeof genero === "string" ? genero.trim() : "";
    const estadoNormalizado = normalizarDisponibilidad(disponible);

    if (!tituloLimpio || !autorLimpio || !generoLimpio) {
      callback(new Error("Los campos 'titulo', 'autor' y 'genero' son obligatorios."));
      return;
    }

    if (estadoNormalizado === null) {
      callback(new Error("El estado debe ser booleano o 'disponible' / 'prestado'."));
      return;
    }

    leerDatos((errorLectura, datos) => {
      if (errorLectura) {
        callback(errorLectura);
        return;
      }

      const existe = datos.libros.some(
        (libro) => libro.titulo.trim().toLowerCase() === tituloLimpio.toLowerCase()
      );
      if (existe) {
        callback(new Error(`El libro "${tituloLimpio}" ya existe en el inventario.`));
        return;
      }

      const nuevoLibro = {
        titulo: tituloLimpio,
        autor: autorLimpio,
        genero: generoLimpio,
        disponible: estadoNormalizado,
      };

      datos.libros.push(nuevoLibro);

      escribirDatos(datos, (errorEscritura) => {
        if (errorEscritura) {
          callback(errorEscritura);
          return;
        }
        callback(null, nuevoLibro);
      });
    });
  }

  /**
   * Actualiza la disponibilidad de un libro ('disponible' o 'prestado') y guarda en JSON.
   * @param {string} titulo
   * @param {boolean|string} nuevoEstado
   * @param {(error: Error|null, libroActualizado?: object) => void} callback
   */
  function actualizarDisponibilidad(titulo, nuevoEstado, callback) {
    const tituloLimpio = typeof titulo === "string" ? titulo.trim() : "";
    const estadoNormalizado = normalizarDisponibilidad(nuevoEstado);

    if (!tituloLimpio) {
      callback(new Error("Debes proporcionar el título del libro."));
      return;
    }

    if (estadoNormalizado === null) {
      callback(new Error("Estado inválido. Usa 'disponible' o 'prestado'."));
      return;
    }

    leerDatos((errorLectura, datos) => {
      if (errorLectura) {
        callback(errorLectura);
        return;
      }

      const libro = datos.libros.find(
        (item) => item.titulo.trim().toLowerCase() === tituloLimpio.toLowerCase()
      );

      if (!libro) {
        callback(new Error(`No se encontró el libro "${tituloLimpio}" en el inventario.`));
        return;
      }

      libro.disponible = estadoNormalizado;

      escribirDatos(datos, (errorEscritura) => {
        if (errorEscritura) {
          callback(errorEscritura);
          return;
        }
        callback(null, libro);
      });
    });
  }

  return {
    leerDatos,
    escribirDatos,
    mostrarLibros,
    agregarLibro,
    actualizarDisponibilidad,
    formatearEstado,
    normalizarDisponibilidad,
  };
}

const instanciaPorDefecto = crearBiblioteca();

module.exports = {
  DATOS_INICIALES,
  crearBiblioteca,
  ...instanciaPorDefecto,
};
