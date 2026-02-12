const User = require("../models/user.model");
const jwt = require("jsonwebtoken");
const emailService = require("../services/email.service");
const tokenBlackListModel = require("../models/blackList.model");
/**
 * - User register controller
 * - POST /api/auth/register
 */
const register = async (req, res) => {
  const { name, email, password } = req.body;

  const isExists = await User.findOne({ email });

  if (isExists) {
    return res.status(422).json({
      success: "failed",
      message: "User already exists with this email",
    });
  }

  const user = await User.create({
    name,
    email,
    password,
  });

  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: "3d",
  });

  res.cookie("token", token);

  res.status(201).json({
    user: {
      _id: user._id,
      email: user.email,
      name: user.name,
    },
    token,
  });

  await emailService.sendRegistrationEmail(user.email, user.name);
};

/**
 * - User login controller
 * - POST /api/auth/login
 */
const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  const isMatch = await user.comparePassword(password);

  if (!isMatch) {
    return res.status(401).json({
      message: "Invalid credentials",
    });
  }

  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: "3d",
  });

  res.cookie("token", token);

  res.status(200).json({
    user: {
      _id: user._id,
      email: user.email,
      name: user.name,
    },
    token,
  });
};

const userLogout = async (req, res) => {
  const token = req.cookies.token || req.headers.authorization.split(" ")[1];
  if (!token) {
    return res.status(200).json({ message: "User logout successfully" });
  }

  await tokenBlackListModel.create({ token: token });
  res.clearCookie("token");

  res.status(200).json({ message: "User logout successfully" });
};

module.exports = {
  register,
  login,
  userLogout,
};
