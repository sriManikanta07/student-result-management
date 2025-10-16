const mongoose = require('mongoose');
const Student = require('./models/Student');
require('dotenv').config();

const fixStudentClasses = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('Connected to MongoDB');
    
    // Find all students
    const students = await Student.find();
    console.log('Students found:', students.length);
    
    // Update each student's class to uppercase
    for (const student of students) {
      const originalClass = student.class;
      const updatedClass = originalClass.toUpperCase();
      
      if (originalClass !== updatedClass) {
        console.log(`Updating student ${student.rollNo} - ${student.name}: ${originalClass} -> ${updatedClass}`);
        student.class = updatedClass;
        await student.save();
      }
    }
    
    console.log('All students updated successfully');
    mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error);
    mongoose.connection.close();
  }
};

fixStudentClasses();