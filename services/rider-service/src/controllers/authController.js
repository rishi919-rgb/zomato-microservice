const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Rider = require("../models/Rider");

const sanitizeRider = (rider) => {
  const obj = rider.toObject();
  delete obj.password;
  return obj;
};

const register = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      vehicleType
    } = req.body;

    if (
      !name ||
      !email ||
      !password ||
      !phone ||
      !vehicleType
    ) {
      return res.status(400).json({
        message:
          "name, email, password, phone and vehicleType are required"
      });
    }

    const existingEmail = await Rider.findOne({ email });

    if (existingEmail) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    const existingPhone = await Rider.findOne({ phone });

    if (existingPhone) {
      return res.status(409).json({
        message: "Phone already registered"
      });
    }

    const hashedPassword =
      await bcrypt.hash(password, 10);

    const rider = await Rider.create({
      name,
      email,
      password: hashedPassword,
      phone,
      vehicleType
    });

    res.status(201).json({
      message: "Rider registered successfully",
      rider: sanitizeRider(rider)
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error"
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "email and password are required"
      });
    }

    const rider = await Rider.findOne({ email });

    if (!rider) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const passwordMatch =
      await bcrypt.compare(
        password,
        rider.password
      );

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      {
        id: rider._id,
        email: rider.email,
        role: "rider"
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d"
      }
    );

    res.json({
      message: "Login successful",
      token,
      rider: sanitizeRider(rider)
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error"
    });
  }
};

const me = async (req, res) => {
  try {
    const rider = await Rider.findById(req.rider.id).select("-password");

    if (!rider) {
      return res.status(404).json({
        message: "Rider not found"
      });
    }

    res.json({ rider });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error"
    });
  }
};

module.exports = {
  register,
  login,
  me
};
