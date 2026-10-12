require("dotenv").config();
const mongoose = require("mongoose");
const Cliente = require("./models/Cliente");
const Producto = require("./models/Producto");

mongoose.connect(process.env.MONGO_URI);

async function ejecutarConsultas() {
  console.log("--- 1. STOCK CRÍTICO ---");
  const criticos = await Producto.find({ stock: { $lt: 5 } }, 'nombre stock');
  console.log(criticos);

  console.log("\n--- 2. ACTUALIZACIÓN MASIVA (AREQUIPA -> LIMA) ---");
  const resultadoActualizacion = await Cliente.updateMany(
    { ciudad: "Arequipa" }, 
    { $set: { ciudad: "Lima" } }
  );
  console.log(`Clientes actualizados: ${resultadoActualizacion.modifiedCount}`);

  console.log("\n--- 3. CONTROL DE STOCK (SIMULANDO VENTA) ---");
  const nombreProducto = "Laptop Asus";
  const cantidadComprada = 2;
  
  const producto = await Producto.findOne({ nombre: nombreProducto });
  
  if (producto && producto.stock >= cantidadComprada) {
    producto.stock -= cantidadComprada;
    await producto.save();
    console.log(`✅ Venta exitosa. Nuevo stock de ${nombreProducto}: ${producto.stock}`);
  } else {
    console.log(`❌ Error: Stock insuficiente para ${nombreProducto}.`);
  }

  mongoose.connection.close();
}

ejecutarConsultas();