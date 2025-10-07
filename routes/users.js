var express = require("express");
var router = express.Router();
var UserSchema = require("../models/user.model");
var bcrypt = require("bcrypt");
var jwt = require("jsonwebtoken");

router.post("/register", async function (req, res, next) {
  let { username, password } = req.body;

  try {
    let user = new UserSchema({
      username: username,
      password: await bcrypt.hash(password, 10),
      isApproved: false,
    });
    const SameUser = await UserSchema.findOne({ username });
    if (SameUser) {
      return res.status(400).json({
        status: 400,
        message: "Username already exists",
        data: null,
      });
    }

    const a = await user.save();

    res.status(201).json({
      status: 201,
      message: "Register successful, waiting for approval",
      data: a,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({ 
      status: 500,
      message: "Server error",
      data: null });
  }
});

router.post("/login", async function (req, res, next) {
  let { username, password } = req.body;

  try {
    const user = await UserSchema.findOne({ username });
    if (!user) {
      return res.status(401).json({ 
        status: 401,
        message: "Invalid username" ,
        data: null
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ 
        status: 401,
        message: "Invalid password" ,
        data: null

      });
    }

    if (!user.approved) {
      return res.status(401).json({ 
        status: 401,
        message: "User not approved",
        data: null});
    }

    const token = jwt.sign(
      { id: user._id, username: user.username },
      process.env.SECRET_KEY,
      { expiresIn: "1h" }
    );

    res.status(200).json({
      status: 200,
      message: "Login successful",
      token: token,
      data: user
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      status: 500,
      message: "Server error",
      data: null
    });
  }
});

router.put("/approve/:id", async function (req, res, next) {
  const { id } = req.params;
  try {
    const user = await UserSchema.findByIdAndUpdate(
      id,
      { approved: true },
      { new: true }
    );

    if (!user) {
      return res.status(400).json({
        status: 400,
        message: "User not found",
        data: null,
      });
    }

    res.status(200).json({
      status: 200,
      message: `User ${user.username} approved successfully.`,
      data: {
        id: user._id,
        username: user.username,
        isApproved: user.approved,
      },
    });
  } catch (error) {
    res.status(500).json({ 
      status: 500,
      message: "Server error",
      data: null});
  }
});

module.exports = router;
