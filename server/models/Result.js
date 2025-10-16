const mongoose = require('mongoose');

// Function to calculate grade based on marks
const calculateGrade = (marks) => {
  if (marks >= 90) return 'A+';
  if (marks >= 80) return 'A';
  if (marks >= 70) return 'B';
  if (marks >= 60) return 'C';
  if (marks >= 50) return 'D';
  return 'F';
};

const resultSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  subject: {
    type: String,
    required: true,
    trim: true
  },
  marks: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  grade: {
    type: String,
    trim: true
  },
  total: {
    type: Number,
    default: 100
  },
  average: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Calculate grade before saving
resultSchema.pre('save', function(next) {
  this.grade = calculateGrade(this.marks);
  this.average = this.total ? (this.marks / this.total) * 100 : 0;
  next();
});

// Calculate grade when updating
resultSchema.pre('findOneAndUpdate', function(next) {
  const update = this.getUpdate();
  if (update.marks !== undefined) {
    update.grade = calculateGrade(update.marks);
    update.average = update.total ? (update.marks / update.total) * 100 : 0;
  }
  next();
});

module.exports = mongoose.model('Result', resultSchema);