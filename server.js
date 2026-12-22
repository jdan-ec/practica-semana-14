const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use("/api/auth", require("./src/rutas/auth"));
app.use("/api/productos", require("./src/rutas/productos"));

app.listen(PORT, () => {
  console.log(`Servidor en http://localhost:${PORT}`);
});
