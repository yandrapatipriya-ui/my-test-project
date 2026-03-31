const express = require("express");
const multer = require("multer");
const Waste = require("../models/Waste");

const router = express.Router();

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "_" + file.originalname);
  }
});

const upload = multer({ storage });

// Farmer adds waste
router.post("/add", upload.single("image"), async (req, res) => {
  const waste = new Waste({
    type: req.body.type,
    quantity: req.body.quantity,
    location: req.body.location,
    image: req.file ? req.file.filename : req.body.image,
    farmerName: req.body.farmerName,
    farmerEmail: req.body.farmerEmail,
    postDate: req.body.postDate,
    expiryDate: req.body.expiryDate,
    status: req.body.status || "Available"
  });

  await waste.save();
  res.json({ message: "Waste added successfully" });
});

// Buyer gets wastes
router.get("/all", async (req, res) => {
  const wastes = await Waste.find();
  res.json(wastes);
});

// Admin: Delete waste
router.delete("/delete/:id", async (req, res) => {
  await Waste.findByIdAndDelete(req.params.id);
  res.json({ message: "Waste listing removed" });
});

// Farmer: Get their own waste
router.get("/farmer/:email", async (req, res) => {
  const wastes = await Waste.find({ farmerEmail: req.params.email });
  res.json(wastes);
});

module.exports = router;
