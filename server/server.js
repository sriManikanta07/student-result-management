const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Import User model
const User = require('./models/User');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/student-result-system', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log('MongoDB connected');
  
  // Drop problematic index
  try {
    await User.dropProblematicIndex();
  } catch (error) {
    console.log('Error dropping problematic index:', error.message);
  }
  
  // Create initial admin user if it doesn't exist
  createInitialAdmin();
})
.catch(err => console.log('MongoDB connection error:', err));

// Function to create initial admin user
const createInitialAdmin = async () => {
  try {
    const adminExists = await User.findOne({ email: 'admin@example.com' });
    if (!adminExists) {
      const admin = new User({
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'admin123',
        role: 'admin'
      });
      await admin.save();
      console.log('Initial admin user created:');
      console.log('Email: admin@example.com');
      console.log('Password: admin123');
    } else {
      console.log('Admin user already exists');
    }
  } catch (error) {
    console.error('Error creating initial admin:', error);
  }
};

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/students', require('./routes/studentRoutes'));
app.use('/api/results', require('./routes/resultRoutes'));
app.use('/api/teachers', require('./routes/teacherRoutes'));

// Basic route
app.get('/', (req, res) => {
  res.send('Student Result Management System API is running...');
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});