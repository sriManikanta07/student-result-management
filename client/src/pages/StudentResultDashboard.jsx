import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const StudentResultDashboard = () => {
  
  //fetucting student resut 
  
  // Calculate overall performance
  const calculateOverallPerformance = () => {
    if (results.length === 0) return { percentage: 0, grade: 'F' };
    
    const totalMarks = results.reduce((sum, result) => sum + (result.marks || 0), 0);
    const maxMarks = results.length * 100;
    const percentage = (totalMarks / maxMarks) * 100;
    
    // Calculate overall grade
    let grade = 'F';
    if (percentage >= 90) grade = 'A+';
    else if (percentage >= 80) grade = 'A';
    else if (percentage >= 70) grade = 'B';
    else if (percentage >= 60) grade = 'C';
    else if (percentage >= 50) grade = 'D';
    
    return { percentage: percentage.toFixed(2), grade };
  };

  // Get rank based on percentage (simplified)
  const getRank = () => {
    const { percentage } = calculateOverallPerformance();
    if (percentage >= 90) return '1st';
    else if (percentage >= 80) return '2nd';
    else if (percentage >= 70) return '3rd';
    else return 'N/A';
  };

  const overallPerformance = calculateOverallPerformance();

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <h1 className="text-xl font-bold">Student Result Portal</h1>
              </div>
            </div>
            <div className="flex items-center">
              <div className="ml-3 relative">
                <div className="flex items-center space-x-4">
                  <span className="text-gray-700">Welcome, {studentInfo?.name || user?.name || 'Student'}</span>
                  <button
                    onClick={() => {
                      logout();
                      navigate('/');
                    }}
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
          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-600"></div>
              <p className="mt-2 text-gray-600">Loading your results...</p>
            </div>
          ) : error ? (
            <div className="rounded-md bg-red-50 p-4">
              <div className="text-sm text-red-700">{error}</div>
              <button
                onClick={fetchStudentResults}
                className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Try Again
              </button>
            </div>
          ) : (
            <>
              {/* Student Info Card */}
              <div className="bg-white shadow rounded-lg p-6 mb-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{studentInfo?.name}</h2>
                    <p className="text-gray-600">Roll No: {studentInfo?.rollNo}</p>
                    <p className="text-gray-600">Class: {studentInfo?.class} {studentInfo?.section && `(${studentInfo.section})`}</p>
                  </div>
                  <div className="text-right">
                    <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800">
                      Student
                    </div>
                  </div>
                </div>
              </div>

              {/* Rank Card */}
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl shadow-lg p-6 mb-8 text-white">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-medium text-indigo-100">Overall Performance</h3>
                    <p className="mt-2 text-4xl font-bold">{overallPerformance.percentage}%</p>
                    <p className="mt-1 text-indigo-100">Grade: {overallPerformance.grade}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-indigo-100">Rank</p>
                    <p className="mt-1 text-5xl font-bold">{getRank()}</p>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-indigo-400 border-opacity-50">
                  <p className="text-indigo-100">
                    {results.length} subjects • {new Date().toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Subject Results */}
              <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900">Subject-wise Results</h3>
                </div>
                <div className="divide-y divide-gray-200">
                  {results.length === 0 ? (
                    <div className="px-6 py-8 text-center">
                      <p className="text-gray-500">No results available</p>
                    </div>
                  ) : (
                    results.map((result) => (
                      <div key={result._id} className="px-6 py-4 hover:bg-gray-50">
                        <div className="flex items-center justify-between">
                          <div className="flex-1 min-w-0">
                            <p className="text-lg font-medium text-gray-900">{result.subject}</p>
                          </div>
                          <div className="flex items-center space-x-6">
                            <div className="text-right">
                              <p className="text-lg font-bold text-gray-900">
                                {result.marks !== undefined && result.marks !== null ? (
                                  <>
                                    {result.marks}<span className="text-sm font-normal text-gray-500">/100</span>
                                  </>
                                ) : (
                                  <span className="text-gray-500">-</span>
                                )}
                              </p>
                            </div>
                            <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                              {result.grade || '-'}
                            </div>
                          </div>
                        </div>
                        {/* Progress bar */}
                        {result.marks !== undefined && result.marks !== null ? (
                          <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-green-600 h-2 rounded-full" 
                              style={{ width: `${result.marks}%` }}
                            ></div>
                          </div>
                        ) : (
                          <div className="mt-2 text-sm text-gray-500">
                            No marks entered
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Performance Summary */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white shadow rounded-lg p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 bg-blue-100 p-3 rounded-md">
                      <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div className="ml-4">
                      <h4 className="text-sm font-medium text-gray-500">Subjects Passed</h4>
                      <p className="text-2xl font-bold text-gray-900">
                        {results.filter(r => r.grade && r.grade !== 'F').length}
                        <span className="text-sm font-normal text-gray-500">/{results.length}</span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white shadow rounded-lg p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 bg-yellow-100 p-3 rounded-md">
                      <svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div className="ml-4">
                      <h4 className="text-sm font-medium text-gray-500">Highest Score</h4>
                      <p className="text-2xl font-bold text-gray-900">
                        {results.length > 0 && results.some(r => r.marks !== undefined && r.marks !== null) 
                          ? Math.max(...results.filter(r => r.marks !== undefined && r.marks !== null).map(r => r.marks)) 
                          : '-'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white shadow rounded-lg p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 bg-purple-100 p-3 rounded-md">
                      <svg className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div className="ml-4">
                      <h4 className="text-sm font-medium text-gray-500">Average Score</h4>
                      <p className="text-2xl font-bold text-gray-900">
                        {results.length > 0 && results.some(r => r.marks !== undefined && r.marks !== null) 
                          ? (results
                              .filter(r => r.marks !== undefined && r.marks !== null)
                              .reduce((sum, r) => sum + r.marks, 0) / 
                             results.filter(r => r.marks !== undefined && r.marks !== null).length)
                              .toFixed(1) 
                          : '-'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentResultDashboard;