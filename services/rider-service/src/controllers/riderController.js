const Rider = require("../models/Rider");

const getRiders = async (req, res) => {
  try {
    const filter = {};

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const riders = await Rider.find(filter)
      .select("-password")
      .sort({ createdAt: -1 });

    res.json({ riders });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error"
    });
  }
};

const getRiderById = async (req, res) => {
  try {
    const rider = await Rider.findById(req.params.id).select("-password");

    if (!rider) {
      return res.status(404).json({
        message: "Rider not found"
      });
    }

    res.json({ rider });
  } catch (error) {
    return res.status(400).json({
      message: "Invalid rider ID"
    });
  }
};

const updateStatus = async (req, res) => {
  try {
    const { status, currentLocation } = req.body;
    const allowed = ["OFFLINE", "AVAILABLE", "BUSY"];

    if (!status || !allowed.includes(status)) {
      return res.status(400).json({
        message: "status must be OFFLINE, AVAILABLE, or BUSY"
      });
    }

    const update = { status };

    if (currentLocation) {
      update.currentLocation = currentLocation;
    }

    const rider = await Rider.findByIdAndUpdate(
      req.rider.id,
      update,
      { new: true }
    ).select("-password");

    if (!rider) {
      return res.status(404).json({
        message: "Rider not found"
      });
    }

    res.json({
      message: "Rider status updated",
      rider
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error"
    });
  }
};

module.exports = {
  getRiders,
  getRiderById,
  updateStatus
};
