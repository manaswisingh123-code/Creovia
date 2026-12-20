const router = require("express").Router();
const Portfolio = require("../models/Portfolio");
const auth = require("../middleware/authMiddleware");

router.post("/",auth,async (req,res) => {
  try {
    const {fullName,title,email} = req.body;
    if (!fullName || !title || !email) return res.status(400).json({message:"Name, professional title and email are required."});
    const portfolio = await Portfolio.create({...req.body,userId:req.user.id});
    res.status(201).json({message:"Portfolio saved.",portfolio});
  } catch (err) { res.status(500).json({message:"Unable to save portfolio."}); }
});
router.get("/",auth,async (req,res) => {
  try { res.json({portfolios:await Portfolio.find({userId:req.user.id}).sort({createdAt:-1})}); }
  catch { res.status(500).json({message:"Unable to load portfolios."}); }
});
module.exports = router;