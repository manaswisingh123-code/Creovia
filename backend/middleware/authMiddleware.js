const jwt = require("jsonwebtoken");
module.exports = function(req,res,next) {
  const token = (req.headers.authorization || "").replace(/^Bearer\s+/,"");
  if (!token) return res.status(401).json({message:"Please sign in."});
  try { req.user = jwt.verify(token, process.env.JWT_SECRET); next(); }
  catch { res.status(401).json({message:"Session expired. Please sign in again."}); }
};