import React, { useState, useEffect } from "react";

import { FaRegClock, FaPlay, FaCheck } from "react-icons/fa";
import { FiCalendar, FiArrowLeft } from "react-icons/fi";
import axios from "axios";
import { Link, useParams } from 'react-router-dom';
import {serverUrl} from "../../global/server"
import AllpageHeader from "../common/AllpageHeader";
import { useSelector } from 'react-redux';
   


const AllLiveclasses = () => {
  const [activeTab, setActiveTab] = useState("upcoming");
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
const {courseId}=useParams() 
  
const { id, accessToken ,fullName} = useSelector((state) => state.auth);
  
  
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `${serverUrl}/fetch-live-class/${courseId}`,
          {
   
    headers: {
      'x-auth-token': accessToken
    }
  }
        );
        console.log("API Response:", response.data);
        setClasses(response.data.classes || []);
        setError(null);
      } catch (err) {
        setError("Failed to fetch classes. Please try again later.");
        console.error("Error fetching classes:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchClasses();
  }, [courseId]);

  const upcomingClasses = classes.filter(
    (cls) => cls.classType === "upcoming" && cls.status === "upcoming"
  );
  console.log("upcomingclasses",upcomingClasses)
  const completedClasses = classes.filter(
    (cls) => cls.classType === "upcoming" && cls.status === "completed"
  );

  const renderClasses = activeTab === "upcoming" ? upcomingClasses : completedClasses;

  return (
    <div className="py-6 md:py-10 pt-0 bg-gradient-to-b from-white to-blue-50 min-h-screen">
      {/* Page Header */}
      {/* <div className="mb-8 bg-gradient-to-r from-blue-50 to-cyan-50 p-6 rounded-xl shadow-md border-l-4 border-blue-500 transform hover:scale-[1.01] transition-all duration-300">
        <div className="flex items-center mb-4">
          <Link
            to="/"
            className="flex items-center text-blue-600 font-medium hover:text-blue-800 transition-colors group"
          >
            <FiArrowLeft className="mr-2 group-hover:-translate-x-1 transition-transform duration-300" />
            Back to overview
          </Link>
        </div>
        <h2 className="text-lg font-semibold text-blue-700">
          Hi! Dr. Asif Iqbal, this is your
        </h2>
        <h1 className="text-2xl font-bold text-gray-900 mt-1">
          MRCP PART-II Preparatory Course
        </h1>
      </div> */}

      <AllpageHeader courseId={courseId}/>

      {/* Main Content */}
      <div className="mb-10">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mr-3">
              <FaPlay className="text-blue-600 ml-1" />
            </div>
            Live Classes Schedule
          </h2>
          <div className="flex bg-white rounded-full shadow-md p-1">
            <button
              className={`px-6 py-2 rounded-full font-medium transition-all duration-300 ${
                activeTab === "upcoming"
                  ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-md"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
              onClick={() => setActiveTab("upcoming")}
            >
              Upcoming
            </button>
            <button
              className={`px-6 py-2 rounded-full font-medium transition-all duration-300 ${
                activeTab === "completed"
                  ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-md"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
              onClick={() => setActiveTab("completed")}
            >
              Completed
            </button>
          </div>
        </div>

        {/* Class status summary */}
        {loading ? (
          <div className="bg-white p-8 rounded-xl shadow-md text-center">
            <div className="w-20 h-20 mx-auto bg-blue-100 rounded-full flex items-center justify-center mb-4 animate-pulse">
              <FaRegClock className="text-blue-500 text-3xl" />
            </div>
            <p className="text-gray-600">Loading classes...</p>
          </div>
        ) : error ? (
          <div className="bg-white p-8 rounded-xl shadow-md text-center">
            <div className="w-20 h-20 mx-auto bg-red-100 rounded-full flex items-center justify-center mb-4">
              <FaRegClock className="text-red-500 text-3xl" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Error</h3>
            <p className="text-gray-600">{error}</p>
          </div>
        ) : (
          <>
            <div className="bg-white p-4 rounded-xl shadow-md mb-8 border border-gray-100">
              <div className="flex flex-wrap items-center">
                <div className="flex items-center mr-8 py-2">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                    <span className="text-blue-600 font-bold">
                      {activeTab === "upcoming" ? upcomingClasses.length : completedClasses.length}
                    </span>
                  </div>
                  <span className="text-gray-700 font-medium">
                    {activeTab === "upcoming" ? "Upcoming Classes" : "Completed Classes"}
                  </span>
                </div>
              </div>
            </div>

            {/* Live Classes Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {renderClasses.map((liveClass) => (
                <div
                  key={liveClass._id}
                  className="bg-white rounded-xl border border-gray-100 shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden group"
                >
                  <div className="h-2 bg-gradient-to-r from-blue-500 to-cyan-500"></div>
                  <div className="p-6">
                    <h3 className="font-bold text-xl text-gray-800 mb-4">
                      {liveClass.title || `Class on ${new Date(liveClass.date).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}`}
                    </h3>
                    <div className="space-y-3 mb-4">
                      <div className="flex items-center text-gray-600">
                        <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center mr-3">
                          <FiCalendar className="text-blue-500" />
                        </div>
                        <span>
                          {new Date(liveClass.date).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                      <div className="flex items-center text-gray-600">
                        <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center mr-3">
                          <FaRegClock className="text-blue-500" />
                        </div>
                        <span>{liveClass.time}</span>
                      </div>
                    </div>
                    <div className="flex justify-end mt-4">
                      {activeTab === "upcoming" ? (
                        <a
                          href={liveClass.classJoinLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-5 py-2.5 bg-white text-blue-600 font-medium rounded-lg border-2 border-blue-500 hover:bg-blue-50 transition-colors duration-300 flex items-center group-hover:scale-105"
                        >
                          Join Class
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform duration-300"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </a>
                      ) : (
                        <button
                          className="px-5 py-2.5 bg-white text-gray-600 font-medium rounded-lg border-2 border-gray-300 hover:bg-gray-50 transition-colors duration-300 flex items-center"
                        >
                          <FaCheck className="mr-2 text-green-500" />
                          Completed
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* No classes message */}
            {renderClasses.length === 0 && (
              <div className="bg-white p-8 rounded-xl shadow-md text-center">
                <div className="w-20 h-20 mx-auto bg-blue-100 rounded-full flex items-center justify-center mb-4">
                  <FaRegClock className="text-blue-500 text-3xl" />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">No classes found</h3>
                <p className="text-gray-600">
                  {activeTab === "upcoming"
                    ? "You don't have any upcoming classes scheduled yet."
                    : "You haven't completed any classes yet."}
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AllLiveclasses;