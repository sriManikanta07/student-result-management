const express = require('express');
const Student = require('../models/Student');
const User = require('../models/User');
const { authMiddleware, adminMiddleware, teacherMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// Get all students (Admin only)
router.get('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all students with detailed info (for debugging)
router.get('/debug', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const students = await Student.find().sort({ class: 1, rollNo: 1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get student by roll number (Public endpoint for student ID login)
router.get('/rollno/:rollNo', async (req, res) => {
  try {
    console.log('Searching for student with roll number:', req.params.rollNo);
    
    // Case-insensitive roll number search
    const student = await Student.findOne({ 
      rollNo: { $regex: new RegExp(`^${req.params.rollNo}$`, 'i') } 
    });
    
    console.log('Found student by roll number:', student);
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json(student);
  } catch (error) {
    console.error('Error fetching student by roll number:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get students by class and subject (Teacher only)
router.get('/by-class-subject', authMiddleware, teacherMiddleware, async (req, res) => {
  try {
    const { class: studentClass, subject } = req.query;
    
    // Get the logged-in teacher
    const teacher = await User.findById(req.user.id);
    console.log('Teacher info:', teacher);
    console.log('Teacher classes:', teacher.classes);
    
    // Build query based on teacher's assignments and filters
    let query = {};
    
    // If specific class and subject are provided, filter by them
    if (studentClass && subject) {
      query.class = studentClass;
      query.subjects = subject;
    } 
    // If only class is provided, filter by class
    else if (studentClass) {
      query.class = studentClass;
    }
    // If only subject is provided, filter by subject
    else if (subject) {
      query.subjects = subject;
    }
    // If no specific filters, get students based on teacher's assigned classes
    else {
      // Only show students from teacher's assigned classes
      if (teacher.classes && teacher.classes.length > 0) {
        query.class = { $in: teacher.classes };
        console.log('Filtering by teacher classes:', teacher.classes);
      } else {
        console.log('Teacher has no assigned classes, returning empty array');
        // Return empty array for teachers with no assigned classes
        return res.json([]);
      }
    }
    
    console.log('Student query:', query);
    const students = await Student.find(query).sort({ rollNo: 1 });
    console.log('Found students:', students.length);
    res.json(students);
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get student by ID (Admin only)
router.get('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create student (Admin only)
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { rollNo, name, class: studentClass, section, subjects } = req.body;
    
    // Check if student with same roll number exists
    const existingStudent = await Student.findOne({ rollNo });
    if (existingStudent) {
      return res.status(400).json({ message: 'Student with this roll number already exists' });
    }
    
    const student = new Student({ rollNo, name, class: studentClass, section, subjects });
    await student.save();
    
    res.status(201).json(student);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update student (Admin only)
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { rollNo, name, class: studentClass, section, subjects } = req.body;
    
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      { rollNo, name, class: studentClass, section, subjects },
      { new: true, runValidators: true }
    );
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete student (Admin only)
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;