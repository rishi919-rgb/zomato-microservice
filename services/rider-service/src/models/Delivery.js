const mongoose = require("mongoose");

const deliverySchema = new mongoose.Schema(
  {
    orderId: {
      type: Number,
      required: true,
      unique: true
    },
    restaurantId: {
      type: String,
      required: true
    },
    userId: {
      type: Number,
      required: true
    },
    riderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Rider",
      default: null
    },
    deliveryAddress: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ["PENDING", "ASSIGNED", "PICKED_UP", "DELIVERED", "CANCELLED"],
      default: "PENDING"
    },
    assignedAt: {
      type: Date
    },
    pickedUpAt: {
      type: Date
    },
    deliveredAt: {
      type: Date
    },
    cancelledAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

deliverySchema.index({ riderId: 1 });
deliverySchema.index({ status: 1 });

module.exports = mongoose.model("Delivery", deliverySchema);
