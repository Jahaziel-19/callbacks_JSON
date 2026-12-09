const test = require("node:test");
const assert = require("node:assert/strict");
const { crearBiblioteca } = require("./biblioteca");

function crearInstanciaRapida() {
  return crearBiblioteca(undefined, 10);
}

test("leerDatos devuelve la colección inicial de libros en formato JSON parseado", (_, done) => {
  const biblioteca = crearInstanciaRapida();

  biblioteca.leerDatos((error, datos) => {
    assert.equal(error, null);
    assert.ok(Array.isArray(datos.libros));
    assert.equal(datos.libros.length, 3);
    assert.deepEqual(Object.keys(datos.libros[0]), ["titulo", "autor", "genero", "disponible"]);
    done();
  });
});

test("mostrarLibros devuelve el inventario serializado en JSON", (_, done) => {
  const biblioteca = crearInstanciaRapida();

  biblioteca.mostrarLibros((error, jsonFormateado, datos) => {
    assert.equal(error, null);
    const parseado = JSON.parse(jsonFormateado);
    assert.deepEqual(parseado, datos);
    assert.equal(parseado.libros[0].titulo, "Cien años de soledad");
    done();
  });
});

test("agregarLibro agrega un nuevo libro y lo persiste en el JSON simulado", (_, done) => {
  const biblioteca = crearInstanciaRapida();

  biblioteca.agregarLibro("Fahrenheit 451", "Ray Bradbury", "Ciencia ficción", "disponible", (error, libro) => {
    assert.equal(error, null);
    assert.deepEqual(libro, {
      titulo: "Fahrenheit 451",
      autor: "Ray Bradbury",
      genero: "Ciencia ficción",
      disponible: true,
    });

    biblioteca.leerDatos((errLectura, datos) => {
      assert.equal(errLectura, null);
      assert.equal(datos.libros.length, 4);
      const encontrado = datos.libros.find((item) => item.titulo === "Fahrenheit 451");
      assert.ok(encontrado);
      assert.equal(encontrado.disponible, true);
      done();
    });
  });
});

test("agregarLibro rechaza campos vacíos o libros duplicados", (_, done) => {
  const biblioteca = crearInstanciaRapida();

  biblioteca.agregarLibro("", "Autor", "Género", true, (errVacio) => {
    assert.ok(errVacio instanceof Error);

    biblioteca.agregarLibro("1984", "George Orwell", "Distopía", true, (errDuplicado) => {
      assert.ok(errDuplicado instanceof Error);
      assert.match(errDuplicado.message, /ya existe/i);
      done();
    });
  });
});

test("actualizarDisponibilidad cambia el estado a 'prestado' y 'disponible'", (_, done) => {
  const biblioteca = crearInstanciaRapida();

  biblioteca.actualizarDisponibilidad("1984", "prestado", (err1, libro1) => {
    assert.equal(err1, null);
    assert.equal(libro1.disponible, false);

    biblioteca.actualizarDisponibilidad("el principito", "disponible", (err2, libro2) => {
      assert.equal(err2, null);
      assert.equal(libro2.titulo, "El Principito");
      assert.equal(libro2.disponible, true);
      done();
    });
  });
});

test("actualizarDisponibilidad valida libro inexistente y estado inválido", (_, done) => {
  const biblioteca = crearInstanciaRapida();

  biblioteca.actualizarDisponibilidad("Libro Inexistente", "prestado", (errNoExiste) => {
    assert.ok(errNoExiste instanceof Error);
    assert.match(errNoExiste.message, /no se encontró/i);

    biblioteca.actualizarDisponibilidad("1984", "perdido", (errEstado) => {
      assert.ok(errEstado instanceof Error);
      assert.match(errEstado.message, /estado inválido/i);
      done();
    });
  });
});
