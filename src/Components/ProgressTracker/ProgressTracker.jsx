import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FiArrowLeft } from "react-icons/fi";
import { Link } from "react-router-dom";
import axios from "axios";
import { useSelector } from "react-redux";
import { serverUrl } from "../../global/server";
import AllpageHeader from "../common/AllpageHeader";
import {  useParams } from 'react-router-dom';

// Utility functions
const getAvgScore = (results) => {
  if (!results || results.length === 0) return "0.00";
  const total = results.reduce((acc, a) => acc + (a.correctAnswers / a.totalQuestions) * 100, 0);
  return (total / results.length).toFixed(2);
};

const getBestScore = (results) => {
  if (!results || results.length === 0) return "0.00";
  return Math.max(...results.map(a => (a.correctAnswers / a.totalQuestions) * 100)).toFixed(2);
};

const getLastAttemptDate = (results) => {
  if (!results || results.length === 0) return "-";
  const date = new Date(results[results.length - 1].createdAt);
  return date.toISOString().split('T')[0];
};

const getLastAttemptScore = (results) => {
  if (!results || results.length === 0) return "0.00";
  const last = results[results.length - 1];
  return ((last.correctAnswers / last.totalQuestions) * 100).toFixed(2);
};

const ProgressTracker = () => {
  const { accessToken, id: userId } = useSelector((state) => state.auth);
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
   const { courseId } = useParams();

  useEffect(() => {
    const fetchResults = async () => {
      setIsLoading(true);
      try {
        const response = await axios.get(`${serverUrl}/get-practice-set-result/${userId}/${courseId}`, {
        
        });
        setResults(response.data);
        setError(null);
      } catch (err) {
        console.error("Error fetching practice results:", err);
        setError(err.response?.data?.message || "Failed to load results");
      } finally {
        setIsLoading(false);
      }
    };

    if (userId && accessToken) {
      fetchResults();
    }
  }, [userId, accessToken]);

  const avgScore = getAvgScore(results);
  const bestScore = getBestScore(results);
  const totalAttempts = results.length;
  const lastScore = getLastAttemptScore(results);

  if (isLoading) {
    return <div className="p-10 text-center py-10">Loading...</div>;
  }

  if (error) {
    return <div className="p-10 text-center text-red-600">{error}</div>;
  }

  return (
    <div className="py-6 md py-10 pt-0 bg-gradient-to-b from-white to-blue-100 min-h-screen">
      <h1 className="text-3xl font-bold mb-10 mt-6 md mt-6 text-center">Progress Question Bank Dashboard</h1>

      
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
          Hello, Dr. Asif Iqbal! This is your
        </h2>
        <h1 className="text-2xl font-bold text-gray-900 mt-1">
          MRCP PART-II Prep Course
        </h1>
      </div> */}
       <AllpageHeader courseId={courseId}/>

      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10 max-w-5xl mx-auto mt-16"
      >
        <div className="bg-white shadow-md rounded-lg p-4 text-center">
          <p className="text-lg text-gray-500">Total Attempts</p>
          <p className="text-xl font-bold text-blue-600">{totalAttempts}</p>
        </div>
        <div className="bg-white shadow-md rounded-lg p-4 text-center">
          <p className="text-lg text-gray-500">Average Score</p>
          <p className="text-xl font-bold text-green-600">{avgScore}%</p>
        </div>
        <div className="bg-white shadow-md rounded-lg p-4 text-center">
          <p className="text-lg text-gray-500">Best Score</p>
          <p className="text-xl font-bold text-purple-600">{bestScore}%</p>
        </div>
        <div className="bg-white shadow-md rounded-lg p-4 text-center">
          <p className="text-lg text-gray-500">Last Attempt Score</p>
          <p className="text-xl font-bold text-yellow-600">{lastScore}%</p>
        </div>
      </motion.div>

      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white shadow-lg rounded-xl overflow-hidden max-w-6xl mx-auto"
      >
        <div className="bg-blue-600 text-white px-6 py-3 text-lg font-semibold">
          Attempt History
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-m text-left text-gray-700">
            <thead className="bg-gray-200">
              <tr>
                <th className="px-4 py-2 whitespace-nowrap text-center">Attempt No.</th>
                <th className="px-4 py-2 whitespace-nowrap text-center">Attempt Date</th>
                {/* <th className="px-4 py-2 whitespace-nowrap text-center">Time Taken</th> */}
                <th className="px-4 py-2 whitespace-nowrap text-center">Attempted</th>
                <th className="px-4 py-2 whitespace-nowrap text-center">Correct Answers</th>
                <th className="px-4 py-2 whitespace-nowrap text-center">Wrong Answers</th>
                <th className="px-4 py-2 whitespace-nowrap text-center">Score %</th>
              </tr>
            </thead>
            <tbody>
              {results.map((attempt, i) => {
                const score = ((attempt.correctAnswers / attempt.totalQuestions) * 100).toFixed(2);
                const hours = Math.floor(attempt.timeTaken / 3600);
                const minutes = Math.floor((attempt.timeTaken % 3600) / 60);
                const date = new Date(attempt.createdAt).toISOString().split('T')[0];
                return (
                  <motion.tr
                    key={attempt._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="border-b hover:bg-gray-100 transition-colors"
                  >
                    <td className="px-4 py-2 text-center">{i + 1}</td>
                    <td className="px-4 py-2 text-center">{date}</td>
                    {/* <td className="px-4 py-2 text-center">{hours}h {minutes}m</td> */}
                    <td className="px-4 py-2 text-center">{attempt.totalQuestions}</td>
                    <td className="px-4 py-2 text-center text-green-600">{attempt.correctAnswers}</td>
                    <td className="px-4 py-2 text-center text-red-600">{attempt.incorrectAnswers}</td>
                    <td className="px-4 py-2 text-center font-semibold">{score}%</td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};

export default ProgressTracker;