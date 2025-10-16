const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Student = require('../models/Student');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    console.log('Registration attempt with email:', email);
    
    // Check if user already exists (case-insensitive email)
    const existingUser = await User.findOne({ 
      email: { $regex: new RegExp(`^${email}$`, 'i') } 
    });
    if (existingUser) {
      console.log('User already exists:', existingUser.email);
      return res.status(400).json({ message: 'User already exists' });
    }
    
    // For student role, verify student exists by extracting roll number from email
    if (role === 'student') {
      console.log('Checking if student exists for email:', email);
      
      // Extract roll number from email (assuming format: rollno@domain)
      let rollNo = null;
      if (email.includes('@')) {
        rollNo = email.split('@')[0].toUpperCase();
      }
      
      // Check if student exists by roll number
      const student = await Student.findOne({ 
        rollNo: { $regex: new RegExp(`^${rollNo}$`, 'i') } 
      });
      
      console.log('Student lookup result:', student);
      
      if (!student) {
        console.log('Student not found in database');
        return res.status(400).json({ message: 'Student not found. Please contact admin.' });
      }
      
      // Use student name if not provided
      const studentName = name || student.name;
      
      // Create new student user
      const user = new User({ name: studentName, email, password, role });
      await user.save();
      
      // Generate JWT token
      const token = jwt.sign(
        { userId: user._id, role: user.role, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );
      
      res.status(201).json({
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
      return;
    }
    
    // Create new user for non-student roles
    const user = new User({ name, email, password, role });
    await user.save();
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    console.log('Login attempt with email:', email);
    
    // Check if user exists (case-insensitive email)
    const user = await User.findOne({ 
      email: { $regex: new RegExp(`^${email}$`, 'i') } 
    });
    
    console.log('User lookup result:', user);
    
    if (!user) {
      // If user doesn't exist but this is a student trying to login
      if (email.toLowerCase().endsWith('@rguktn.ac.in')) {
        console.log('Checking if student exists for email:', email);
        
        // Extract roll number from email (assuming format: rollno@domain)
        let rollNo = null;
        if (email.includes('@')) {
          rollNo = email.split('@')[0].toUpperCase();
        }
        
        // Check if student exists by roll number
        const student = await Student.findOne({ 
          rollNo: { $regex: new RegExp(`^${rollNo}$`, 'i') } 
        });
        
        console.log('Student lookup result:', student);
        
        if (student) {
          // Auto-create student account with default password
          if (password === 'student@123') {
            console.log('Creating new student account for:', email);
            
            const newUser = new User({ 
              name: student.name, 
              email, 
              password, 
              role: 'student' 
            });
            await newUser.save();
            
            // Generate JWT token
            const token = jwt.sign(
              { userId: newUser._id, role: newUser.role },
              process.env.JWT_SECRET,
              { expiresIn: '7d' }
            );
            
            return res.json({
              token,
              user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
              }
            });
          }
        }
      }
      
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;