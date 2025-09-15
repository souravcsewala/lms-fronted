import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from 'axios';
import { useSelector } from 'react-redux';
import { FaStar, FaStarHalfAlt, FaRegStar, FaUsers, FaClock, FaBook, FaArrowRight } from 'react-icons/fa';
import { serverUrl } from "../../global/server";

const MainDashboard = () => {
  const navigate = useNavigate();
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [featuredCourses, setFeaturedCourses] = useState([]);
  const [freeCourses, setFreeCourses] = useState([]);
  const [loadingEnrolled, setLoadingEnrolled] = useState(true);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [loadingFree, setLoadingFree] = useState(true);
  const [errorEnrolled, setErrorEnrolled] = useState(null);
  const [errorFeatured, setErrorFeatured] = useState(null);
  const [errorFree, setErrorFree] = useState(null);
  const [hoveredCourse, setHoveredCourse] = useState(null);

  const { id, accessToken } = useSelector((state) => state.auth);

  // Fetch enrolled courses
  useEffect(() => {
    const fetchEnrolledCourses = async () => {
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
        setErrorEnrolled('Failed to fetch enrolled courses. Please try again.');
      } finally {
        setLoadingEnrolled(false);
      }
    };

    if (id && accessToken) fetchEnrolledCourses();
  }, [id, accessToken]);

  // Fetch featured courses
  useEffect(() => {
    const fetchFeaturedCourses = async () => {
      try {
        const response = await axios.get(`${serverUrl}/course-list-fetures`, {
          headers: {
            'Content-Type': 'application/json',
          },
        });
        console.log("featured courses response", response);
        setFeaturedCourses(response.data.highPrefCourses);
      } catch (error) {
        console.error('Error fetching featured courses:', error);
        setErrorFeatured('Failed to fetch featured courses. Please try again.');
      } finally {
        setLoadingFeatured(false);
      }
    };

    fetchFeaturedCourses();
  }, []);

  // Fetch free courses
  useEffect(() => {
    const fetchFreeCourses = async () => {
      try {
        const response = await axios.get(`${serverUrl}/free-course-list`, {
          headers: {
            'Content-Type': 'application/json',
          },
        });
        console.log("free courses response", response);
        setFreeCourses(response.data.data);
      } catch (error) {
        console.error('Error fetching free courses:', error);
        setErrorFree('Failed to fetch free courses. Please try again.');
      } finally {
        setLoadingFree(false);
      }
    };

    fetchFreeCourses();
  }, []);

  // Function to render star ratings
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<FaStar key={`star-${i}`} className="text-yellow-400" />);
    }

    if (hasHalfStar) {
      stars.push(<FaStarHalfAlt key="half-star" className="text-yellow-400" />);
    }

    const remainingStars = 5 - stars.length;
    for (let i = 0; i < remainingStars; i++) {
      stars.push(<FaRegStar key={`empty-star-${i}`} className="text-yellow-400" />);
    }

    return stars;
  };

  return (
    <div className="bg-gray-50 dark:bg-custum-black-body min-h-screen w-full p-6">
      {/* Enrolled Courses Section */}
      <section className="mb-16">
        <h1 className="text-3xl font-bold text-center text-custom-orange dark:text-white mb-8">Your Enrolled Courses</h1>
        {loadingEnrolled ? (
          <div className="text-center text-gray-600 dark:text-gray-300">Loading...</div>
        ) : errorEnrolled ? (
          <div className="text-center text-red-500">{errorEnrolled}</div>
        ) : enrolledCourses.length === 0 ? (
          <p className="text-lg text-center text-gray-600 dark:text-gray-300">
            You have not enrolled in any courses yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {enrolledCourses.map((course, index) => (
              <div
                key={course._id || `${course.courseId}-${index}`}
                className="p-4 border rounded-lg shadow-md bg-white dark:bg-slate-800 border-gray-300 dark:border-slate-600"
              >
                {course.title ? (
                  <>
                    <h3 className="text-lg font-bold mb-3 text-gray-800 dark:text-white">{course.title}</h3>
                    <img
                      src={course.thubline || "default-course-image.jpg"}
                      alt={course.title || "Course"}
                      className="w-full h-32 object-cover rounded mb-4"
                    />
                    <p className="text-sm text-gray-700 dark:text-slate-300 mb-4">
                      {course.description || "No description available"}
                    </p>
                  </>
                ) : (
                  <h3 className="text-lg font-bold mb-3 text-gray-800 dark:text-white">Course Not Available</h3>
                )}
                {course.enrollmentStatus.enrolled ? (
                  course.enrollmentStatus.isExpired ? (
                    <div>
                      <p className="text-sm text-red-500 mb-2">You cannot access this course, duration expired.</p>
                      <button
                     onClick={() => window.open(`https://www.farzacademy.com/courses/${course.courseSlug}`, '_blank')}
                        className="w-full py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
                      >
                        Repurchase Course
                      </button>
                    </div>
                  ) : (
                    <div>
                      <button
                        onClick={() => navigate(`/verified-student/dashboard/course/${course._id || course.courseId}`)}
                        className="w-full py-2 bg-custom-orange text-white rounded-lg bg-blue-400 transition"
                      >
                        Go To Your Course
                      </button>
                      {course.enrollmentStatus.expiryDate && (
                        <p className="text-sm text-gray-600 dark:text-slate-400 mt-2">
                          Expires on: {new Date(course.enrollmentStatus.expiryDate).toLocaleDateString()} at{" "}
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
            ))}
          </div>
        )}
      </section>

      {/* Free Courses Section */}
      <section className="mb-16">
        <h1 className="text-3xl font-bold text-center text-custom-orange dark:text-white mb-8">Free Courses</h1>
        {loadingFree ? (
          <div className="text-center text-gray-600 dark:text-gray-300">Loading...</div>
        ) : errorFree ? (
          <div className="text-center text-red-500">{errorFree}</div>
        ) : freeCourses.length === 0 ? (
          <p className="text-lg text-center text-gray-600 dark:text-gray-300">
            No free courses available at the moment.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {freeCourses.map((course) => (
              <div
                key={course._id}
                className="p-4 border rounded-lg shadow-md bg-white dark:bg-slate-800 border-gray-300 dark:border-slate-600"
              >
                <h3 className="text-lg font-bold mb-3 text-gray-800 dark:text-white">{course.title}</h3>
                <img
                  src={course.thubline || "default-course-image.jpg"}
                  alt={course.title}
                  className="w-full h-32 object-cover rounded mb-4"
                />
                <p className="text-sm text-gray-700 dark:text-slate-300 mb-4">
                  {course.description || "No description available"}
                </p>
               <button
                        onClick={() => navigate(`/verified-student/dashboard/course/${course._id || course.courseId}`)}
                        className="w-full py-2 bg-custom-orange text-white rounded-lg bg-blue-400 transition"
                      >
                        Go To Your Course
                      </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Featured Courses Section */}
      <section className="py-16 px-4 lg:px-20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#022C53] mb-4">Featured Courses</h2>
            <div className="w-24 h-1 bg-[#1ba5af] mx-auto mb-6"></div>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Explore our most popular medical courses designed to help you excel in your career. Expert-led training with
              comprehensive study materials and practice tests.
            </p>
          </div>

          {loadingFeatured ? (
            <div className="text-center text-gray-600">Loading...</div>
          ) : errorFeatured ? (
            <div className="text-center text-red-500">{errorFeatured}</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-12">
              {featuredCourses.map((course) => (
                <div
                  key={course._id}
                  className="bg-white rounded-xl overflow-hidden shadow-lg transition-transform duration-300 hover:shadow-2xl relative"
                  onMouseEnter={() => setHoveredCourse(course._id)}
                  onMouseLeave={() => setHoveredCourse(null)}
                >
                  {course.preference && (
                    <div className="absolute top-4 right-4 bg-red-500 text-white text-sm font-bold py-1 px-3 rounded-full z-10">
                      Featured
                    </div>
                  )}
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={course.thubline}
                      alt={course.title}
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                    />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center mb-2">
                      {renderStars(4.8)}
                      <span className="text-gray-600 ml-2">4.8</span>
                    </div>
                    <h3 className="text-xl font-bold text-[#022C53] mb-2">{course.title}</h3>
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      <div className="flex items-center text-gray-500">
                        <FaUsers className="mr-2 text-[#1ba5af]" />
                        <span>{course.enrolledStudents?.length || 0} Students</span>
                      </div>
                      <div className="flex items-center text-gray-500">
                        <FaClock className="mr-2 text-[#1ba5af]" />
                        <span>{course.duration} {course.durationType}</span>
                      </div>
                      <div className="flex items-center text-gray-500">
                        <FaBook className="mr-2 text-[#1ba5af]" />
                        <span>{course.curriculum?.length || 43} Lessons</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <div>
                        <span className="text-[#022C53] font-bold text-xl">₹{course.price}</span>
                      </div>
                      <button
                        onClick={() => window.open(`https://www.farzacademy.com/courses/${course.courseSlug}`, '_blank')}
                        className="bg-[#1ba5af] text-white px-4 py-2 rounded-lg flex items-center transition-all duration-300 hover:bg-[#022C53] group"
                      >
                        Explore
                        <FaArrowRight className="ml-2 transform group-hover:translate-x-1 transition-transform duration-300" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <button
              onClick={() => window.open('https://www.farzacademy.com/courses/', '_blank')}
              className="relative inline-flex items-center justify-center px-8 py-4 overflow-hidden font-bold text-white rounded-lg group"
            >
              <span className="absolute w-full h-full bg-gradient-to-br from-[#1ba5af] to-[#022C53] group-hover:from-[#022C53] group-hover:to-[#1ba5af] transition-all duration-500"></span>
              <span className="relative flex items-center">
                View All Courses
                <FaArrowRight className="ml-2 group-hover:translate-x-1 transition-transform duration-300" />
              </span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default MainDashboard;