const express = require('express');
const jwt = require('jsonwebtoken');
const Prof = require('../models/Prof');
const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existingProf = await Prof.findOne({ email });
    if (existingProf) return res.status(400).json({ message: 'Email already registered' });

    const prof = new Prof({ name, email, password });
    await prof.save();

    const token = jwt.sign({ id: prof._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, prof: { id: prof._id, name: prof.name, email: prof.email } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const prof = await Prof.findOne({ email });
    if (!prof) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await prof.comparePassword(password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: prof._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, prof: { id: prof._id, name: prof.name, email: prof.email } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;