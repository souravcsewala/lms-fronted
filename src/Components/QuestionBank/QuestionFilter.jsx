import React, { useState, useEffect } from 'react';
import { FiMail } from 'react-icons/fi';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { serverUrl } from '../../global/server';
import AllpageHeader from "../common/AllpageHeader";

const QuestionFilter = (props) => {
  const { courseId } = useParams();
  const { accessToken, id: userId } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState('ALL');
  const [familiarity, setFamiliarity] = useState('ALL');
  const [questionType, setQuestionType] = useState('ALL'); // New state for question type
  const [timedTest, setTimedTest] = useState('No');
  const [testDuration, setTestDuration] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const response = await axios.get(`${serverUrl}/student-get/subject/${courseId}`, {});
        console.log("subject response", response);
        setSubjects(Array.isArray(response.data.data) ? response.data.data : []);
        setError(null);
      } catch (error) {
        console.error('Error fetching subjects:', error);
        setSubjects([]);
        setError('Failed to load subjects. Please try again later.');
      }
    };
    if (courseId && accessToken) {
      fetchSubjects();
    }
  }, [courseId, accessToken]);

  const handleApplyFilter = async () => {
    try {
      const query = {
        courseId,
        userId,
        subjectId: selectedSubjectId === 'ALL' ? undefined : selectedSubjectId,
        familiarity,
        questionType: questionType === 'ALL' ? undefined : questionType, // Add question type to query
        timedTest: timedTest === 'Yes',
        testDuration: timedTest === 'Yes' ? testDuration : undefined,
      };
      const response = await axios.get(`${serverUrl}/student-question-bank-get/${courseId}`, {
        params: query,
      });
      console.log('Filtered questions:', response);

      console.log('Navigation State:', {
        questions: response.data.data || [],
        specialty: selectedSubjectId,
        familiarity,
        questionType, // Include question type in navigation state
        testDuration: timedTest === 'Yes' ? parseInt(testDuration) : null,
        userId,
        courseId,
        subjectId: selectedSubjectId === 'ALL' ? null : selectedSubjectId,
      });

      navigate('/show-questions', {
        state: {
          questions: response.data.data || [],
          specialty: selectedSubjectId,
          familiarity,
          questionType, // Pass question type to the next page
          testDuration: timedTest === 'Yes' ? parseInt(testDuration) : null,
          userId,
          courseId,
          subjectId: selectedSubjectId === 'ALL' ? null : selectedSubjectId,
        },
      });
      setError(null);
    } catch (error) {
      console.error('Error fetching questions:', error);
      setError('Failed to load questions. Please try again later.');
    }
  };

  return (
    <div className="py-6 md:py-10 pt-0 bg-gradient-to-b from-white to-blue-50 min-h-screen">
      <AllpageHeader courseId={courseId} />

      {error && (
        <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-8">
        <div className="md:w-2/3 bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-cyan-500 p-4">
            <h4 className="text-xl font-bold text-white flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                <path d="M5 4a1 1 0 00-1 1v2a1 1 0 001 1h10a1 1 0 001-1V5a1 1 0 00-1-1H5z" />
              </svg>
              Question Filter
            </h4>
            <p className="text-blue-100 text-sm mt-1">
              Customize your practice session with these filters
            </p>
          </div>

          <div className="p-6 space-y-6">
            <div className="space-y-2">
              <label className="block text-gray-700 font-medium">Subject</label>
              <div className="relative">
                <select
                  value={selectedSubjectId}
                  onChange={(e) => setSelectedSubjectId(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-500 transition-all duration-300"
                >
                  <option value="ALL">ALL</option>
                  {subjects.length > 0 ? (
                    subjects.map((subject) => (
                      <option key={subject._id} value={subject._id}>
                        {subject.moduleTitle}
                      </option>
                    ))
                  ) : (
                    <option disabled>No subjects available</option>
                  )}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-gray-700 font-medium">Question Type</label> {/* New filter */}
              <div className="relative">
                <select
                  value={questionType}
                  onChange={(e) => setQuestionType(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-500 transition-all duration-300"
                >
                  <option value="ALL">ALL</option>
                  <option value="TYPE_A">A Type</option>
                  <option value="TYPE_K">K Type</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-gray-700 font-medium">Familiarity</label>
              <div className="relative">
                <select
                  value={familiarity}
                  onChange={(e) => setFamiliarity(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-500 transition-all duration-300"
                >
                  <option value="ALL">ALL</option>
                  <option value="NEVER_SEEN">Questions I have never seen</option>
                  <option value="ANSWERED_INCORRECTLY">Questions I have answered incorrectly</option>
                  <option value="ANSWERED_CORRECTLY">Questions I have answered correctly</option>
                  <option value="SEEN_BEFORE">Questions I have seen before</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-gray-700 font-medium">Timed Test</label>
              <div className="relative">
                <select
                  value={timedTest}
                  onChange={(e) => {
                    setTimedTest(e.target.value);
                    if (e.target.value === 'No') setTestDuration('');
                  }}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-500 transition-all duration-300"
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
            </div>

            {timedTest === 'Yes' && (
              <div className="space-y-2">
                <label className="block text-gray-700 font-medium">Test Duration (minutes)</label>
                <input
                  type="number"
                  value={testDuration}
                  onChange={(e) => setTestDuration(e.target.value)}
                  min="1"
                  placeholder="Enter duration in minutes"
                  required
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-500 transition-all duration-300"
                />
              </div>
            )}

            <button
              onClick={handleApplyFilter}
              disabled={!courseId || !userId}
              className={`w-full py-3 px-4 mt-4 rounded-lg font-medium flex items-center justify-center transition-all duration-300 ${
                !courseId || !userId
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white shadow-md focus:outline-none focus:ring-2 focus:ring-blue-300'
              }`}
            >
              Apply Filter and Start Practice
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>

        <div className="md:w-1/3 space-y-6">
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl shadow-md border border-blue-100 overflow-hidden">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-blue-800 flex items-center">
                  <FiMail className="mr-2" />
                  Need Help?
                </h3>
              </div>
              <p className="text-blue-700 mb-6">
                Get in touch with our support team for any assistance
              </p>

              <div className="space-y-4">
                <div className="bg-white rounded-lg p-4 shadow-sm border border-blue-100 hover:shadow-md transition-all duration-300 transform hover:-translate-y-1">
                  <p className="text-gray-600 font-medium mb-1">Learning Support</p>
                  <a href="mailto:info@farzacademy.com" className="text-blue-600 font-bold text-sm flex items-center hover:text-blue-700 transition-colors">
                    <FiMail className="mr-2" />
                    info@farzacademy.com
                  </a>
                </div>

                <div className="bg-white rounded-lg p-4 shadow-sm border border-blue-100 hover:shadow-md transition-all duration-300 transform hover:-translate-y-1">
                  <p className="text-gray-600 font-medium mb-1">Technical Support</p>
                  <a href="mailto:tech-support@farzacademy.com" className="text-blue-600 font-bold text-sm flex items-center hover:text-blue-700 transition-colors">
                    <FiMail className="mr-2" />
                    tech-support@farzacademy.com
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestionFilter;