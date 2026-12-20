const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const auth = require("../middleware/authMiddleware");

router.post("/signup", async (req,res) => {
  try {
    const {name,email,password} = req.body;
    if (!name || !email || !password || password.length < 6) return res.status(400).json({message:"Enter name, email and a password of at least 6 characters."});
    if (await User.findOne({email})) return res.status(409).json({message:"Email already registered."});
    const user = await User.create({name,email,password:await bcrypt.hash(password,10)});
    res.status(201).json({message:"Account created.",user:{id:user._id,name:user.name,email:user.email}});
  } catch { res.status(500).json({message:"Could not create account."}); }
});
router.post("/login", async (req,res) => {
  try {
    const {email,password} = req.body;
    const user = await User.findOne({email});
    if (!user || !(await bcrypt.compare(password || "",user.password))) return res.status(401).json({message:"Invalid email or password."});
    const token = jwt.sign({id:user._id,name:user.name,email:user.email},process.env.JWT_SECRET,{expiresIn:"7d"});
    res.json({token,user:{id:user._id,name:user.name,email:user.email}});
  } catch { res.status(500).json({message:"Login failed."}); }
});
router.get("/me",auth,async (req,res) => {
  const user = await User.findById(req.user.id).select("-password");
  if (!user) return res.status(404).json({message:"Account not found."});
  res.json({user:{id:user._id,name:user.name,email:user.email}});
});
module.exports = router;