const request = require("supertest");
const app = require("../app");
const db = require("../src/db");

let tokenAdmin, tokenUsuario;

beforeAll(async () => {
  await db.listo;
  await request(app).post("/api/auth/registro").send({
    nombre: "Admin",
    correo: "admin@test.com",
    password: "admin12345",
  });
  await new Promise((ok) =>
    db.run(
      "UPDATE usuarios SET rol = 'admin' WHERE correo = 'admin@test.com'",
      ok
    )
  );
  await request(app).post("/api/auth/registro").send({
    nombre: "Ana",
    correo: "ana@test.com",
    password: "ana123456",
  });

  tokenAdmin = (
    await request(app)
      .post("/api/auth/login")
      .send({ correo: "admin@test.com", password: "admin12345" })
  ).body.token;
  tokenUsuario = (
    await request(app)
      .post("/api/auth/login")
      .send({ correo: "ana@test.com", password: "ana123456" })
  ).body.token;
});

afterAll((done) => {
  db.close(done);
});

describe("GET /api/productos", () => {
  test("responde 200 y un arreglo", async () => {
    const res = await request(app).get("/api/productos");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test("id inexistente responde 404", async () => {
    const res = await request(app).get("/api/productos/9999");
    expect(res.status).toBe(404);
  });
});

describe("POST /api/productos", () => {
  test("sin token responde 401", async () => {
    const res = await request(app)
      .post("/api/productos")
      .send({ nombre: "Gorra", precio: 1 });
    expect(res.status).toBe(401);
  });

  test("con rol usuario responde 403", async () => {
    const res = await request(app)
      .post("/api/productos")
      .set("Authorization", `Bearer ${tokenUsuario}`)
      .send({ nombre: "Gorra", precio: 1 });
    expect(res.status).toBe(403);
  });

  test("admin crea producto válido (201)", async () => {
    const res = await request(app)
      .post("/api/productos")
      .set("Authorization", `Bearer ${tokenAdmin}`)
      .send({ nombre: "Sombrero", descripcion: "Paja toquilla", precio: 45 });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("id");
  });

  test("datos incompletos responden 400", async () => {
    const res = await request(app)
      .post("/api/productos")
      .set("Authorization", `Bearer ${tokenAdmin}`)
      .send({ precio: 10 });
    expect(res.status).toBe(400);
  });

  test("precio negativo responde 400", async () => {
    const res = await request(app)
      .post("/api/productos")
      .set("Authorization", `Bearer ${tokenAdmin}`)
      .send({ nombre: "Sombrero", precio: -5 });
    expect(res.status).toBe(400);
  });
});

describe("DELETE /api/productos/:id", () => {
  test("id inexistente responde 404", async () => {
    const res = await request(app)
      .delete("/api/productos/9999")
      .set("Authorization", `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
  });
});

describe("POST /api/auth/registro", () => {
  test("correo repetido responde 409", async () => {
    const res = await request(app).post("/api/auth/registro").send({
      nombre: "Otra Ana",
      correo: "ana@test.com",
      password: "ana123456",
    });
    expect(res.status).toBe(409);
  });
});
