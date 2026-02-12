const express = require("express");
const authController = require("../controllers/auth.controller");
const router = express.Router();

/** POST /api/auth/register */
router.post("/register", authController.register);
router.post("/login", authController.login);

router.post("/logout", authController.userLogout);

module.exports = router;
