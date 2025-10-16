const express = require('express');
const Result = require('../models/Result');
const Student = require('../models/Student');
const User = require('../models/User');
const { authMiddleware, teacherMiddleware, studentMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// Get all results (Teacher and Admin)
router.get('/', authMiddleware, teacherMiddleware, async (req, res) => {
  try {
    // For teachers, only show results for students in their classes
    let query = {};
    if (req.user.role === 'teacher') {
      // Get the teacher's assigned classes and subjects
      const teacher = await User.findById(req.user.id);
      
      // Build query for students in teacher's classes or subjects
      const studentQuery = [];
      
      // Add students in teacher's assigned classes
      if (teacher.classes && teacher.classes.length > 0) {
        studentQuery.push({ class: { $in: teacher.classes } });
      }
      
      // Add students with teacher's assigned subjects
      if (teacher.subjects && teacher.subjects.length > 0) {
        studentQuery.push({ subjects: { $in: teacher.subjects } });
      }
      
      // If teacher has assignments, filter students
      if (studentQuery.length > 0) {
        const students = await Student.find({ $or: studentQuery });
        const studentIds = students.map(student => student._id);
        query.studentId = { $in: studentIds };
      }
    }
    
    const results = await Result.find(query)
      .populate('studentId', 'rollNo name class')
      .sort({ createdAt: -1 });
    res.json(results);
  } catch (error) {
    console.error('Error fetching results:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get results by student ID (Student, Teacher, Admin)
router.get('/student/:studentId', authMiddleware, async (req, res) => {
  try {
    // Students can only view their own results
    if (req.user.role === 'student' && req.user._id.toString() !== req.params.studentId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    // Teachers can only view results of students in their classes/subjects
    if (req.user.role === 'teacher') {
      const teacher = await User.findById(req.user.id);
      
      // Build query for students in teacher's classes or subjects
      const studentQuery = [
        { _id: req.params.studentId }
      ];
      
      // Add students in teacher's assigned classes
      if (teacher.classes && teacher.classes.length > 0) {
        studentQuery.push({ class: { $in: teacher.classes } });
      }
      
      // Add students with teacher's assigned subjects
      if (teacher.subjects && teacher.subjects.length > 0) {
        studentQuery.push({ subjects: { $in: teacher.subjects } });
      }
      
      const student = await Student.findOne({ 
        $and: [
          { _id: req.params.studentId },
          { $or: studentQuery.slice(1) } // Exclude the first condition which is just the student ID
        ]
      });
      
      if (!student) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }
    
    const results = await Result.find({ studentId: req.params.studentId })
      .populate('studentId', 'rollNo name class');
    
    res.json(results);
  } catch (error) {
    console.error('Error fetching student results:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create result (Teacher and Admin)
router.post('/', authMiddleware, teacherMiddleware, async (req, res) => {
  try {
    const { studentId, subject, marks } = req.body;
    
    // Validate required fields
    if (!studentId || !subject || marks === undefined) {
      return res.status(400).json({ message: 'Student ID, subject, and marks are required' });
    }
    
    // Validate student exists
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    // For teachers, check if student is in their assigned classes or subjects
    if (req.user.role === 'teacher') {
      const teacher = await User.findById(req.user.id);
      
      // Check if student is in teacher's assigned class
      const isInClass = teacher.classes && teacher.classes.includes(student.class);
      
      // Check if subject is in teacher's assigned subjects
      const isInSubject = teacher.subjects && teacher.subjects.includes(subject);
      
      // Check if student is studying the subject
      const studentStudiesSubject = student.subjects && student.subjects.includes(subject);
      
      // Teacher can add result if:
      // 1. Student is in their class AND student studies the subject, OR
      // 2. Subject is in their assigned subjects AND student studies the subject
      const canAddResult = 
        (isInClass && studentStudiesSubject) || 
        (isInSubject && studentStudiesSubject);
      
      if (!canAddResult) {
        return res.status(403).json({ 
          message: 'Access denied. Student not in your class or not studying this subject.' 
        });
      }
    }
    
    // Check if result already exists for this student and subject
    const existingResult = await Result.findOne({ studentId, subject });
    if (existingResult) {
      return res.status(400).json({ message: 'Result already exists for this student and subject' });
    }
    
    const result = new Result({ 
      studentId, 
      subject, 
      marks: Number(marks), 
      total: 100 
    });
    await result.save();
    
    // Populate student info before sending response
    await result.populate('studentId', 'rollNo name class');
    
    res.status(201).json(result);
  } catch (error) {
    console.error('Error adding result:', error);
    // Check if it's a validation error
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: 'Validation error', error: error.message });
    }
    // Check if it's a cast error (e.g., invalid ID)
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid ID format' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update result (Teacher and Admin)
router.put('/:id', authMiddleware, teacherMiddleware, async (req, res) => {
  try {
    const { studentId, subject, marks } = req.body;
    
    // Validate student exists if studentId is being updated
    if (studentId) {
      const student = await Student.findById(studentId);
      if (!student) {
        return res.status(404).json({ message: 'Student not found' });
      }
      
      // For teachers, check if student is in their assigned classes or subjects
      if (req.user.role === 'teacher') {
        const teacher = await User.findById(req.user.id);
        
        // Check if student is in teacher's assigned class
        const isInClass = teacher.classes && teacher.classes.includes(student.class);
        
        // Check if subject is in teacher's assigned subjects
        const isInSubject = teacher.subjects && teacher.subjects.includes(subject);
        
        // Check if student is studying the subject
        const studentStudiesSubject = student.subjects && student.subjects.includes(subject);
        
        // Teacher can update result if:
        // 1. Student is in their class AND student studies the subject, OR
        // 2. Subject is in their assigned subjects AND student studies the subject
        const canUpdateResult = 
          (isInClass && studentStudiesSubject) || 
          (isInSubject && studentStudiesSubject);
        
        if (!canUpdateResult) {
          return res.status(403).json({ 
            message: 'Access denied. Student not in your class or not studying this subject.' 
          });
        }
      }
    }
    
    const result = await Result.findByIdAndUpdate(
      req.params.id,
      { studentId, subject, marks: Number(marks), total: 100 },
      { new: true, runValidators: true }
    ).populate('studentId', 'rollNo name class');
    
    if (!result) {
      return res.status(404).json({ message: 'Result not found' });
    }
    
    res.json(result);
  } catch (error) {
    console.error('Error updating result:', error);
    // Check if it's a validation error
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: 'Validation error', error: error.message });
    }
    // Check if it's a cast error (e.g., invalid ID)
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid ID format' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete result (Teacher and Admin)
router.delete('/:id', authMiddleware, teacherMiddleware, async (req, res) => {
  try {
    // For teachers, check if result belongs to a student in their classes/subjects
    if (req.user.role === 'teacher') {
      const result = await Result.findById(req.params.id);
      if (!result) {
        return res.status(404).json({ message: 'Result not found' });
      }
      
      const student = await Student.findById(result.studentId);
      if (!student) {
        return res.status(404).json({ message: 'Student not found' });
      }
      
      const teacher = await User.findById(req.user.id);
      
      // Check if student is in teacher's assigned class
      const isInClass = teacher.classes && teacher.classes.includes(student.class);
      
      // Check if subject is in teacher's assigned subjects
      const isInSubject = teacher.subjects && 
        teacher.subjects.includes(result.subject);
      
      // Check if student is studying the subject
      const studentStudiesSubject = student.subjects && 
        student.subjects.includes(result.subject);
      
      // Teacher can delete result if:
      // 1. Student is in their class AND student studies the subject, OR
      // 2. Subject is in their assigned subjects AND student studies the subject
      const canDeleteResult = 
        (isInClass && studentStudiesSubject) || 
        (isInSubject && studentStudiesSubject);
      
      if (!canDeleteResult) {
        return res.status(403).json({ 
          message: 'Access denied. Student not in your class or not studying this subject.' 
        });
      }
    }
    
    const result = await Result.findByIdAndDelete(req.params.id);
    
    if (!result) {
      return res.status(404).json({ message: 'Result not found' });
    }
    
    res.json({ message: 'Result deleted successfully' });
  } catch (error) {
    console.error('Error deleting result:', error);
    // Check if it's a cast error (e.g., invalid ID)
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid ID format' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;