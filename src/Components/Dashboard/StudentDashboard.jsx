import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import mockExamIcon from "../../assets/Icons/mock-exam.png";
import questionBankIcon from "../../assets/Icons/question-bank.png";
import pastPaperIcon from "../../assets/Icons/past-paper.png";
import topicLecturesIcon from "../../assets/Icons/topic-lectures.png";
import liveLecturesIcon from "../../assets/Icons/live-lectures.png";
import studyMaterialIcon from "../../assets/Icons/study-material.png";
import { FiHelpCircle } from "react-icons/fi";
import { useSelector } from 'react-redux';
import { serverUrl } from "../../global/server";
import { useParams } from 'react-router-dom';

const StudentDashboard = () => {
  const totalQuestions = 500;
  const practicedQuestions = 125;
  const [progress, setProgress] = useState(0);
  const [mockSummary, setMockSummary] = useState({ totalAttempts: 0, lastScore: "0.00" });
  const [practiceSummary, setPracticeSummary] = useState({ totalAttempts: 0, lastScore: "0.00" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [practiceLoading, setPracticeLoading] = useState(true);
  const [practiceError, setPracticeError] = useState(null);
  const [liveClassesCount, setLiveClassesCount] = useState(0);
  const [notesCount, setNotesCount] = useState(0);
  const [liveClassesLoading, setLiveClassesLoading] = useState(true);
  const [notesLoading, setNotesLoading] = useState(true);
  const [liveClassesError, setLiveClassesError] = useState(null);
  const [notesError, setNotesError] = useState(null);
  const [courseInfo, setCourseInfo] = useState({ courseName: '', courseDeadline: '', courseId: '' });
  const [courseInfoLoading, setCourseInfoLoading] = useState(true);
  const [courseInfoError, setCourseInfoError] = useState(null);

  const { id, accessToken, fullName } = useSelector((state) => state.auth);
  console.log(" fullName", fullName);
  const { courseId } = useParams();

  useEffect(() => {
    const fetchCourseInfo = async () => {
      try {
        const response = await axios.get(
          `${serverUrl}/course-info/${courseId}/${id}`,
          {
            headers: {
              'x-auth-token': accessToken
            },
          }
        );
        setCourseInfo({
          courseName: response.data.courseName,
          courseDeadline: new Date(response.data.courseDeadline).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
          }).split('/').join('-'),
          courseId: response.data.courseId,
          isFree: response.data.isFree
        });
        setCourseInfoLoading(false);
      } catch (err) {
        setCourseInfoError(err.response?.data?.message || "Failed to fetch course info");
        setCourseInfoLoading(false);
      }
    };

    const fetchMockResults = async () => {
      try {
        const response = await axios.get(
          `${serverUrl}/get-mock-result/${id}/${courseId}`,
          {
            headers: {
              'x-auth-token': accessToken
            },
          }
        );
        const mockResults = response.data;
        const totalAttempts = mockResults.length;
        let lastScore = "0.00";
        if (mockResults.length > 0) {
          const lastResult = mockResults[0];
          lastScore = ((lastResult.correctAnswers / lastResult.totalQuestions) * 100).toFixed(2);
        }
        setMockSummary({ totalAttempts, lastScore });
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch mock results");
        setLoading(false);
      }
    };

    const fetchPracticeSetResult = async () => {
      try {
        const response = await axios.get(
          `${serverUrl}/get-practice-set-result/${id}/${courseId}`,
          {
            headers: {
              'x-auth-token': accessToken
            },
          }
        );
        const practiceResults = response.data;
        const totalAttempts = practiceResults.length;
        let lastScore = "0.00";
        if (practiceResults.length > 0) {
          const lastResult = practiceResults[0];
          lastScore = ((lastResult.correctAnswers / lastResult.totalQuestions) * 100).toFixed(2);
        }
        setPracticeSummary({ totalAttempts, lastScore });
        setProgress((practicedQuestions / totalQuestions) * 100);
        setPracticeLoading(false);
      } catch (err) {
        setPracticeError(err.response?.data?.message || "Failed to fetch practice results");
        setPracticeLoading(false);
        console.log(err)
      }
    };

    const fetchLiveClasses = async () => {
      try {
        const response = await axios.get(
          `${serverUrl}/fetch-live-class-count/${courseId}`,
          {
            headers: {
              'x-auth-token': accessToken
            },
          }
        );
        setLiveClassesCount(response.data.classes.length);
        setLiveClassesLoading(false);
      } catch (err) {
        setLiveClassesError(err.response?.data?.message || "Failed to fetch live classes");
        console.log(err.response?.data?.message)
        setLiveClassesLoading(false);
      }
    };

    const fetchNotes = async () => {
      try {
        const response = await axios.get(
          `${serverUrl}/get-note/${courseId}`,
          {
            headers: {
              'x-auth-token': accessToken
            },
          }
        );
        setNotesCount(response.data.total);
        setNotesLoading(false);
      } catch (err) {
        setNotesError(err.response?.data?.message || "Failed to fetch notes");
        setNotesLoading(false);
      }
    };

    fetchCourseInfo();
    fetchMockResults();
    fetchPracticeSetResult();
    fetchLiveClasses();
    fetchNotes();
  }, [id, courseId, accessToken]);

  return (
    <div className="py-6 md:py-10 pt-0 bg-gradient-to-b from-white to-blue-50 min-h-screen">
       <header className="mb-8 bg-gradient-to-r from-blue-50 to-cyan-50 p-6 rounded-xl shadow-md border-l-4 border-blue-500 transform hover:scale-[1.01] transition-all duration-300 flex items-start justify-between">
        <div>
          <h2 className="text-lg font-semibold text-blue-700">Welcome {fullName}</h2>
          {courseInfoLoading ? (
            <p>Loading course info...</p>
          ) : courseInfoError ? (
            <p className="text-red-600">{courseInfoError}</p>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-gray-900 mt-1">
                {courseInfo.courseName}
              </h1>
              <p className="text-gray-600 mt-2 flex items-center">
                <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                {courseInfo.isFree ? 'Free Course - Lifetime Access' : `Course deadline: ${courseInfo.courseDeadline}`}
              </p>
            </>
          )}
        </div>
        <Link to="/help-desk">
          <button className="bg-blue-500 text-white text-lg font-bold px-4 py-3 rounded-md hover:bg-blue-800 transition mt-7 hover:cursor-pointer flex items-center gap-2">
            Helpdesk
            <FiHelpCircle className="text-white" />
          </button>
        </Link>
      </header>

      <div className="flex flex-col md:flex-row gap-6">
        <div className="md:w-2/3 space-y-8">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-gradient-to-br from-white to-blue-50 p-5 rounded-xl shadow-lg border border-blue-100 hover:shadow-xl transition-all duration-300">
              <div className="flex justify-between items-center">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-bold text-gray-800 text-lg">Your Question Bank Progress</h3>
                    <span className="inline-block bg-blue-100 text-blue-700 font-bold text-base rounded-full px-3 py-1 align-middle border border-blue-200">{practiceLoading ? "..." : practiceError ? "N/A" : practiceSummary.lastScore}%</span>
                  </div>
                  {practiceLoading ? (
                    <p className="text-sm text-gray-600 mt-1">Loading...</p>
                  ) : practiceError ? (
                    <p className="text-sm text-red-600 mt-1">{practiceError}</p>
                  ) : (
                    <>
                      <p className="text-sm text-gray-600 mt-1">
                        Attempts: <span className="font-medium">{practiceSummary.totalAttempts} {practiceSummary.totalAttempts === 1 ? "time" : "times"}</span>
                      </p>
                      <p className="text-blue-600 text-sm font-semibold mt-1 flex items-center">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4 w-4 mr-1"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z"
                            clipRule="evenodd"
                          />
                        </svg>
                        Keep going!
                      </p>
                    </>
                  )}
                  <Link to={`/progress-tracker/${courseId}`}>
                    <button className="mt-4 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-medium hover:from-blue-600 hover:to-cyan-600 hover:cursor-pointer focus:ring-2 focus:ring-blue-300 focus:outline-none transition-all duration-300 shadow-md">
                      View Complete Result
                    </button>
                  </Link>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-white to-emerald-50 p-5 rounded-xl shadow-lg border border-emerald-100 hover:shadow-xl transition-all duration-300">
              <div className="flex justify-between items-center">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-bold text-gray-800 text-lg">Mock Exam Score</h3>
                    <span className="inline-block bg-emerald-100 text-emerald-700 font-bold text-base rounded-full px-3 py-1 align-middle border border-emerald-200">{loading ? "..." : error ? "N/A" : mockSummary.lastScore}%</span>
                  </div>
                  {loading ? (
                    <p className="text-sm text-gray-600 mt-1">Loading...</p>
                  ) : error ? (
                    <p className="text-sm text-red- terciary-600">{error}</p>
                  ) : (
                    <>
                      <p className="text-sm text-gray-600 mt-1">
                        Attempts: <span className="font-medium">{mockSummary.totalAttempts} {mockSummary.totalAttempts === 1 ? "time" : "times"}</span>
                      </p>
                      <p className="text-emerald-600 text-sm font-semibold mt-1 flex items-center">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4 w-4 mr-1"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z"
                            clipRule="evenodd"
                          />
                        </svg>
                        Keep going!
                      </p>
                    </>
                  )}
                  <Link to={`/mock-exam-score/${courseId}`}>
                    <button className="mt-4 px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-green-500 text-white font-medium hover:from-emerald-600 hover:to-green-600 hover:cursor-pointer focus:ring-2 focus:ring-emerald-300 focus:outline-none transition-all duration-300 shadow-md">
                      View Complete Result
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 shadow-lg rounded-xl border border-gray-100 hover:shadow-xl transition-all duration-300">
            <h3 className="text-xl font-bold text-center text-gray-800 mb-6 flex items-center justify-center">
              <span className="bg-blue-100 text-blue-700 rounded-lg px-3 py-1 mr-2">Test Me</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 text-blue-500"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                <path
                  fillRule="evenodd"
                  d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2 2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z"
                  clipRule="evenodd"
                />
              </svg>
            </h3>
            <div className="grid grid-cols-3 gap-5">
              {[
                { img: mockExamIcon, label: "Mock Exam", path: `/mock-exam/${courseId}`, color: "blue" },
                { img: questionBankIcon, label: "Question Bank", path: `/question-bank/${courseId}`, color: "purple" },
                { img: pastPaperIcon, label: "Past Paper", path: `/past-paper/${courseId}`, color: "teal" },
              ].map((item, index) => (
                <Link
                  key={index}
                  to={item.path}
                  className={`bg-white hover:bg-${item.color}-50 shadow-md hover:shadow-lg rounded-xl border border-gray-200 hover:border-${item.color}-300 p-5 transition-all duration-300 transform hover:-translate-y-1 flex flex-col items-center justify-center group`}
                >
                  <div
                    className={`w-16 h-16 rounded-full bg-${item.color}-100 p-3 mb-3 flex items-center justify-center group-hover:bg-${item.color}-200 transition-colors duration-300`}
                  >
                    <img src={item.img} alt={item.label} className="w-10 h-10" />
                  </div>
                  <p
                    className={`text-gray-700 font-medium group-hover:text-${item.color}-700 transition-colors duration-300`}
                  >
                    {item.label}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 shadow-lg rounded-xl border border-gray-100 hover:shadow-xl transition-all duration-300">
            <h3 className="text-xl font-bold text-center text-gray-800 mb-6 flex items-center justify-center">
              <span className="bg-purple-100 text-purple-700 rounded-lg px-3 py-1 mr-2">Teach Me</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 text-purple-500"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
              </svg>
            </h3>
            <div className="grid grid-cols-3 gap-5">
              {[
                { img: topicLecturesIcon, label: "Topic Lectures", path: `/topic-lectures/${courseId}`, color: "indigo" },
                { img: liveLecturesIcon, label: " Recorded Lectures", path: `/live-record/${courseId}`, color: "pink" },
                { img: studyMaterialIcon, label: "Study Material", path: `/study-materials/${courseId}`, color: "amber" },
              ].map((item, index) => (
                <Link
                  key={index}
                  to={item.path}
                  className={`bg-white hover:bg-${item.color}-50 shadow-md hover:shadow-lg rounded-xl border border-gray-200 hover:border-${item.color}-300 p-5 transition-all duration-300 transform hover:-translate-y-1 flex flex-col items-center justify-center group`}
                >
                  <div
                    className={`w-16 h-16 rounded-full bg-${item.color}-100 p-3 mb-3 flex items-center justify-center group-hover:bg-${item.color}-200 transition-colors duration-300`}
                  >
                    <img src={item.img} alt={item.label} className="w-10 h-10" />
                  </div>
                  <p
                    className={`text-gray-700 font-medium group-hover:text-${item.color}-700 transition-colors duration-300`}
                  >
                    {item.label}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="md:w-1/3 space-y-8">
          <div className="bg-gradient-to-br from-cyan-50 to-blue-100 p-6 rounded-xl shadow-lg border border-blue-200 hover:shadow-xl transition-all duration-300">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-blue-800 flex items-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-2"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                    clipRule="evenodd"
                  />
                </svg>
                Live Classes
              </h3>
              <Link to={`/all-live-classes/${courseId}`} className="text-blue-600 text-sm font-bold hover:underline flex items-center">
                View all
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 ml-1"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </Link>
            </div>
            <p className="text-sm text-blue-700 mt-2 flex items-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 mr-1"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2 2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
                  clipRule="evenodd"
                />
              </svg>
              {liveClassesLoading ? (
                "Loading..."
              ) : liveClassesError ? (
                <span className="text-red-600">{liveClassesError}</span>
              ) : (
                `You have ${liveClassesCount} live classes available`
              )}
            </p>
          </div>

          <div className="bg-gradient-to-br from-amber-50 to-yellow-100 p-6 rounded-xl shadow-lg border border-amber-200 hover:shadow-xl transition-all duration-300">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-amber-800 flex items-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-2"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
                </svg>
                Library Room
              </h3>
              <Link
                to={`/library-room/${courseId}`}
                className="text-amber-600 text-sm font-bold hover:underline flex items-center"
              >
                View all
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 ml-1"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </Link>
            </div>
            <p className="text-sm text-amber-700 mt-2 flex items-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 mr-1"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2 2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
                  clipRule="evenodd"
                />
              </svg>
              {notesLoading ? (
                "Loading..."
              ) : notesError ? (
                <span className="text-red-600">{notesError}</span>
              ) : (
                `You have ${notesCount} notes available till now`
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;