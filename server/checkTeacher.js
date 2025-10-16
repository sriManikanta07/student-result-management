const mongoose = require('mongoose');
const User = require('./models/User');
const Student = require('./models/Student');
require('dotenv').config();

const checkTeacherData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('Connected to MongoDB');
    
    // Find all teachers
    const teachers = await User.find({ role: 'teacher' }).select('-password');
    console.log('Teachers found:', teachers.length);
    
    teachers.forEach(teacher => {
      console.log(`\nTeacher: ${teacher.name} (${teacher.email})`);
      console.log(`  Classes: ${teacher.classes ? teacher.classes.join(', ') : 'None'}`);
      console.log(`  Subjects: ${teacher.subjects ? teacher.subjects.join(', ') : 'None'}`);
    });
    
    // Find all students
    const students = await Student.find().sort({ class: 1, rollNo: 1 });
    console.log('\nStudents found:', students.length);
    
    students.forEach(student => {
      console.log(`\nStudent: ${student.rollNo} - ${student.name} (Class: ${student.class})`);
      console.log(`  Subjects: ${student.subjects ? student.subjects.join(', ') : 'None'}`);
    });
    
    mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error);
    mongoose.connection.close();
  }
};

checkTeacherData();