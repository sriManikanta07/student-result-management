import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const StudentLogin = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Login with default password
      const response = await api.post('/auth/login', {
        email: email,
        password: 'student@123'
      });

      // Check if user is a student
      if (response.data.user.role !== 'student') {
        setError('This email is not associated with a student account');
        return;
      }

      // Redirect to student dashboard
      navigate('/student-dashboard');
    } catch (error) {
      console.error('Login error:', error);
      
      // If it's a 404 error, show appropriate message
      if (error.response && error.response.status === 400) {
        setError('Student not found. Please check your email address.');
      } else {
        setError('Login failed. Please check your email address.');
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
            Enter your email to view your results
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="rounded-md bg-red-50 p-4">
              <div className="text-sm text-red-700">{error}</div>
            </div>
          )}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
              placeholder="e.g., n210699@rguktn.ac.in"
            />
            <p className="mt-2 text-sm text-gray-500">
              Use your institute email address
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
            No email verification is required.
          </p>
        </div>
      </div>
    </div>
  );
};

export default StudentLogin;