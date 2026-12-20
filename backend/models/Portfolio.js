const mongoose = require("mongoose");
const schema = new mongoose.Schema({
    userId:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},
    fullName:{type:String,required:true},
    title:{type:String,required:true},
    email:{type:String,required:true},
    phone:String,
    location:String,
    about:String,
    skills:String,
    education:String,
    experience:String,
    projects:String,
    github:String,
    linkedin:String,
    template:
    {type:String,enum:["developer","professional","creative"],default:"professional"}
},
    {timestamps:true});
module.exports = mongoose.model("Portfolio", schema);