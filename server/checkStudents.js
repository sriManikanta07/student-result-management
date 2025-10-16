const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const Student = require('./models/Student');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/student-result-system', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log('MongoDB connected');
  
  // Get all students
  const students = await Student.find({});
  console.log('Total students in database:', students.length);
  
  if (students.length > 0) {
    console.log('\nStudents in database:');
    students.forEach((student, index) => {
      console.log(`${index + 1}. Name: ${student.name}`);
      console.log(`   Roll No: ${student.rollNo}`);
      console.log(`   Email: ${student.email || 'Not set'}`);
      console.log(`   Class: ${student.class}`);
      console.log(`   Subjects: ${student.subjects ? student.subjects.join(', ') : 'None'}`);
      console.log('---');
    });
    
    // Update students with email addresses if they don't have them
    console.log('\nUpdating students with email addresses...');
    for (const student of students) {
      if (!student.email) {
        // Create email based on roll number
        const email = `${student.rollNo.toLowerCase()}@rguktn.ac.in`;
        console.log(`Setting email for ${student.name} (${student.rollNo}) to ${email}`);
        student.email = email;
        await student.save();
      }
    }
    
    console.log('Email addresses updated successfully!');
  } else {
    console.log('No students found in database');
  }
  
  // Close connection
  mongoose.connection.close();
})
.catch(err => {
  console.log('MongoDB connection error:', err);
  mongoose.connection.close();
});