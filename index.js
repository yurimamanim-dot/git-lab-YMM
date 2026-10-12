const { connectDB, client } = require("./database");
async function main() {
  const db = await connectDB();
  if (db) {
    console.log("Base de datos lista para usar.");
  }
  // Es buena práctica cerrar la conexión para que la terminal no se quede colgada
  await client.close(); 
}
main();