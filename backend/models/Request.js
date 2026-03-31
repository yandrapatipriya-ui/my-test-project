const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema({
  wasteId: { type: mongoose.Schema.Types.ObjectId, ref: "Waste" },
  buyerEmail: String,
  farmerEmail: String,
  wasteType: String,
  status: { type: String, default: "Pending" } // Pending, Approved, Rejected
});

module.exports = mongoose.model("Request", requestSchema);
