import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const TeacherDashboard = () => {
  const { user, logout } = useAuth();
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddResultForm, setShowAddResultForm] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [marks, setMarks] = useState('');
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [teacherInfo, setTeacherInfo] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTeacherInfoAndData();
  }, []);

  const fetchTeacherInfoAndData = async () => {
    try {
      // Fetch teacher info to see their assigned classes and subjects
      const teacherResponse = await api.get(`/teachers/${user.id}`);
      console.log('Teacher info response:', teacherResponse.data);
      setTeacherInfo(teacherResponse.data);
      
      // Fetch students and results
      fetchStudentsAndResults();
    } catch (error) {
      console.error('Error fetching teacher info:', error);
      // Still fetch students and results even if teacher info fails
      fetchStudentsAndResults();
    }
  };

  const fetchStudentsAndResults = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Fetch students assigned to this teacher (only students from teacher's assigned classes)
      const studentsResponse = await api.get('/students/by-class-subject');
      console.log('Students response:', studentsResponse.data);
      console.log('Total students found:', studentsResponse.data.length);
      setStudents(studentsResponse.data);
      setFilteredStudents(studentsResponse.data);
      
      // Extract unique classes and subjects from students
      const uniqueClasses = [...new Set(studentsResponse.data.map(s => s.class))];
      const uniqueSubjects = [...new Set(studentsResponse.data.flatMap(s => s.subjects || []))];
      
      console.log('Unique classes:', uniqueClasses);
      console.log('Unique subjects:', uniqueSubjects);
      
      setClasses(uniqueClasses);
      setSubjects(uniqueSubjects);
      
      // Fetch results for this teacher's students
      const resultsResponse = await api.get('/results');
      setResults(resultsResponse.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Error fetching data: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleClassSubjectFilter = async () => {
    try {
      setLoading(true);
      setError('');
      const params = {};
      
      // If both class and subject are selected, filter by both
      if (selectedClass && selectedSubject) {
        params.class = selectedClass;
        params.subject = selectedSubject;
      } 
      // If only class is selected, filter by class
      else if (selectedClass) {
        params.class = selectedClass;
      }
      // If only subject is selected, filter by subject
      else if (selectedSubject) {
        params.subject = selectedSubject;
      }
      
      const response = await api.get('/students/by-class-subject', { params });
      console.log('Filtered students response:', response.data);
      setFilteredStudents(response.data);
    } catch (error) {
      console.error('Error filtering students:', error);
      setError('Error filtering students: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleAddResult = async (e) => {
    e.preventDefault();
    
    if (!selectedStudent || !selectedSubject || !marks) {
      setError('Please fill in all fields');
      return;
    }
    
    // Validate marks
    const marksValue = Number(marks);
    if (isNaN(marksValue) || marksValue < 0 || marksValue > 100) {
      setError('Marks must be a number between 0 and 100');
      return;
    }
    
    try {
      setError('');
      const resultData = {
        studentId: selectedStudent,
        subject: selectedSubject,
        marks: marksValue
      };
      
      await api.post('/results', resultData);
      
      // Reset form
      setSelectedStudent('');
      setSelectedSubject('');
      setMarks('');
      setShowAddResultForm(false);
      
      // Refresh results
      fetchStudentsAndResults();
    } catch (error) {
      console.error('Error adding result:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Unknown error';
      setError('Error adding result: ' + errorMessage);
    }
  };

  const handleDeleteResult = async (id) => {
    if (window.confirm('Are you sure you want to delete this result?')) {
      try {
        await api.delete(`/results/${id}`);
        fetchStudentsAndResults();
      } catch (error) {
        console.error('Error deleting result:', error);
        setError('Error deleting result: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  // Reset filters
  const handleResetFilters = () => {
    setSelectedClass('');
    setSelectedSubject('');
    setFilteredStudents(students);
    setError('');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <h1 className="text-xl font-bold">Teacher Dashboard</h1>
              </div>
            </div>
            <div className="flex items-center">
              <div className="ml-3 relative">
                <div className="flex items-center space-x-4">
                  <span className="text-gray-700">Welcome, {user?.name}</span>
                  <button
                    onClick={logout}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-4">Teacher Dashboard</h2>
            {teacherInfo && (
              <div className="bg-blue-50 p-4 rounded-lg mb-4">
                <p className="text-blue-800">
                  Assigned Classes: {teacherInfo.classes?.join(', ') || 'None'}
                </p>
                <p className="text-blue-800">
                  Assigned Subjects: {teacherInfo.subjects?.join(', ') || 'None'}
                </p>
              </div>
            )}
            <p className="mb-4">As a teacher, you can manage student results for your assigned classes.</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="rounded-md bg-red-50 p-4 mb-4">
              <div className="text-sm text-red-700">
                {error}
              </div>
            </div>
          )}

          {/* Filter Section */}
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <h3 className="text-lg font-medium mb-4">Filter Students</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Class</label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                >
                  <option value="">All Classes</option>
                  {classes.map((cls, index) => (
                    <option key={index} value={cls}>{cls}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Subject</label>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                >
                  <option value="">All Subjects</option>
                  {subjects.map((subj, index) => (
                    <option key={index} value={subj}>{subj}</option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-end space-x-2">
                <button
                  onClick={handleClassSubjectFilter}
                  className="flex-1 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Filter
                </button>
                <button
                  onClick={handleResetFilters}
                  className="inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* Add Result Form */}
          {showAddResultForm && (
            <div className="bg-white shadow rounded-lg p-6 mb-6">
              <h3 className="text-lg font-medium mb-4">Add Student Result</h3>
              <form onSubmit={handleAddResult}>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Student
                    </label>
                    <select
                      value={selectedStudent}
                      onChange={(e) => setSelectedStudent(e.target.value)}
                      required
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                      <option value="">Select a student</option>
                      {filteredStudents.map((student) => (
                        <option key={student._id} value={student._id}>
                          {student.rollNo} - {student.name} (Class: {student.class})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Subject
                    </label>
                    <select
                      value={selectedSubject}
                      onChange={(e) => setSelectedSubject(e.target.value)}
                      required
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                      <option value="">Select a subject</option>
                      {subjects.map((subject, index) => (
                        <option key={index} value={subject}>{subject}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Marks (out of 100)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={marks}
                      onChange={(e) => setMarks(e.target.value)}
                      required
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                  </div>
                </div>

                <div className="mt-6 flex space-x-3">
                  <button
                    type="submit"
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Add Result
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddResultForm(false);
                      setError('');
                    }}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-medium">Students in Your Classes</h3>
            <button
              onClick={() => {
                setShowAddResultForm(true);
                setError('');
              }}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Add Student Result
            </button>
          </div>

          {/* Students Table */}
          {loading ? (
            <div className="text-center py-8">Loading students...</div>
          ) : filteredStudents.length === 0 ? (
            <div className="bg-white shadow rounded-lg p-6 text-center">
              <p className="text-gray-500">No students found.</p>
              <p className="text-gray-500 text-sm mt-2">
                {teacherInfo?.classes?.length 
                  ? "Make sure students exist in your assigned classes." 
                  : "You don't have any assigned classes. Contact admin to assign classes."}
              </p>
              <button
                onClick={handleResetFilters}
                className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Roll No
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Class
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Subjects
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Results
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredStudents.map((student) => {
                    // Get results for this student
                    const studentResults = results.filter(result => 
                      result.studentId && result.studentId._id === student._id
                    );
                    
                    return (
                      <tr key={student._id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {student.rollNo}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {student.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {student.class}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {student.subjects ? student.subjects.join(', ') : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {studentResults.length > 0 ? (
                            <div className="space-y-2">
                              {studentResults.map((result) => (
                                <div key={result._id} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                                  <span>{result.subject}: {result.marks}/100 ({result.grade})</span>
                                  <button
                                    onClick={() => handleDeleteResult(result._id)}
                                    className="text-red-600 hover:text-red-900 text-xs"
                                  >
                                    Delete
                                  </button>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-gray-400">No results</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;