const express = require("express");

const {
  assignDelivery,
  getDeliveries,
  getDeliveryById,
  updateDeliveryStatus
} = require("../controllers/deliveryController");

const auth = require("../middleware/auth");

const router = express.Router();

router.use(auth);

router.post("/assign", assignDelivery);
router.get("/", getDeliveries);
router.get("/:id", getDeliveryById);
router.patch("/:id/status", updateDeliveryStatus);

module.exports = router;
