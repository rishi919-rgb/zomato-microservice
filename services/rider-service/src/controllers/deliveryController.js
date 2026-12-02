const Delivery = require("../models/Delivery");
const Rider = require("../models/Rider");
const publishEvent = require("../rabbitmq/publisher");

const assignDelivery = async (req, res) => {
  try {
    const { deliveryId, orderId, riderId } = req.body;

    if (!deliveryId && !orderId) {
      return res.status(400).json({
        message: "deliveryId or orderId is required"
      });
    }

    const delivery = deliveryId
      ? await Delivery.findById(deliveryId)
      : await Delivery.findOne({ orderId });

    if (!delivery) {
      return res.status(404).json({
        message: "Delivery not found"
      });
    }

    if (delivery.status !== "PENDING") {
      return res.status(400).json({
        message: "Only PENDING deliveries can be assigned"
      });
    }

    const targetRiderId = riderId || req.rider.id;
    const rider = await Rider.findById(targetRiderId);

    if (!rider) {
      return res.status(404).json({
        message: "Rider not found"
      });
    }

    if (rider.status !== "AVAILABLE") {
      return res.status(400).json({
        message: "Rider must be AVAILABLE"
      });
    }

    delivery.riderId = rider._id;
    delivery.status = "ASSIGNED";
    delivery.assignedAt = new Date();
    await delivery.save();

    rider.status = "BUSY";
    await rider.save();

    publishEvent({
      type: "delivery.assigned",
      deliveryId: delivery._id,
      orderId: delivery.orderId,
      riderId: rider._id
    });

    res.json({
      message: "Delivery assigned",
      delivery
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error"
    });
  }
};

const getDeliveries = async (req, res) => {
  try {
    const filter = {};

    if (req.query.status) filter.status = req.query.status;
    if (req.query.riderId) filter.riderId = req.query.riderId;
    if (req.query.orderId) filter.orderId = Number(req.query.orderId);

    const deliveries = await Delivery.find(filter)
      .populate("riderId", "-password")
      .sort({ createdAt: -1 });

    res.json({ deliveries });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error"
    });
  }
};

const getDeliveryById = async (req, res) => {
  try {
    const delivery = await Delivery.findById(req.params.id)
      .populate("riderId", "-password");

    if (!delivery) {
      return res.status(404).json({
        message: "Delivery not found"
      });
    }

    res.json({ delivery });
  } catch (error) {
    return res.status(400).json({
      message: "Invalid delivery ID"
    });
  }
};

const updateDeliveryStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["PICKED_UP", "DELIVERED", "CANCELLED"];

    if (!status || !allowed.includes(status)) {
      return res.status(400).json({
        message: "status must be PICKED_UP, DELIVERED, or CANCELLED"
      });
    }

    const delivery = await Delivery.findById(req.params.id);

    if (!delivery) {
      return res.status(404).json({
        message: "Delivery not found"
      });
    }

    if (
      !delivery.riderId ||
      delivery.riderId.toString() !== req.rider.id
    ) {
      return res.status(403).json({
        message: "Only assigned rider can update delivery"
      });
    }

    if (status === "PICKED_UP") {
      if (delivery.status !== "ASSIGNED") {
        return res.status(400).json({
          message: "Only ASSIGNED deliveries can be picked up"
        });
      }
      delivery.status = "PICKED_UP";
      delivery.pickedUpAt = new Date();
    }

    if (status === "DELIVERED") {
      if (delivery.status !== "PICKED_UP") {
        return res.status(400).json({
          message: "Only PICKED_UP deliveries can be delivered"
        });
      }
      delivery.status = "DELIVERED";
      delivery.deliveredAt = new Date();
      await Rider.findByIdAndUpdate(delivery.riderId, { status: "AVAILABLE" });
    }

    if (status === "CANCELLED") {
      if (!["PENDING", "ASSIGNED"].includes(delivery.status)) {
        return res.status(400).json({
          message: "Only PENDING or ASSIGNED deliveries can be cancelled"
        });
      }
      delivery.status = "CANCELLED";
      delivery.cancelledAt = new Date();
      await Rider.findByIdAndUpdate(delivery.riderId, { status: "AVAILABLE" });
    }

    await delivery.save();

    publishEvent({
      type: `delivery.${status.toLowerCase()}`,
      deliveryId: delivery._id,
      orderId: delivery.orderId,
      riderId: delivery.riderId
    });

    res.json({
      message: "Delivery status updated",
      delivery
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error"
    });
  }
};

module.exports = {
  assignDelivery,
  getDeliveries,
  getDeliveryById,
  updateDeliveryStatus
};
