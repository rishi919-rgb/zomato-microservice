const express = require("express");

const {
  register,
  login,
  me
} = require("../controllers/authController");
const {
  getRiders,
  getRiderById,
  updateStatus
} = require("../controllers/riderController");

const auth = require("../middleware/auth");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", auth, me);
router.get("/", getRiders);
router.patch("/status", auth, updateStatus);
router.get("/:id", getRiderById);

module.exports = router;
