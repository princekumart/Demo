const express = require('express');
const router = express.Router();
const Joi = require('joi');
const auth = require('../middleware/auth');
const Customer = require('../models/Customer');
const Lead = require('../models/Lead');

// create customer
router.post('/', auth, async (req,res)=>{
  const schema = Joi.object({
    name: Joi.string().required(),
    email: Joi.string().email().allow(''),
    phone: Joi.string().allow(''),
    company: Joi.string().allow('')
  });
  const {error, value} = schema.validate(req.body);
  if(error) return res.status(400).json({message:error.details[0].message});
  const customer = new Customer({...value, ownerId: req.user.id});
  await customer.save();
  res.json(customer);
});

// list customers with pagination + search
router.get('/', auth, async (req,res)=>{
  const q = req.query.q || '';
  const page = parseInt(req.query.page || '1',10);
  const limit = parseInt(req.query.limit || '10',10);
  const filter = { ownerId: req.user.id, $or: [{name: new RegExp(q,'i')}, {email: new RegExp(q,'i')}] };
  const total = await Customer.countDocuments(filter);
  const customers = await Customer.find(filter).skip((page-1)*limit).limit(limit).sort({createdAt:-1});
  res.json({data:customers, total, page, limit});
});

// get customer details + leads
router.get('/:id', auth, async (req,res)=>{
  const customer = await Customer.findById(req.params.id);
  if(!customer) return res.status(404).json({message:'Not found'});
  if(String(customer.ownerId) !== req.user.id) return res.status(403).json({message:'Forbidden'});
  const leads = await Lead.find({customerId: customer._id});
  res.json({customer, leads});
});

// update
router.put('/:id', auth, async (req,res)=>{
  const customer = await Customer.findById(req.params.id);
  if(!customer) return res.status(404).json({message:'Not found'});
  if(String(customer.ownerId) !== req.user.id) return res.status(403).json({message:'Forbidden'});
  const {name,email,phone,company} = req.body;
  customer.name = name || customer.name;
  customer.email = email || customer.email;
  customer.phone = phone || customer.phone;
  customer.company = company || customer.company;
  await customer.save();
  res.json(customer);
});

// delete
router.delete('/:id', auth, async (req,res)=>{
  const customer = await Customer.findById(req.params.id);
  if(!customer) return res.status(404).json({message:'Not found'});
  if(String(customer.ownerId) !== req.user.id) return res.status(403).json({message:'Forbidden'});
  await Lead.deleteMany({customerId: customer._id});
  await customer.deleteOne();
  res.json({message:'Deleted'});
});

/* Leads endpoints nested under customers */

// add lead
router.post('/:id/leads', auth, async (req,res)=>{
  const customer = await Customer.findById(req.params.id);
  if(!customer) return res.status(404).json({message:'Customer not found'});
  if(String(customer.ownerId) !== req.user.id) return res.status(403).json({message:'Forbidden'});
  const schema = Joi.object({
    title: Joi.string().required(),
    description: Joi.string().allow(''),
    status: Joi.string().valid('New','Contacted','Converted','Lost').default('New'),
    value: Joi.number().default(0)
  });
  const {error, value} = schema.validate(req.body);
  if(error) return res.status(400).json({message:error.details[0].message});
  const lead = new Lead({...value, customerId: customer._id});
  await lead.save();
  res.json(lead);
});

// update lead
router.put('/:id/leads/:leadId', auth, async (req,res)=>{
  const lead = await Lead.findById(req.params.leadId);
  if(!lead) return res.status(404).json({message:'Lead not found'});
  const customer = await Customer.findById(req.params.id);
  if(String(customer.ownerId) !== req.user.id) return res.status(403).json({message:'Forbidden'});
  Object.assign(lead, req.body);
  await lead.save();
  res.json(lead);
});

// delete lead
router.delete('/:id/leads/:leadId', auth, async (req,res)=>{
  const lead = await Lead.findById(req.params.leadId);
  if(!lead) return res.status(404).json({message:'Lead not found'});
  const customer = await Customer.findById(req.params.id);
  if(String(customer.ownerId) !== req.user.id) return res.status(403).json({message:'Forbidden'});
  await lead.deleteOne();
  res.json({message:'Lead deleted'});
});

module.exports = router;
