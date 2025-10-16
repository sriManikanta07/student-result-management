# Student Result Management System

A full-stack web application built with the MERN stack to efficiently handle, process, and display students' academic results with secure role-based access.

## Features
- Role-based access for Admins, Teachers, and Students
- Secure authentication with JWT
- Manage students, teachers, subjects, and results
- Automatic grade calculation based on marks
- Data visualization with charts
- PDF export functionality
- Teacher-specific student filtering by class and subject

## Technology Stack
- **Frontend:** React (Vite) + Tailwind CSS + Axios + React Router DOM
- **Backend:** Node.js + Express.js + MongoDB (Mongoose)
- **Authentication:** JWT (JSON Web Token)
- **Charts:** Recharts
- **PDF Export:** react-to-print or jspdf

## Folder Structure
```
student-result-system/
│
├── client/                # React Frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   └── tailwind.config.js
│
├── server/                # Node.js Backend
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── server.js
│   └── .env
│
└── README.md
```

## Setup Instructions

### Backend Setup
1. Navigate to the server directory:
   ```
   cd server
   ```

2. Install backend dependencies:
   ```
   npm install
   ```

3. Set up environment variables in `server/.env`:
   ```
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   ```

4. Run the backend:
   ```
   npm run dev
   ```

### Frontend Setup
1. Navigate to the client directory:
   ```
   cd client
   ```

2. Install frontend dependencies:
   ```
   npm install
   ```

3. Run the frontend:
   ```
   npm run dev
   ```

### Running the Application
1. Make sure MongoDB is running on your system
2. Start the backend server (runs on port 5000)
3. Start the frontend development server (runs on port 3000)
4. Open your browser and navigate to `http://localhost:3000`

### Default Credentials
When you first start the server, an admin user will be automatically created:
- **Email**: admin@example.com
- **Password**: admin123

### User Roles and Permissions

#### Admin
- Can manage all students, teachers, and results
- Can add/edit/delete teachers and assign subjects/classes
- Can view all results across the system

#### Teacher
- Can add results for students in their assigned classes
- Can filter students by class and subject
- Can view and manage results for their students only
- Cannot access admin functions

#### Student
- Can view their own results only
- Cannot add or modify results
- Cannot access teacher or admin functions

### Key Features

#### Admin Features
1. **Manage Teachers**: Add, edit, or remove teachers and assign subjects/classes
2. **Manage Students**: Add, edit, or remove students
3. **Manage Results**: View all results in the system

#### Teacher Features
1. **Filter Students**: Filter students by class and subject
2. **Add Results**: Add marks for students (out of 100)
3. **Automatic Grading**: Grades are automatically calculated based on marks:
   - 90-100: A+
   - 80-89: A
   - 70-79: B
   - 60-69: C
   - 50-59: D
   - Below 50: F
4. **View Results**: View results for students in their classes

#### Student Features
1. **View Results**: View personal results with charts
2. **Performance Visualization**: See marks by subject and grade distribution

### API Endpoints
- Authentication: `/api/auth`
- Students: `/api/students`
- Teachers: `/api/teachers`
- Results: `/api/results`