const readline = require("readline");
const {
  crearBiblioteca,
  mostrarLibros,
  agregarLibro,
  actualizarDisponibilidad,
  formatearEstado,
} = require("./biblioteca");

/**
 * Ejecuta una demostración secuencial usando callbacks anidados
 * sobre una instancia limpia de la biblioteca.
 * @param {() => void} [alFinalizar]
 */
function ejecutarDemo(alFinalizar) {
  const demo = crearBiblioteca();

  console.log("\n=== Demostración automática (Callbacks + JSON) ===");
  console.log("1. Consultando inventario inicial...");

  demo.mostrarLibros((errConsulta, jsonInicial) => {
    if (errConsulta) {
      console.error("Error:", errConsulta.message);
      if (alFinalizar) alFinalizar();
      return;
    }

    console.log(jsonInicial);
    console.log('\n2. Agregando libro "Rayuela"...');

    demo.agregarLibro("Rayuela", "Julio Cortázar", "Novela", "disponible", (errAgregar, nuevoLibro) => {
      if (errAgregar) {
        console.error("Error:", errAgregar.message);
        if (alFinalizar) alFinalizar();
        return;
      }

      console.log(`Libro agregado: "${nuevoLibro.titulo}" (${demo.formatearEstado(nuevoLibro.disponible)})`);
      console.log('\n3. Actualizando disponibilidad de "1984" a "prestado"...');

      demo.actualizarDisponibilidad("1984", "prestado", (errActualizar, libroActualizado) => {
        if (errActualizar) {
          console.error("Error:", errActualizar.message);
          if (alFinalizar) alFinalizar();
          return;
        }

        console.log(
          `Disponibilidad actualizada: "${libroActualizado.titulo}" ahora está ${demo.formatearEstado(libroActualizado.disponible)}.`
        );
        console.log("\n4. Consultando inventario final en JSON...");

        demo.mostrarLibros((errFinal, jsonFinal) => {
          if (errFinal) {
            console.error("Error:", errFinal.message);
          } else {
            console.log(jsonFinal);
          }
          if (alFinalizar) alFinalizar();
        });
      });
    });
  });
}

/**
 * Inicia el menú interactivo de consola.
 */
function iniciarConsola() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  let cerrada = false;

  rl.on("close", () => {
    cerrada = true;
  });

  function preguntar(texto, callback) {
    if (cerrada) return;
    rl.question(texto, (respuesta) => callback(respuesta));
  }

  function mostrarMenu() {
    if (cerrada) return;
    console.log("\n=== Gestión de Biblioteca (Callbacks & JSON) ===");
    console.log("1. Consultar libros (formato JSON)");
    console.log("2. Agregar un libro");
    console.log("3. Actualizar disponibilidad ('disponible' / 'prestado')");
    console.log("4. Ejecutar demostración automática");
    console.log("5. Salir");

    preguntar("Selecciona una opción (1-5): ", manejarOpcion);
  }

  function manejarOpcion(opcion) {
    switch (opcion.trim()) {
      case "1":
        console.log("\nLeyendo inventario JSON...");
        mostrarLibros((error, jsonFormateado) => {
          if (error) {
            console.error("Error:", error.message);
          } else {
            console.log("\nInventario actual (JSON):");
            console.log(jsonFormateado);
          }
          mostrarMenu();
        });
        break;

      case "2":
        preguntar("Título del libro: ", (titulo) => {
          preguntar("Autor del libro: ", (autor) => {
            preguntar("Género del libro: ", (genero) => {
              preguntar("Estado inicial ('disponible' o 'prestado', Enter = disponible): ", (estado) => {
                const estadoFinal = estado.trim() === "" ? "disponible" : estado;
                console.log("\nGuardando libro en JSON...");
                agregarLibro(titulo, autor, genero, estadoFinal, (error, libro) => {
                  if (error) {
                    console.error("Error:", error.message);
                  } else {
                    console.log(
                      `Libro agregado correctamente: "${libro.titulo}" (${formatearEstado(libro.disponible)}).`
                    );
                  }
                  mostrarMenu();
                });
              });
            });
          });
        });
        break;

      case "3":
        preguntar("Título del libro a actualizar: ", (titulo) => {
          preguntar("Nuevo estado ('disponible' o 'prestado'): ", (estado) => {
            console.log("\nActualizando disponibilidad en JSON...");
            actualizarDisponibilidad(titulo, estado, (error, libro) => {
              if (error) {
                console.error("Error:", error.message);
              } else {
                console.log(
                  `Estado actualizado: "${libro.titulo}" ahora está ${formatearEstado(libro.disponible)}.`
                );
              }
              mostrarMenu();
            });
          });
        });
        break;

      case "4":
        ejecutarDemo(mostrarMenu);
        break;

      case "5":
        console.log("Saliendo de la aplicación. ¡Hasta luego!");
        rl.close();
        break;

      default:
        console.log("Opción no válida. Elige un número del 1 al 5.");
        mostrarMenu();
        break;
    }
  }

  mostrarMenu();
}

if (require.main === module) {
  if (process.argv.includes("--demo")) {
    ejecutarDemo();
  } else {
    iniciarConsola();
  }
}

module.exports = {
  ejecutarDemo,
  iniciarConsola,
};
