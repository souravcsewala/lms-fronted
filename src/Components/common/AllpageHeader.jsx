import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import { useSelector } from "react-redux";
import axios from "axios";
import { serverUrl } from "../../global/server";

const AllpageHeader = ({ courseId, backLink = `/verified-student/dashboard/course/${courseId}` }) => {
  const [courseTitle, setCourseTitle] = useState("Course Title");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { id, accessToken, fullName } = useSelector((state) => state.auth);

  useEffect(() => {
    const fetchCourseInfo = async () => {
      if (!courseId || !id || !accessToken) {
        setError("Missing required data for fetching course info");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await axios.get(
          `${serverUrl}/course-info/${courseId}/${id}`,
          {
            headers: {
            'x-auth-token': accessToken,
            },
          }
        );
        console.log("Header API Response:", response.data);
        setCourseTitle(response.data.courseName || "Course Title");
        setError(null);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch course info");
        setCourseTitle("Course Title");
      } finally {
        setLoading(false);
      }
    };

    fetchCourseInfo();
  }, [courseId, id, accessToken]);

  return (
    <div className="mb-8 bg-gradient-to-r from-blue-50 to-cyan-50 p-6 rounded-xl shadow-md border-l-4 border-blue-500 transform hover:scale-[1.01] transition-all duration-300">
      {loading ? (
        <div className="text-center">
          <p className="text-gray-600 animate-pulse">Loading header...</p>
        </div>
      ) : error ? (
        <div className="text-center">
          <p className="text-red-600">{error}</p>
        </div>
      ) : (
        <>
          <div className="flex items-center mb-4">
            <Link
              to={backLink}
              className="flex items-center text-blue-600 font-medium hover:text-blue-800 transition-colors group"
            >
              <FiArrowLeft className="mr-2 group-hover:-translate-x-1 transition-transform duration-300" />
              Back to overview
            </Link>
          </div>
          <h2 className="text-lg font-semibold text-blue-700">
            Hi! {fullName}, this is your
          </h2>
          <h1 className="text-2xl font-bold text-gray-900 mt-1">
            {courseTitle}
          </h1>
        </>
      )}
    </div>
  );
};

export default AllpageHeader;