const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  rollNo: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  class: {
    type: String,
    required: true,
    trim: true
  },
  section: {
    type: String,
    trim: true
  },
  subjects: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

// Drop the problematic email index if it exists
studentSchema.statics.dropProblematicIndex = async function() {
  try {
    await this.collection.dropIndex('email_1');
    console.log('Dropped problematic email_1 index from students collection');
  } catch (error) {
    // Index might not exist, which is fine
    console.log('email_1 index does not exist or could not be dropped from students collection');
  }
};

// Ensure rollNo is unique
studentSchema.index({ rollNo: 1 }, { unique: true });

// Create the model
const Student = mongoose.model('Student', studentSchema);

// Drop problematic index on startup
Student.dropProblematicIndex();

module.exports = Student;