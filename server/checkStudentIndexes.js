const mongoose = require('mongoose');
const Student = require('./models/Student');
require('dotenv').config();

const checkStudentIndexes = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('Connected to MongoDB');
    
    // Get indexes for the students collection
    const indexes = await Student.collection.indexes();
    console.log('Student collection indexes:');
    indexes.forEach(index => {
      console.log(`- ${index.name}: ${JSON.stringify(index.key)}`);
    });
    
    mongoose.connection.close();
  } catch (error) {
    console.error('Error checking indexes:', error);
    mongoose.connection.close();
  }
};

checkStudentIndexes();