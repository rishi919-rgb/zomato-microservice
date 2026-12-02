const mongoose = require("mongoose");

const riderSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    vehicleType: {
      type: String,
      enum: ["bike", "scooter", "cycle"],
      required: true
    },
    status: {
      type: String,
      enum: ["OFFLINE", "AVAILABLE", "BUSY"],
      default: "OFFLINE"
    },
    currentLocation: {
      lat: {
        type: Number
      },
      lng: {
        type: Number
      }
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Rider", riderSchema);
