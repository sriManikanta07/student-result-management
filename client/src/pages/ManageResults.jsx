import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import ResultCard from '../components/ResultCard';

const ManageResults = () => {
  const [results, setResults] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingResult, setEditingResult] = useState(null);
  const [formData, setFormData] = useState({
    studentId: '',
    subject: '',
    marks: '',
    grade: ''
  });

  useEffect(() => {
    fetchResults();
    fetchStudents();
  }, []);

  const fetchResults = async () => {
    try {
      const response = await api.get('/results');
      setResults(response.data);
    } catch (error) {
      console.error('Error fetching results:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const response = await api.get('/students');
      setStudents(response.data);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const resultData = {
        ...formData,
        marks: Number(formData.marks)
      };
      
      if (editingResult) {
        // Update existing result
        await api.put(`/results/${editingResult._id}`, resultData);
      } else {
        // Create new result
        await api.post('/results', resultData);
      }
      
      // Reset form and refresh data
      setFormData({ studentId: '', subject: '', marks: '', grade: '' });
      setEditingResult(null);
      setShowForm(false);
      fetchResults();
    } catch (error) {
      console.error('Error saving result:', error);
    }
  };

  const handleEdit = (result) => {
    setEditingResult(result);
    setFormData({
      studentId: result.studentId?._id || result.studentId,
      subject: result.subject,
      marks: result.marks,
      grade: result.grade
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this result?')) {
      try {
        await api.delete(`/results/${id}`);
        fetchResults();
      } catch (error) {
        console.error('Error deleting result:', error);
      }
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Manage Results</h1>
          <button
            onClick={() => {
              setEditingResult(null);
              setFormData({ studentId: '', subject: '', marks: '', grade: '' });
              setShowForm(!showForm);
            }}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            {showForm ? 'Cancel' : 'Add Result'}
          </button>
        </div>

        {showForm && (
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <h2 className="text-lg font-medium mb-4">
              {editingResult ? 'Edit Result' : 'Add New Result'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="studentId" className="block text-sm font-medium text-gray-700">
                    Student
                  </label>
                  <select
                    name="studentId"
                    id="studentId"
                    value={formData.studentId}
                    onChange={handleChange}
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  >
                    <option value="">Select a student</option>
                    {students.map((student) => (
                      <option key={student._id} value={student._id}>
                        {student.rollNo} - {student.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="subject" className="block text-sm font-medium text-gray-700">
                    Subject
                  </label>
                  <input
                    type="text"
                    name="subject"
                    id="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="marks" className="block text-sm font-medium text-gray-700">
                    Marks
                  </label>
                  <input
                    type="number"
                    name="marks"
                    id="marks"
                    value={formData.marks}
                    onChange={handleChange}
                    min="0"
                    max="100"
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="grade" className="block text-sm font-medium text-gray-700">
                    Grade
                  </label>
                  <input
                    type="text"
                    name="grade"
                    id="grade"
                    value={formData.grade}
                    onChange={handleChange}
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  />
                </div>
              </div>

              <div className="mt-6">
                <button
                  type="submit"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  {editingResult ? 'Update Result' : 'Add Result'}
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="text-center py-8">Loading results...</div>
        ) : results.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No results found.</p>
          </div>
        ) : (
          <div>
            {results.map((result) => (
              <ResultCard
                key={result._id}
                result={result}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageResults;