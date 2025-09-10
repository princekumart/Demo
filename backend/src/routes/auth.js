const express = require('express');
const router = express.Router();
const Joi = require('joi');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const registerSchema = Joi.object({
  name: Joi.string().required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required()
});

router.post('/register', async (req, res) => {
  const {error, value} = registerSchema.validate(req.body);
  if(error) return res.status(400).json({message: error.details[0].message});
  const {name,email,password} = value;
  try {
    let user = await User.findOne({email});
    if(user) return res.status(400).json({message:'Email already used'});
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    user = new User({name, email, passwordHash});
    await user.save();
    const token = jwt.sign({id:user._id, email:user.email, role:user.role}, process.env.JWT_SECRET || 'your_jwt_secret_here', {expiresIn:'1d'});
    res.json({token});
  } catch(err){
    res.status(500).json({message:err.message});
  }
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

router.post('/login', async (req,res)=>{
  const {error, value} = loginSchema.validate(req.body);
  if(error) return res.status(400).json({message: error.details[0].message});
  const {email,password} = value;
  try {
    const user = await User.findOne({email});
    if(!user) return res.status(400).json({message:'Invalid credentials'});
    const ok = await bcrypt.compare(password, user.passwordHash);
    if(!ok) return res.status(400).json({message:'Invalid credentials'});
    const token = jwt.sign({id:user._id, email:user.email, role:user.role}, process.env.JWT_SECRET || 'your_jwt_secret_here', {expiresIn:'1d'});
    res.json({token});
  } catch(err){
    res.status(500).json({message:err.message});
  }
});

module.exports = router;
