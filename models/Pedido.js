const mongoose = require("mongoose");

const PedidoSchema = new mongoose.Schema({
  fecha: { type: Date, default: Date.now },
  idCliente: { type: mongoose.Schema.Types.ObjectId, ref: "Cliente" },
  productos: [{ nombre: String, cantidad: Number }]
});

module.exports = mongoose.model("Pedido", PedidoSchema);