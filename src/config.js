const secreto = process.env.JWT_SECRET;

if (!secreto && process.env.NODE_ENV === "production") {
  throw new Error(
    "Falta la variable de entorno JWT_SECRET en producción."
  );
}

module.exports = {
  SECRETO: secreto || "secreto-solo-para-desarrollo",
};
