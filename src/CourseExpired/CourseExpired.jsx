import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useLocation, Navigate } from 'react-router-dom';
import axios from 'axios';
import { serverUrl } from '../global/server';

const CourseExpired = () => {
  const location = useLocation();
  const { fromExpiredRoute, expiredCourseId } = location.state || {};
  const { id: userId, fullName, role } = useSelector((state) => state.auth);

  const [expiryDate, setExpiryDate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolled, setEnrolled] = useState(null); 
  const [error, setError] = useState(null);

  if (!fromExpiredRoute || !expiredCourseId) {
    return <Navigate to="/courses" replace />;
  }

  useEffect(() => {
    const fetchExpiryInfo = async () => {
      try {
        const response = await axios.get(
          `${serverUrl}/enrollment-status/${expiredCourseId}/${userId}`
        );

        const { expiryDate, enrolled: isEnrolled } = response.data;
        setEnrolled(isEnrolled);
        setExpiryDate(expiryDate);
      } catch (error) {
        console.error('Error fetching course expiry info', error);
        setError('Failed to fetch course information.');
      } finally {
        setLoading(false);
      }
    };

    if (userId && expiredCourseId) {
      fetchExpiryInfo();
    }
  }, [userId, expiredCourseId]);

  if (loading) return <div className="text-center mt-10">Loading...</div>;

  // Case 1: User is enrolled student with expired course
  if (role === 'student' && enrolled && expiryDate) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-red-50 p-4 text-center">
        <h1 className="text-3xl font-bold text-red-600 mb-4">Course Expired</h1>
        <p className="text-lg text-gray-700 mb-2">
          Dear <strong>{fullName}</strong>, your access to this course has expired.
        </p>
        <p className="text-sm text-gray-600 mb-6">
          Expiry Date: <strong>{new Date(expiryDate).toLocaleDateString()}</strong>
        </p>
        <a
          href={`https://farz-frontend.onrender.com/courses/${expiredCourseId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded shadow"
        >
          Re-Enroll Now
        </a>
      </div>
    );
  }

  
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-yellow-50 p-4 text-center">
      <h1 className="text-3xl font-bold text-yellow-700 mb-4">Access Denied</h1>
      <p className="text-lg text-gray-700 mb-6">
        {(role === 'student' || role === 'user') 
          ? `Dear ${fullName}, you are not enrolled in this course . Go and Buy the course.`
          : 'This is a paid course. Please enroll to gain access.'}
      </p>
      <a
        href={`https://farz-frontend.onrender.com/courses/${expiredCourseId}`}
        target="_blank"
        rel="noopener noreferrer"
        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded shadow"
      >
        View Course & Enroll
      </a>
    </div>
  );
};

export default CourseExpired;
