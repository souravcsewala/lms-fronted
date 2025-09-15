import React, { useState, useEffect, useRef, useMemo } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { serverUrl } from '../../global/server';

const DEFAULT_DURATION_SECONDS = 3 * 60 * 60;

const Mock = () => {
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [skipped, setSkipped] = useState([]);
  const [isReviewing, setIsReviewing] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [mockTestInfo, setMockTestInfo] = useState(null);
  const [isSavingAndLeaving, setIsSavingAndLeaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const timerRef = useRef(null);
  const { accessToken, id } = useSelector((state) => state.auth);
  const { courseId, mockId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;
    if (isSavingAndLeaving) return;

    const fetchTestState = async () => {
      console.log('Fetching test state with params:', { id, mockId, courseId, accessToken });
      setIsLoading(true);
      try {
        const response = await axios.get(
          `${serverUrl}/get-from-track/${id}/${mockId}`,
          {
            headers: {
              'x-auth-token': accessToken,
            },
          }
        );
        console.log('Test state fetched:', response.data);
        if (isMounted) {
          const { answers, skipped, timeTaken, questions, mockTestInfo } = response.data;
          setAnswers(answers || {});
          setSkipped(skipped || []);
          setSecondsLeft((mockTestInfo?.duration * 60 || DEFAULT_DURATION_SECONDS) - timeTaken);
          setQuestions(questions || []);
          setMockTestInfo(mockTestInfo);
          setIsLoading(false);
        }
      } catch (error) {
        console.error('Error fetching test state:', {
          status: error.response?.status,
          data: error.response?.data,
          message: error.message,
          url: `${serverUrl}/get-from-track/${id}/${mockId}`,
        });
        if (error.response?.status === 404) {
          try {
            console.log('Falling back to fetch questions:', { courseId, mockId });
            const response = await axios.get(
              `${serverUrl}/get-question/${courseId}/${mockId}`,
              {
                headers: {
                  'x-auth-token': accessToken,
                },
              }
            );
            console.log('Fallback response:', response.data);
            if (isMounted) {
              console.log('Setting state with:', {
                questions: response.data.questions,
                mockTestInfo: response.data.mockTestInfo,
                duration: response.data.mockTestInfo?.duration,
              });
              setQuestions(response.data.questions || []);
              setMockTestInfo(response.data.mockTestInfo || null);
              setSecondsLeft((response.data.mockTestInfo?.duration * 60) || DEFAULT_DURATION_SECONDS);
              setAnswers({});
              setSkipped([]);
              setIsLoading(false);
            }
          } catch (err) {
            console.error('Error fetching questions:', {
              status: err.response?.status,
              data: err.response?.data,
              message: err.message,
              url: `${serverUrl}/get-question/${courseId}/${mockId}`,
            });
            if (isMounted) {
              alert('Failed to load questions. Please try again.');
              setIsLoading(false);
              navigate('/error');
            }
          }
        } else {
          console.error('Error fetching test state:', error);
          if (isMounted) {
            alert('Failed to load test state');
            setIsLoading(false);
            navigate('/error');
          }
        }
      }
    };

    fetchTestState();

    return () => {
      isMounted = false;
    };
  }, [id, mockId, isSavingAndLeaving, accessToken, courseId]);

  useEffect(() => {
    if (questions.length === 0 || secondsLeft <= 0) return;
    timerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setIsReviewing(true);
          saveResultsToDatabase();
          deleteTrackingFromDatabase();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [questions, secondsLeft]);

  const handleSaveAndLeave = async () => {
    console.log('Starting handleSaveAndLeaving');
    setIsLoading(true);
    setIsSavingAndLeaving(true);
    const timeTaken = (mockTestInfo?.duration * 60 || DEFAULT_DURATION_SECONDS) - secondsLeft;
    try {
      await axios.post(
        `${serverUrl}/save-track/${id}/${mockId}`,
        {
          userId: id,
          mockTestId: mockId,
          answers,
          skipped,
          timeTaken,
          randomizedQuestions: questions.map((q) => q.id),
        },
        {
          headers: {
            'x-auth-token': accessToken,
          },
        }
      );
      alert('Test state saved successfully!');
      window.close();
    } catch (error) {
      console.error('Error saving test state:', error);
      alert('Failed to save test state');
      setIsSavingAndLeaving(false);
    } finally {
      setIsLoading(false);
    }
  };

  const saveResultsToDatabase = async () => {
    const timeTaken = (mockTestInfo?.duration * 60 || DEFAULT_DURATION_SECONDS) - secondsLeft;
    const totalQuestions = questions.length;
    const answered = Object.keys(answers).length;
    const correctAnswers = Object.keys(answers).filter((id) => {
      const question = questions.find((q) => q.id === id);
      if (!question) return false;
      if (question.questionType === 'TYPE_A') {
        const correctOptionIndex = question.options.findIndex(
          (opt, idx) => question.correctAnswers.some((ca) => ca.optionId.toLowerCase() === String.fromCharCode(65 + idx).toLowerCase() && ca.isCorrect)
        );
        return answers[id] === correctOptionIndex;
      } else if (question.questionType === 'TYPE_K') {
        const userSelections = answers[id] || {};
        const correctOptionIds = question.correctAnswers.filter((ca) => ca.isCorrect).map((ca) => ca.optionId.toUpperCase());
        const userCorrectSelections = Object.keys(userSelections)
          .filter((idx) => userSelections[idx] === true)
          .map((idx) => String.fromCharCode(65 + parseInt(idx)).toUpperCase());
        return userCorrectSelections.length === correctOptionIds.length &&
               userCorrectSelections.every((id) => correctOptionIds.includes(id)) &&
               Object.keys(userSelections).every(
                 (idx) => userSelections[idx] === (correctOptionIds.includes(String.fromCharCode(65 + parseInt(idx)).toUpperCase()))
               );
      }
      return false;
    }).length;
    const incorrectAnswers = answered - correctAnswers;

    try {
      await axios.post(
        `${serverUrl}/save-mock-result/${id}/${mockId}/${courseId}`,
        {
          userId: id,
          mockId,
          timeTaken,
          skippedQuestions: skipped.length,
          totalQuestions,
          answered,
          correctAnswers,
          incorrectAnswers,
        },
        {
          headers: {
            'x-auth-token': accessToken,
          },
        }
      );
      alert('Mock results saved successfully!');
    } catch (error) {
      console.error('Error saving mock results:', error);
      alert('Failed to save mock results');
    }
  };

  const deleteTrackingFromDatabase = async () => {
    try {
      await axios.delete(`${serverUrl}/delete-track/${id}/${mockId}`, {
        headers: {
          'x-auth-token': accessToken,
        },
      });
      console.log('Tracking data deleted successfully');
    } catch (error) {
      console.error('Error deleting tracking data:', error);
      alert('Failed to delete tracking data');
    }
  };

  const formatTime = (secs) => {
    const h = Math.floor(secs / 3600).toString().padStart(2, '0');
    const m = Math.floor((secs % 3600) / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const timeTaken = (mockTestInfo?.duration * 60 || DEFAULT_DURATION_SECONDS) - secondsLeft;

  const handleAnswer = (index, value) => {
    const currentId = questions[currentQIndex].id;
    if (questions[currentQIndex].questionType === 'TYPE_A') {
      if (answers[currentId] === index) {
        const newAnswers = { ...answers };
        delete newAnswers[currentId];
        setAnswers(newAnswers);
      } else {
        setAnswers({ ...answers, [currentId]: index });
        if (skipped.includes(currentId)) {
          setSkipped(skipped.filter((id) => id !== currentId));
        }
      }
    } else if (questions[currentQIndex].questionType === 'TYPE_K') {
      const currentSelections = answers[currentId] || {};
      setAnswers({
        ...answers,
        [currentId]: {
          ...currentSelections,
          [index]: value,
        },
      });
      if (skipped.includes(currentId)) {
        setSkipped(skipped.filter((id) => id !== currentId));
      }
    }
  };

  const skipQuestion = () => {
    const currentId = questions[currentQIndex].id;
    if (!skipped.includes(currentId)) {
      setSkipped([...skipped, currentId]);
    }
    goToNext();
  };

  const goToNext = () => {
    if (currentQIndex < questions.length - 1) {
      setCurrentQIndex(currentQIndex + 1);
    }
  };

  const goToPrevious = () => {
    if (currentQIndex > 0) {
      setCurrentQIndex(currentQIndex - 1);
    }
  };

  const goToQuestion = (index) => {
    setCurrentQIndex(index);
    setShowSidebar(false);
  };

  const handleFinalSubmit = async () => {
    setIsLoading(true);
    setIsReviewing(true);
    clearInterval(timerRef.current);
    try {
      await saveResultsToDatabase();
      await deleteTrackingFromDatabase();
    } catch (error) {
      console.error('Error in final submit:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const answerKey = useMemo(() => {
    const key = {};
    questions.forEach((q) => {
      if (q.questionType === 'TYPE_A') {
        const correctIndex = q.options.findIndex(
          (opt, idx) => q.correctAnswers.some((ca) => ca.optionId.toLowerCase() === String.fromCharCode(65 + idx).toLowerCase() && ca.isCorrect)
        );
        key[q.id] = correctIndex;
      } else if (q.questionType === 'TYPE_K') {
        key[q.id] = q.correctAnswers.reduce((acc, ca, idx) => {
          acc[idx] = ca.isCorrect;
          return acc;
        }, {});
      }
    });
    return key;
  }, [questions]);

  if (questions.length === 0) {
    return <div>Loading questions...</div>;
  }

  const currentQuestion = questions[currentQIndex];

  return (
    <div className="max-w-6xl mx-auto p-4 font-sans">
      {!isReviewing ? (
        <>
          <header className="flex justify-center bg-sky-200 pt-3 rounded-2xl items-center border-b border-gray-500 pb-2 relative">
            <div className="text-center">
              <h1 className="text-xl font-semibold">
                {mockTestInfo?.title || 'Mock Exam'}
              </h1>
              <p className="text-sm text-gray-600">
                Time Left: <span className="font-mono">{formatTime(secondsLeft)}</span>
              </p>
            </div>
            <button
              className="md:hidden ml-10 top-4 left-4 z-50 p-2 text-white bg-blue-600 rounded"
              onClick={() => setShowSidebar(true)}
            >
              ☰
            </button>
          </header>

          <div className="flex mt-6">
            <div className="md:w-3/4 w-full pr-4">
              <div className="text-xs mb-4">
                <p className="font-semibold text-lg">
                  Q{currentQIndex + 1}.{' '}
                  <span dangerouslySetInnerHTML={{ __html: currentQuestion.text }} />
                  <span className="text-sm text-gray-500 ml-2">Type: {currentQuestion.questionType}</span>
                </p>
                {currentQuestion.mock_image?.url && (
                  <div className="mt-4">
                    <img
                      src={currentQuestion.mock_image.url}
                      alt="Question"
                      className="max-w-xs rounded"
                    />
                  </div>
                )}
                {currentQuestion.video?.url && (
                  <div className="mt-4">
                    <a
                      href={currentQuestion.video.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                    >
                      Watch Video
                    </a>
                  </div>
                )}
              </div>
              <div className="mt-2 space-y-4">
                {currentQuestion.options.map((option, idx) => {
                  const optionId = String.fromCharCode(65 + idx).toUpperCase();
                  if (currentQuestion.questionType === 'TYPE_A') {
                    const selected = answers[currentQuestion.id] === idx;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleAnswer(idx)}
                        className={`w-full text-left p-2 border rounded-lg hover:bg-sky-200 ${
                          selected ? 'bg-blue-500 text-white border-blue-600' : 'border-gray-400'
                        }`}
                        disabled={isLoading}
                      >
                        {optionId}. {option}
                      </button>
                    );
                  } else if (currentQuestion.questionType === 'TYPE_K') {
                    const isSelectedTrue = answers[currentQuestion.id]?.[idx] === true;
                    const isSelectedFalse = answers[currentQuestion.id]?.[idx] === false;
                    return (
                      <div
                        key={idx}
                        className={`border border-blue-300 p-3 rounded hover:bg-blue-50 ${
                          isLoading ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                      >
                        <div className="flex items-center">
                          <span className="mr-4">{`${optionId}. ${option}`}</span>
                          <label className="mr-4">
                            <input
                              type="checkbox"
                              checked={isSelectedTrue}
                              onChange={() => handleAnswer(idx, true)}
                              disabled={isLoading}
                              className="mr-1"
                            /> True
                          </label>
                          <label>
                            <input
                              type="checkbox"
                              checked={isSelectedFalse}
                              onChange={() => handleAnswer(idx, false)}
                              disabled={isLoading}
                              className="mr-1"
                            /> False
                          </label>
                        </div>
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
              <div className="flex mt-6 justify-center gap-4 flex-wrap">
                <button
                  className={`bg-blue-600 text-white px-4 py-2 rounded ${currentQIndex === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                  onClick={goToPrevious}
                  disabled={currentQIndex === 0 || isLoading}
                >
                  Previous
                </button>
                <button
                  className="bg-green-700 text-white px-4 py-2 rounded"
                  onClick={() => {
                    const currentId = questions[currentQIndex].id;
                    if (answers[currentId] === undefined && !skipped.includes(currentId)) {
                      setSkipped([...skipped, currentId]);
                    }
                    goToNext();
                  }}
                  disabled={currentQIndex === questions.length - 1 || isLoading}
                >
                  Next Question
                </button>
                <button
                  className="bg-yellow-500 text-white px-4 py-2 rounded"
                  onClick={skipQuestion}
                  disabled={isLoading}
                >
                  Skip
                </button>
                <button
                  className={`bg-blue-900 text-white px-4 py-2 rounded ${secondsLeft <= 0 || isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                  onClick={handleFinalSubmit}
                  disabled={secondsLeft <= 0 || isLoading}
                >
                  {isLoading ? 'Submitting...' : 'Final Submit'}
                </button>
                <button
                  className="bg-red-600 text-white px-4 py-2 rounded"
                  onClick={handleSaveAndLeave}
                  disabled={isLoading}
                >
                  {isLoading ? 'Saving...' : 'Save & Leave'}
                </button>
              </div>
            </div>

            <div
              className={`fixed top-0 md:pt-10 pt-40 left-0 h-full w-64 p-4 bg-white z-40 overflow-y-auto transition-transform duration-300 transform rounded-r-lg shadow-lg md:relative md:translate-x-0 md:block ${
                showSidebar ? 'translate-x-0' : '-translate-x-full'
              }`}
            >
              <button
                className="md:hidden absolute top-34 right-4 text-red-600 text-xl"
                onClick={() => setShowSidebar(false)}
              >
                ✕
              </button>
              <div className="grid md:grid-cols-5 grid-cols-4 gap-2 mt-10 md:mt-0">
                {questions.map((q, idx) => {
                  let bg = 'bg-white';
                  let text = 'text-black';
                  if (answers[q.id] !== undefined) {
                    bg = 'bg-green-600';
                    text = 'text-white';
                  } else if (skipped.includes(q.id)) {
                    bg = 'bg-yellow-400';
                    text = 'text-black';
                  }
                  if (idx === currentQIndex) {
                    bg = 'bg-gray-400';
                    text = 'text-white';
                  }
                  return (
                    <button
                      key={q.id}
                      onClick={() => {
                        goToQuestion(idx);
                        setShowSidebar(false);
                      }}
                      className={`w-8 h-8 rounded-full ${bg} ${text} text-sm`}
                      disabled={isLoading}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 mb-20 text-sm space-y-1">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-green-600 rounded-sm"></div>
                  <span>Answered</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-yellow-400 rounded-sm"></div>
                  <span>Skipped</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-gray-400 rounded-sm"></div>
                  <span>Active</span>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="mt-10 bg-gray-100 p-6 rounded-lg shadow">
          <h2 className="text-2xl text-center text-blue-700 font-semibold mb-6">
            Review Summary
          </h2>
          <div className="flex justify-center gap-10 mb-6 text-lg">
            <p>
              <strong>Time Taken:</strong> {formatTime(timeTaken)}
            </p>
            <p>
              <strong>Skipped Questions:</strong> {skipped.length}
            </p>
          </div>
          <div className="text-center mb-4 text-lg space-y-1">
            <p>
              <span className="font-semibold">Total Questions:</span> {questions.length}
            </p>
            <p>
              <span className="font-semibold">Answered:</span> {Object.keys(answers).length}
            </p>
            <p>
              <span className="font-semibold">Correct Answers:</span>{' '}
              {Object.keys(answers).filter((id) => {
                const question = questions.find((q) => q.id === id);
                if (!question) return false;
                if (question.questionType === 'TYPE_A') {
                  const correctIndex = question.options.findIndex(
                    (opt, idx) => question.correctAnswers.some((ca) => ca.optionId.toLowerCase() === String.fromCharCode(65 + idx).toLowerCase() && ca.isCorrect)
                  );
                  return answers[id] === correctIndex;
                } else if (question.questionType === 'TYPE_K') {
                  const userSelections = answers[id] || {};
                  const correctOptionIds = question.correctAnswers.filter((ca) => ca.isCorrect).map((ca) => ca.optionId.toUpperCase());
                  const userCorrectSelections = Object.keys(userSelections)
                    .filter((idx) => userSelections[idx] === true)
                    .map((idx) => String.fromCharCode(65 + parseInt(idx)).toUpperCase());
                  return userCorrectSelections.length === correctOptionIds.length &&
                         userCorrectSelections.every((id) => correctOptionIds.includes(id)) &&
                         Object.keys(userSelections).every(
                           (idx) => userSelections[idx] === (correctOptionIds.includes(String.fromCharCode(65 + parseInt(idx)).toUpperCase()))
                         );
                }
                return false;
              }).length}
            </p>
            <p>
              <span className="font-semibold">Incorrect Answers:</span>{' '}
              {Object.keys(answers).length - Object.keys(answers).filter((id) => {
                const question = questions.find((q) => q.id === id);
                if (!question) return false;
                if (question.questionType === 'TYPE_A') {
                  const correctIndex = question.options.findIndex(
                    (opt, idx) => question.correctAnswers.some((ca) => ca.optionId.toLowerCase() === String.fromCharCode(65 + idx).toLowerCase() && ca.isCorrect)
                  );
                  return answers[id] === correctIndex;
                } else if (question.questionType === 'TYPE_K') {
                  const userSelections = answers[id] || {};
                  const correctOptionIds = question.correctAnswers.filter((ca) => ca.isCorrect).map((ca) => ca.optionId.toUpperCase());
                  const userCorrectSelections = Object.keys(userSelections)
                    .filter((idx) => userSelections[idx] === true)
                    .map((idx) => String.fromCharCode(65 + parseInt(idx)).toUpperCase());
                  return userCorrectSelections.length === correctOptionIds.length &&
                         userCorrectSelections.every((id) => correctOptionIds.includes(id)) &&
                         Object.keys(userSelections).every(
                           (idx) => userSelections[idx] === (correctOptionIds.includes(String.fromCharCode(65 + parseInt(idx)).toUpperCase()))
                         );
                }
                return false;
              }).length}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {questions.map((q, idx) => {
              const userAnswer = answers[q.id];
              let isCorrect = false;
              if (q.questionType === 'TYPE_A') {
                const correctIndex = q.options.findIndex(
                  (opt, idx) => q.correctAnswers.some((ca) => ca.optionId.toLowerCase() === String.fromCharCode(65 + idx).toLowerCase() && ca.isCorrect)
                );
                isCorrect = userAnswer !== undefined && userAnswer === correctIndex;
              } else if (q.questionType === 'TYPE_K') {
                const userSelections = userAnswer || {};
                const correctOptionIds = q.correctAnswers.filter((ca) => ca.isCorrect).map((ca) => ca.optionId.toUpperCase());
                const userCorrectSelections = Object.keys(userSelections)
                  .filter((idx) => userSelections[idx] === true)
                  .map((idx) => String.fromCharCode(65 + parseInt(idx)).toUpperCase());
                isCorrect = userCorrectSelections.length === correctOptionIds.length &&
                            userCorrectSelections.every((id) => correctOptionIds.includes(id)) &&
                            Object.keys(userSelections).every(
                              (idx) => userSelections[idx] === (correctOptionIds.includes(String.fromCharCode(65 + parseInt(idx)).toUpperCase()))
                            );
              }
              return (
                <div key={q.id} className="border border-gray-300 rounded p-3 bg-white">
                  <p className="font-semibold text-sm mb-1">
                    Q{idx + 1}. <span dangerouslySetInnerHTML={{ __html: q.text }} />
                    <span className="text-sm text-gray-500 ml-2">Type: {q.questionType}</span>
                  </p>
                  {q.mock_image?.url && (
                    <div className="mt-2">
                      <img
                        src={q.mock_image.url}
                        alt="Question"
                        className="max-w-xs rounded"
                      />
                    </div>
                  )}
                  {q.video?.url && (
                    <div className="mt-2">
                      <a
                        href={q.video.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                      >
                        Watch Video
                      </a>
                    </div>
                  )}
                  <p
                    className={`text-sm ${
                      userAnswer !== undefined
                        ? isCorrect
                          ? 'text-green-600'
                          : 'text-red-600'
                        : 'text-gray-600'
                    }`}
                  >
                    Your answer:{' '}
                    {q.questionType === 'TYPE_A'
                      ? userAnswer !== undefined
                        ? `${String.fromCharCode(65 + userAnswer).toUpperCase()}. ${q.options[userAnswer]}`
                        : <em>No answer</em>
                      : Object.keys(userAnswer || {}).length > 0
                        ? Object.keys(userAnswer)
                            .map((idx) => {
                              const option = q.options[parseInt(idx)];
                              const optionId = String.fromCharCode(65 + parseInt(idx)).toUpperCase();
                              return `${optionId}. ${option}: ${userAnswer[idx] ? 'True' : 'False'}`;
                            })
                            .join(', ')
                        : <em>No answer</em>}
                  </p>
                  {userAnswer !== undefined && !isCorrect && (
                    <p className="text-green-600 text-sm">
                      Correct answer:{' '}
                      {q.questionType === 'TYPE_A'
                        ? (() => {
                            const correctIndex = q.options.findIndex(
                              (opt, idx) => q.correctAnswers.some((ca) => ca.optionId.toLowerCase() === String.fromCharCode(65 + idx).toLowerCase() && ca.isCorrect)
                            );
                            return correctIndex !== -1
                              ? `${String.fromCharCode(65 + correctIndex).toUpperCase()}. ${q.options[correctIndex]}`
                              : 'Not available';
                          })()
                        : q.correctAnswers
                            .map((ca) => `${ca.optionId.toUpperCase()}: ${ca.isCorrect ? 'True' : 'False'}`)
                            .join(', ')}
                    </p>
                  )}
                  <p className="text-sm text-gray-700 mt-2">
                    <strong>Explanation:</strong>{' '}
                    <span dangerouslySetInnerHTML={{ __html: q.explanation || 'No explanation provided' }} />
                  </p>
                </div>
              );
            })}
          </div>
          <div className="text-center mt-10">
            <button
              className="bg-blue-600 px-6 py-2 rounded text-white"
              onClick={() => window.close()}
              disabled={isLoading}
            >
              Back to Exam
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Mock;