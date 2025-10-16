const express = require('express');
const User = require('../models/User');
const { authMiddleware, adminMiddleware, teacherMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// Get all teachers (Admin only)
router.get('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const teachers = await User.find({ role: 'teacher' }).select('-password');
    res.json(teachers);
  } catch (error) {
    console.error('Error fetching teachers:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all teachers with detailed info (for debugging)
router.get('/debug', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const teachers = await User.find({ role: 'teacher' }).select('-password');
    res.json(teachers);
  } catch (error) {
    console.error('Error fetching teachers:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get teacher by ID (Teacher can get their own info, Admin can get any)
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    // Teachers can only get their own info unless they're admin
    if (req.user.role !== 'admin' && req.user.id !== req.params.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const teacher = await User.findById(req.params.id).select('-password');
    
    if (!teacher || teacher.role !== 'teacher') {
      return res.status(404).json({ message: 'Teacher not found' });
    }
    
    res.json(teacher);
  } catch (error) {
    console.error('Error fetching teacher:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create teacher (Admin only)
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, email, password, subjects, classes } = req.body;
    
    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    
    // Check if teacher already exists
    const existingTeacher = await User.findOne({ email });
    if (existingTeacher) {
      return res.status(400).json({ message: 'A user with this email already exists' });
    }
    
    // Process subjects and classes
    let processedSubjects = [];
    let processedClasses = [];
    
    // Handle subjects (can be array or comma-separated string)
    if (subjects) {
      if (Array.isArray(subjects)) {
        processedSubjects = subjects;
      } else if (typeof subjects === 'string') {
        processedSubjects = subjects.split(',').map(s => s.trim()).filter(Boolean);
      }
    }
    
    // Handle classes (can be array or comma-separated string)
    if (classes) {
      if (Array.isArray(classes)) {
        processedClasses = classes;
      } else if (typeof classes === 'string') {
        processedClasses = classes.split(',').map(c => c.trim()).filter(Boolean);
      }
    }
    
    console.log('Creating teacher with classes:', processedClasses);
    console.log('Creating teacher with subjects:', processedSubjects);
    
    // Create new teacher
    const teacher = new User({ 
      name, 
      email, 
      password, 
      role: 'teacher',
      subjects: processedSubjects,
      classes: processedClasses
    });
    
    // Save with error handling
    try {
      await teacher.save();
    } catch (saveError) {
      // If we get a duplicate key error, try to find the existing user
      if (saveError.code === 11000) {
        const existingUser = await User.findOne({ email });
        if (existingUser) {
          return res.status(400).json({ message: 'A user with this email already exists' });
        }
      }
      throw saveError; // Re-throw if it's a different error
    }
    
    // Return teacher without password
    const teacherObj = teacher.toObject();
    delete teacherObj.password;
    
    res.status(201).json(teacherObj);
  } catch (error) {
    console.error('Error creating teacher:', error);
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({ message: 'A user with this email already exists' });
    }
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ message: 'Validation error', errors });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update teacher (Admin only)
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, email, subjects, classes } = req.body;
    
    // Validate required fields
    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required' });
    }
    
    // Process subjects and classes
    let updateData = { name, email };
    
    // Handle subjects (can be array or comma-separated string)
    if (subjects !== undefined) {
      if (Array.isArray(subjects)) {
        updateData.subjects = subjects;
      } else if (typeof subjects === 'string') {
        updateData.subjects = subjects.split(',').map(s => s.trim()).filter(Boolean);
      } else {
        updateData.subjects = [];
      }
    }
    
    // Handle classes (can be array or comma-separated string)
    if (classes !== undefined) {
      if (Array.isArray(classes)) {
        updateData.classes = classes;
      } else if (typeof classes === 'string') {
        updateData.classes = classes.split(',').map(c => c.trim()).filter(Boolean);
      } else {
        updateData.classes = [];
      }
    }
    
    console.log('Updating teacher with data:', updateData);
    
    const teacher = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true, select: '-password' }
    );
    
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }
    
    res.json(teacher);
  } catch (error) {
    console.error('Error updating teacher:', error);
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({ message: 'A user with this email already exists' });
    }
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ message: 'Validation error', errors });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete teacher (Admin only)
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const teacher = await User.findByIdAndDelete(req.params.id);
    
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }
    
    res.json({ message: 'Teacher deleted successfully' });
  } catch (error) {
    console.error('Error deleting teacher:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;