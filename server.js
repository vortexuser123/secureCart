require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rate = require('express-rate-limit');
const jwt = require('jsonwebtoken');
const Joi = require('joi');

const app = express();
app.use(express.json(), helmet(), cors(), rate({ windowMs: 60_000, max: 100 }));

// Auth middleware
function auth(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  try { req.user = jwt.verify(token, process.env.JWT_SECRET); next(); }
  catch { return res.status(401).json({ error: 'unauthorized' }); }
}

// Routes
app.post('/api/login', (req, res) => {
  // …verify user…
  const token = jwt.sign({ uid: '123' }, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.json({ token });
});

const productSchema = Joi.object({ name: Joi.string().required(), price: Joi.number().min(0).required(), stock: Joi.number().min(0).required() });

app.post('/api/products', auth, (req, res) => {
  const { error, value } = productSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });
  // save product…
  res.json({ ok: true, product: value });
});

app.get('/api/products', (req, res) => res.json([{ id: 1, name: 'Demo', price: 499, stock: 12 }]));

app.listen(3004, () => console.log('SecureCart API :3004'));
