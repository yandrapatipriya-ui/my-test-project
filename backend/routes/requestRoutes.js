const express = require("express");
const Request = require("../models/Request");
const router = express.Router();

// Buyer sends request
router.post("/send", async (req, res) => {
  const { wasteId, buyerEmail, farmerEmail, wasteType } = req.body;
  const newRequest = new Request({ wasteId, buyerEmail, farmerEmail, wasteType });
  await newRequest.save();
  res.json({ message: "Request sent successfully" });
});

// Get requests for a buyer
router.get("/buyer/:email", async (req, res) => {
  const requests = await Request.find({ buyerEmail: req.params.email });
  res.json(requests);
});

// Get requests for a farmer
router.get("/farmer/:email", async (req, res) => {
  const requests = await Request.find({ farmerEmail: req.params.email });
  res.json(requests);
});

// Update request status (Farmer approves/rejects)
router.put("/update/:id", async (req, res) => {
  const { status } = req.body;
  await Request.findByIdAndUpdate(req.params.id, { status });
  res.json({ message: "Request status updated" });
});

module.exports = router;
