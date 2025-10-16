const mongoose = require('mongoose');
const Student = require('./models/Student');
require('dotenv').config();

const dropEmailIndex = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('Connected to MongoDB');
    
    // Drop the email_1 index
    try {
      await Student.collection.dropIndex('email_1');
      console.log('Successfully dropped email_1 index');
    } catch (indexError) {
      console.log('Index might not exist or could not be dropped:', indexError.message);
    }
    
    // Verify indexes after dropping
    const indexes = await Student.collection.indexes();
    console.log('Student collection indexes after dropping email index:');
    indexes.forEach(index => {
      console.log(`- ${index.name}: ${JSON.stringify(index.key)}`);
    });
    
    mongoose.connection.close();
  } catch (error) {
    console.error('Error dropping index:', error);
    mongoose.connection.close();
  }
};

dropEmailIndex();