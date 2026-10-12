require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const Cliente = require("./models/Cliente");
const Producto = require("./models/Producto");
const Pedido = require("./models/Pedido");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
app.use(express.static("public"));
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("Conectado a BD para la web"))
  .catch(err => console.error("Error al conectar a MongoDB:", err.message));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" });
});

// ================= CRUD DE PRODUCTOS =================
app.get("/api/productos", async (req, res) => res.json(await Producto.find()));

app.post("/api/productos", async (req, res) => {
  const nuevo = new Producto(req.body);
  await nuevo.save();
  res.json({ message: "Producto creado", producto: nuevo });
});

app.put("/api/productos/:id", async (req, res) => {
  const actualizado = await Producto.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ message: "Producto actualizado", producto: actualizado });
});

app.delete("/api/productos/:id", async (req, res) => {
  await Producto.findByIdAndDelete(req.params.id);
  res.json({ message: "Producto eliminado" });
});


// ================= CRUD DE CLIENTES =================
app.get("/api/clientes", async (req, res) => res.json(await Cliente.find()));

app.post("/api/clientes", async (req, res) => {
  const nuevo = new Cliente(req.body);
  await nuevo.save();
  res.json({ message: "Cliente creado", cliente: nuevo });
});

app.put("/api/clientes/:id", async (req, res) => {
  const actualizado = await Cliente.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ message: "Cliente actualizado", cliente: actualizado });
});

app.delete("/api/clientes/:id", async (req, res) => {
  await Cliente.findByIdAndDelete(req.params.id);
  res.json({ message: "Cliente eliminado" });
});


// ================= CONSULTAS Y REGLAS DE NEGOCIO (TAREA) =================
app.get("/api/consultas/stock-critico", async (req, res) => {
  res.json(await Producto.find({ stock: { $lt: 5 } }, 'nombre stock'));
});

app.get("/api/consultas/clientes-frecuentes", async (req, res) => {
  const frecuentes = await Pedido.aggregate([
    { $group: { _id: "$idCliente", totalPedidos: { $sum: 1 } } },     {$match: { totalPedidos: { $gte: 2 } } },     {$lookup: { from: "clientes", localField: "_id", foreignField: "_id", as: "datosCliente" } },
    { $unwind: "$datosCliente" }
  ]);
  res.json(frecuentes);
});

app.get("/api/consultas/pedidos-ciudad/:ciudad", async (req, res) => {
  const clientes = await Cliente.find({ ciudad: new RegExp(req.params.ciudad, 'i') });
  const idsClientes = clientes.map(c => c._id);
  const pedidos = await Pedido.find({ idCliente: { $in: idsClientes } }).populate('idCliente', 'nombre ciudad');
  res.json(pedidos);
});

app.get("/api/consultas/ticket-promedio/:idCliente", async (req, res) => {
  const pedidos = await Pedido.find({ idCliente: req.params.idCliente });
  if (pedidos.length === 0) return res.json({ promedio: 0, totalPedidos: 0 });

  let totalGastado = 0;
  for (let ped of pedidos) {
    for (let item of ped.productos) {
      const prod = await Producto.findOne({ nombre: item.nombre });
      if (prod) totalGastado += (prod.precio * item.cantidad);
    }
  }
  res.json({ promedio: (totalGastado / pedidos.length).toFixed(2), totalPedidos: pedidos.length });
});

app.post("/api/pedidos", async (req, res) => {
  const { idCliente, nombreProducto, cantidad } = req.body;
  const producto = await Producto.findOne({ nombre: nombreProducto });
  if (!producto) return res.status(404).json({ error: "Producto no encontrado" });
  if (producto.stock < cantidad) return res.status(400).json({ error: `Stock insuficiente.` });

  producto.stock -= cantidad;
  await producto.save();

  const nuevoPedido = new Pedido({ idCliente, productos: [{ nombre: nombreProducto, cantidad }] });
  await nuevoPedido.save();
  res.json({ message: "Venta registrada", pedido: nuevoPedido });
});

app.put("/api/clientes/migrar-ciudad", async (req, res) => {
  const resultado = await Cliente.updateMany({ ciudad: "Arequipa" }, { $set: { ciudad: "Lima" } });
  res.json({ message: `Migración masiva exitosa.`, modificados: resultado.modifiedCount });
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
