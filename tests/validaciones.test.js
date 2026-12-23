const { validarProducto } = require("../src/validaciones");

describe("validarProducto", () => {
  test("acepta un producto correcto", () => {
    // Arrange (preparar)
    const producto = { nombre: "Sombrero", precio: 45 };
    // Act (ejecutar)
    const errores = validarProducto(producto);
    // Assert (verificar)
    expect(errores).toEqual([]);
  });

  test("rechaza precio negativo", () => {
    // Arrange
    const producto = { nombre: "Sombrero", precio: -5 };
    // Act
    const errores = validarProducto(producto);
    // Assert
    expect(errores).toHaveLength(1);
  });

  test("rechaza nombre con menos de 3 caracteres", () => {
    // Arrange
    const producto = { nombre: "Ab", precio: 10 };
    // Act
    const errores = validarProducto(producto);
    // Assert
    expect(errores).toHaveLength(1);
  });
});
