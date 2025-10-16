const mongoose = require('mongoose');
const Student = require('./models/Student');
require('dotenv').config();

const testStudentCreation = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('Connected to MongoDB');
    
    // Try to create a test student
    const testStudent = new Student({
      rollNo: 'TEST001',
      name: 'Test Student',
      class: 'CSE-05',
      section: 'A',
      subjects: ['DM', 'TOC']
    });
    
    console.log('Attempting to save student:', testStudent);
    
    const savedStudent = await testStudent.save();
    console.log('Student saved successfully:', savedStudent);
    
    // Clean up - delete the test student
    await Student.findByIdAndDelete(savedStudent._id);
    console.log('Test student deleted');
    
    mongoose.connection.close();
  } catch (error) {
    console.error('Error creating student:', error);
    console.error('Error details:', {
      message: error.message,
      name: error.name,
      code: error.code,
      keyValue: error.keyValue
    });
    mongoose.connection.close();
  }
};

testStudentCreation();