import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
// import { Helmet } from 'react-helmet';
import axios from 'axios';
 import { useSelector } from 'react-redux';
 import { serverUrl } from "../global/server";

const EnrolledCourses = () => {
  const navigate = useNavigate();
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { id, accessToken } = useSelector((state) => state.auth);

   

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axios.get(`${serverUrl}/enroll-course-student/${id}`, {
          headers: {
             'x-auth-token': accessToken,
          },
        });
        console.log("get specific user enrolled courses", response.data);
        setEnrolledCourses(response.data.enrolledCourses);
      } catch (err) {
        console.error('Error fetching enrolled courses:', err);
        setError('Failed to fetch courses. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    if (id && accessToken) fetchCourses();
  }, [id, accessToken]);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  return (
    <div className="text-center bg-slate-50 dark:bg-custum-black-body text-custom-orange dark:text-white min-h-screen w-full p-6">
      {/* <Helmet>
        <title>Enrolled Courses</title>
      </Helmet> */}
      <h1 className="text-2xl font-semibold mb-8">Your Enrolled Courses</h1>
      <div className="courses-container grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6">
        {enrolledCourses.length > 0 ? (
          enrolledCourses.map((course, index) => (
            <div
             key={course._id || `${course.courseId}-${index}`}
              className="course-card p-4 border rounded-lg shadow-md bg-white dark:bg-slate-800 border-gray-300 dark:border-slate-600"
            >
              <h3 className="text-lg font-bold mb-3">{course.title}</h3>
              <img
                src={course.thubline
 || "default-course-image.jpg"}
                alt={course.title}
                className="w-full h-32 object-cover rounded mb-4"
              />
              <p className="text-sm text-gray-700 dark:text-slate-300 mb-4">
                {course.description}
              </p>
              {course.enrollmentStatus.enrolled ? (
                course.enrollmentStatus.isExpired ? (
                  <div>
                    <p className="text-sm text-red-500 mb-2">
                      You cannot access this course, duration expired.
                    </p>
                    <button
                     onClick={() => window.open(`http://localhost:3000/courses/${course._id}`, '_blank')}
                      className="w-full py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
                    >
                      Repurchase Course
                    </button>
                  </div>
                ) : (
                  <div>
                    <button
                      onClick={() =>
                        navigate(`/verified-student/dashboard/course/${course._id}`)
                      }
                      className="w-full py-2 bg-custom-orange dark:bg-custum-active-dark text-white rounded-l bg-orange-600  transition"
                    >
                      Go To Your Course
                    </button>
                    {course.enrollmentStatus.expiryDate && (
                      <p className="text-sm text-gray-600 dark:text-slate-400 mt-2">
                        Expires on: {new Date(course.enrollmentStatus.expiryDate).toLocaleDateString()}
                        <br/> 
                         {/* {course.enrollmentStatus.expiryDate.toLocaleTimeString()} */}
                         {new Date(course.enrollmentStatus.expiryDate).toLocaleTimeString()}
                      </p>
                    )}
                  </div>
                )
              ) : (
                <p className="text-sm text-yellow-500">
                  {course.enrollmentStatus.message || "Course not available. Contact support."}
                </p>
              )}
            </div>
          ))
        ) : (
          <p className="text-lg">You have not enrolled in any courses yet.</p>
        )}
      </div>
    </div>
  );
};

export default EnrolledCourses;