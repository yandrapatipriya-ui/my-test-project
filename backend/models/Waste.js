const mongoose = require("mongoose");

const wasteSchema = new mongoose.Schema({
  type: String,
  quantity: String,
  location: String,
  image: String,
  farmerName: String,
  postDate: String,
  expiryDate: String,
  status: String,
  farmerEmail: String
});

module.exports = mongoose.model("Waste", wasteSchema);
