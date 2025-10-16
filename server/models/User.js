const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['admin', 'teacher', 'student'],
    default: 'student'
  },
  // For teachers only
  subjects: [{
    type: String,
    trim: true
  }],
  classes: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

// Drop the problematic index if it exists
userSchema.statics.dropProblematicIndex = async function() {
  try {
    await this.collection.dropIndex('userId_1');
    console.log('Dropped problematic userId_1 index');
  } catch (error) {
    // Index might not exist, which is fine
    console.log('userId_1 index does not exist or could not be dropped');
  }
};

// Ensure email is unique
userSchema.index({ email: 1 }, { unique: true });

// Hash password before saving
userSchema.pre('save', async function(next) {
  // Check if email already exists for a different user
  if (this.isModified('email')) {
    const existingUser = await this.constructor.findOne({ 
      email: this.email, 
      _id: { $ne: this._id } 
    });
    if (existingUser) {
      return next(new Error('A user with this email already exists'));
    }
  }
  
  if (!this.isModified('password')) {
    return next();
  }
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Create the model
const User = mongoose.model('User', userSchema);

// Drop problematic index on startup
User.dropProblematicIndex();

module.exports = User;