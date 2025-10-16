import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const StudentIdLogin = () => {
  const [studentId, setStudentId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Format student ID to uppercase
      const formattedId = studentId.toUpperCase();
      
      console.log('Attempting login with ID:', formattedId);
      
    
      // Redirect to student result dashboard
      navigate('/student-dashboard');
    } catch (error) {
      console.error('Login error:', error);
      
      // If it's a 404 error, show appropriate message
      if (error.response && error.response.status === 404) {
        setError('Student not found. Please check your ID.');
      } else if (error.response && error.response.status === 400) {
        setError('Login failed. Please check your ID.');
      } else {
        setError('Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Student Result Portal
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Enter your student ID to view your results
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="rounded-md bg-red-50 p-4">
              <div className="text-sm text-red-700">{error}</div>
            </div>
          )}
          <div>
            <label htmlFor="studentId" className="block text-sm font-medium text-gray-700">
              Student ID
            </label>
            <input
              id="studentId"
              name="studentId"
              type="text"
              required
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
              placeholder="e.g., N210699"
            />
            <p className="mt-2 text-sm text-gray-500">
              Enter your student ID number only
            </p>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              {loading ? 'Checking...' : 'View Results'}
            </button>
          </div>
        </form>
        <div className="mt-6 bg-blue-50 p-4 rounded-md">
          <p className="text-sm text-blue-700">
            <strong>Note:</strong> Your results will be displayed using the default password. 
            No verification is required.
          </p>
        </div>
      </div>
    </div>
  );
};

export default StudentIdLogin;