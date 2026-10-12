require("dotenv").config();
const mongoose = require("mongoose");
const Cliente = require("./models/Cliente");
const Producto = require("./models/Producto");
const Pedido = require("./models/Pedido");

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("Conectado a MongoDB para inyectar la semilla..."))
  .catch(err => console.error(err));

async function poblarSemilla() {
  try {
    // 1. Limpiamos la base de datos para no duplicar datos si lo corres varias veces
    await Cliente.deleteMany();
    await Producto.deleteMany();
    await Pedido.deleteMany();

    // 2. Insertamos 5 Clientes (Varios de "Arequipa" para probar la actualización masiva)
    const clientes = await Cliente.insertMany([
      { nombre: "Carlos Mendoza", correo: "carlos@empresa.com", ciudad: "Arequipa", edad: 28 },
      { nombre: "Lucía Fernández", correo: "lucia@empresa.com", ciudad: "Lima", edad: 34 },
      { nombre: "Jorge Salas", correo: "jorge@empresa.com", ciudad: "Arequipa", edad: 41 },
      { nombre: "María Vargas", correo: "maria@empresa.com", ciudad: "Cusco", edad: 25 },
      { nombre: "Raúl Paredes", correo: "raul@empresa.com", ciudad: "Arequipa", edad: 30 }
    ]);

    // 3. Insertamos 5 Productos (Dos con stock menor a 5 para probar el "Stock Crítico")
    const productos = await Producto.insertMany([
      { nombre: "Laptop Dell XPS", precio: 4500, stock: 12 },
      { nombre: "Monitor LG 27", precio: 800, stock: 3 }, // Crítico
      { nombre: "Teclado Mecánico", precio: 250, stock: 15 },
      { nombre: "Mouse Inalámbrico", precio: 85, stock: 4 }, // Crítico
      { nombre: "Disco Duro 1TB", precio: 200, stock: 20 }
    ]);

    // 4. Insertamos 3 Pedidos (Uno de los clientes tiene 2 pedidos para ser "Cliente Frecuente")
    await Pedido.insertMany([
      {
        idCliente: clientes[0]._id, // Carlos Mendoza hace su primer pedido
        productos: [
          { nombre: "Monitor LG 27", cantidad: 2 },
          { nombre: "Teclado Mecánico", cantidad: 1 }
        ]
      },
      {
        idCliente: clientes[0]._id, // Carlos Mendoza hace su segundo pedido (Cliente Frecuente)
        productos: [
          { nombre: "Mouse Inalámbrico", cantidad: 1 }
        ]
      },
      {
        idCliente: clientes[2]._id, // Jorge Salas hace un pedido
        productos: [
          { nombre: "Laptop Dell XPS", cantidad: 1 },
          { nombre: "Disco Duro 1TB", cantidad: 2 }
        ]
      }
    ]);

    console.log("¡Datos de semilla inyectados con éxito!");
  } catch (error) {
    console.error("Error al inyectar la semilla:", error);
  } finally {
    // Cerramos la conexión para que la terminal no se quede colgada
    mongoose.connection.close();
  }
}

poblarSemilla();