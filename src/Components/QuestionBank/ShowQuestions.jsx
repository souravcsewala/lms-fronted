import React, { useEffect, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import axios from 'axios';
import { useSelector } from 'react-redux';
import { serverUrl } from '../../global/server';

const ShowQuestions = () => {
  const location = useLocation();
  const { accessToken } = useSelector((state) => state.auth);
  const { questions: initialQuestions = [], specialty = "ALL", familiarity = "ALL", testDuration = null, userId, courseId, subjectId } = location.state || {};

  const [questions, setQuestions] = useState(initialQuestions);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [skipped, setSkipped] = useState([]);
  const [showReview, setShowReview] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(testDuration ? testDuration * 60 : null);
  const [timeTaken, setTimeTaken] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState({});

  useEffect(() => {
    console.log('Location State:', location.state);
    console.log('Initial Questions:', initialQuestions);

    if (specialty === "ALL") {
      setQuestions(initialQuestions);
      console.log('Questions Set (ALL):', initialQuestions);
    } else {
      const filtered = initialQuestions.filter((q) => q.specialty === specialty);
      setQuestions(filtered);
      console.log('Filtered Questions:', filtered);
    }
  }, [initialQuestions, specialty]);

  useEffect(() => {
    console.log('Current Questions State:', questions);
    if (questions[currentIndex]) {
      console.log('Current Question Options:', questions[currentIndex].options);
    }
  }, [questions, currentIndex]);

  useEffect(() => {
    let timer;
    if (timeRemaining !== null && timeRemaining > 0 && !showReview) {
      timer = setInterval(() => {
        setTimeRemaining((prev) => {
          setTimeTaken((prevTime) => prevTime + 1);
          if (prev <= 1) {
            clearInterval(timer);
            setShowReview(true);
            saveResultsToDatabase();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [timeRemaining, showReview]);

  const handleOptionSelect = (optionIndex, value) => {
    if (!isSubmitted[currentIndex]) {
      const currentQuestion = questions[currentIndex];
      setSelectedOptions((prev) => {
        if (currentQuestion.questionType === 'TYPE_A') {
          if (prev[currentIndex] === optionIndex) {
            const { [currentIndex]: _, ...rest } = prev;
            return rest;
          }
          return {
            ...prev,
            [currentIndex]: optionIndex,
          };
        } else if (currentQuestion.questionType === 'TYPE_K') {
          const currentSelections = prev[currentIndex] || {};
          return {
            ...prev,
            [currentIndex]: {
              ...currentSelections,
              [optionIndex]: value,
            },
          };
        }
        return prev;
      });
      if (skipped.includes(currentIndex)) {
        setSkipped(skipped.filter((idx) => idx !== currentIndex));
      }
    }
  };

  const handleSubmitAnswer = async () => {
    setIsLoading(true);
    try {
      const currentQuestion = questions[currentIndex];
      const payload = {
        userId,
        questionId: currentQuestion._id,
        courseId,
        subjectId: subjectId || currentQuestion.specialty,
        questionType: currentQuestion.questionType,
      };
      if (currentQuestion.questionType === 'TYPE_A') {
        payload.selectedOption = selectedOptions[currentIndex];
        payload.correctAnswer = currentQuestion.correctAnswers?.[0]?.optionId;
      } else if (currentQuestion.questionType === 'TYPE_K') {
        payload.selectedOptions = Object.keys(selectedOptions[currentIndex] || {}).map((idx) => ({
          optionId: currentQuestion.options[parseInt(idx)].id ? currentQuestion.options[parseInt(idx)].id.toUpperCase() : String.fromCharCode(65 + parseInt(idx)).toUpperCase(),
          isCorrect: selectedOptions[currentIndex][idx],
        }));
        payload.correctAnswers = currentQuestion.correctAnswers;
      }
      console.log('Submitting payload:', payload);
      await axios.post(`${serverUrl}/student-question-bank-history-save`, payload, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setIsSubmitted((prev) => ({ ...prev, [currentIndex]: true }));
      console.log('Answer submitted and history saved');
    } catch (error) {
      console.error('Error submitting answer:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkip = () => {
    if (!isSubmitted[currentIndex]) {
      setSelectedOptions((prev) => {
        const { [currentIndex]: _, ...rest } = prev;
        return rest;
      });
      if (!skipped.includes(currentIndex)) {
        setSkipped([...skipped, currentIndex]);
      }
    }
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      if (!isSubmitted[currentIndex]) {
        setSelectedOptions((prev) => {
          const { [currentIndex]: _, ...rest } = prev;
          return rest;
        });
        if (!skipped.includes(currentIndex)) {
          setSkipped([...skipped, currentIndex]);
        }
      }
      setCurrentIndex(currentIndex + 1);
    }
  };

  const saveResultsToDatabase = async () => {
    setIsLoading(true);
    try {
      const totalQuestions = questions.length;
      const answered = Object.keys(selectedOptions).length;
      const correctAnswers = Object.keys(selectedOptions).filter((index) => {
        const q = questions[parseInt(index)];
        if (q.questionType === 'TYPE_A') {
          const correctAnswerIndex = q.options.findIndex(
            (opt) => opt.id?.toLowerCase() === q.correctAnswers?.[0]?.optionId?.toLowerCase()
          );
          return selectedOptions[index] === correctAnswerIndex;
        } else if (q.questionType === 'TYPE_K') {
          const userSelections = selectedOptions[index] || {};
          const correctOptionIds = q.correctAnswers.filter((ca) => ca.isCorrect).map((ca) => ca.optionId.toUpperCase());
          const userCorrectSelections = Object.keys(userSelections).filter((idx) => userSelections[idx] === true).map((idx) => q.options[parseInt(idx)].id ? q.options[parseInt(idx)].id.toUpperCase() : String.fromCharCode(65 + parseInt(idx)).toUpperCase());
          return userCorrectSelections.length === correctOptionIds.length &&
                 userCorrectSelections.every((idx) => correctOptionIds.includes(idx)) &&
                 Object.keys(userSelections).every((idx) => userSelections[idx] === (correctOptionIds.includes(q.options[parseInt(idx)].id ? q.options[parseInt(idx)].id.toUpperCase() : String.fromCharCode(65 + parseInt(idx)).toUpperCase())));
        }
        return false;
      }).length;
      const incorrectAnswers = answered - correctAnswers;

      await axios.post(`${serverUrl}/student-question-bank-result-save`, {
        userId,
        courseId,
        subjectId: subjectId || null,
        timeTaken,
        totalQuestions,
        answered,
        correctAnswers,
        incorrectAnswers,
        skippedQuestions: skipped.length,
      }, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      console.log('Practice results saved successfully');
    } catch (error) {
      console.error('Error saving practice results:', error);
      alert('Failed to save practice results');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    setShowReview(true);
    try {
      await saveResultsToDatabase();
    } catch (error) {
      console.error('Error in final submit:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExpire = async () => {
    setIsLoading(true);
    setShowReview(true);
    try {
      await saveResultsToDatabase();
    } catch (error) {
      console.error('Error in expire:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600).toString().padStart(2, '0');
    const minutes = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${hours}:${minutes}:${secs}`;
  };

  const goToQuestion = (index) => {
    setCurrentIndex(index);
    setShowSidebar(false);
  };

  if (questions.length === 0) {
    return <p className="p-6">No questions available...</p>;
  }

  const currentQuestion = questions[currentIndex];

  // Debug logging for correctAnswers and options
  console.log("correctAnswers", currentQuestion.correctAnswers);
  console.log("options", currentQuestion.options);

  return (
    <div className="max-w-6xl mx-auto mt-10 p-6 bg-white rounded shadow font-sans">
      <header className="flex justify-center mb-10 bg-sky-100 pt-3 rounded-2xl items-center border-b border-gray-400 pb-2 relative">
        <div className="text-center">
          <h1 className="text-xl font-semibold">Question Bank</h1>
          {timeRemaining !== null && !showReview && (
            <p className="text-sm text-gray-600">
              Time Remaining: <span className="font-mono">{formatTime(timeRemaining)}</span>
            </p>
          )}
        </div>
        <button
          className="md:hidden ml-10 top-4 left-4 z-50 p-2 text-white bg-blue-600 rounded"
          onClick={() => setShowSidebar(true)}
        >
          ☰
        </button>
      </header>

      {!showReview && (
        <div className="flex mt-6">
          <div className="md:w-3/4 w-full pr-4">
            {timeRemaining !== null && (
              <div className="mb-4 text-gray-600 text-sm flex justify-between items-center">
                <strong>Question: {currentIndex + 1} of {questions.length}</strong>
                <button
                  className="bg-red-600 text-white md:py-2 md:px-6 py-1 text-sm md:text-xl px-1 rounded disabled:opacity-50"
                  onClick={handleExpire}
                  disabled={isLoading}
                >
                  END SESSION
                </button>
              </div>
            )}
            <div className="mb-4">
              <p className="font-semibold text-lg">
                Q{currentIndex + 1}. <span dangerouslySetInnerHTML={{ __html: currentQuestion.question || currentQuestion.questionText }} /> 
                <span className="text-sm text-gray-500 ml-2">Type: {currentQuestion.questionType}</span>
              </p>
              {currentQuestion.practice_image?.url && (
                <div className="mt-2">
                  <img src={currentQuestion.practice_image.url} alt="Question" className="max-w-xs rounded" />
                </div>
              )}
              {currentQuestion.video?.url && (
                <div className="mt-2">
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
            <div className="space-y-2 mb-6">
              {currentQuestion.options && currentQuestion.options.map((option, index) => {
                const isSelectedTrue = currentQuestion.questionType === 'TYPE_K' && selectedOptions[currentIndex]?.[index] === true;
                const isSelectedFalse = currentQuestion.questionType === 'TYPE_K' && selectedOptions[currentIndex]?.[index] === false;
                const isSubmittedForThis = isSubmitted[currentIndex];
                let bgColor = 'hover:bg-blue-50';
                let borderColor = 'border-blue-300';

                if (currentQuestion.questionType === 'TYPE_A') {
                  const correctAnswerIndex = currentQuestion.options.findIndex(
                    (opt) => opt.id?.toLowerCase() === currentQuestion.correctAnswers?.[0]?.optionId?.toLowerCase()
                  );
                  if (!isSubmittedForThis && selectedOptions[currentIndex] === index) {
                    bgColor = 'bg-blue-100';
                    borderColor = 'border-blue-500';
                  } else if (isSubmittedForThis) {
                    if (index === correctAnswerIndex) {
                      bgColor = 'bg-green-100';
                      borderColor = 'border-green-500';
                    } else if (selectedOptions[currentIndex] === index && selectedOptions[currentIndex] !== correctAnswerIndex) {
                      bgColor = 'bg-red-100';
                      borderColor = 'border-red-500';
                    }
                  }
                } else if (currentQuestion.questionType === 'TYPE_K') {
                  if (isSubmittedForThis) {
                    const correctOptionIds = currentQuestion.correctAnswers.filter((ca) => ca.isCorrect).map((ca) => ca.optionId.toUpperCase());
                    const optionId = option.id ? option.id.toUpperCase() : String.fromCharCode(65 + index).toUpperCase();
                    if (selectedOptions[currentIndex]?.[index] === true && correctOptionIds.includes(optionId)) {
                      bgColor = 'bg-green-100';
                      borderColor = 'border-green-500';
                    } else if (selectedOptions[currentIndex]?.[index] === false && !correctOptionIds.includes(optionId)) {
                      bgColor = 'bg-green-100';
                      borderColor = 'border-green-500';
                    } else if (selectedOptions[currentIndex]?.[index] !== undefined) {
                      bgColor = 'bg-red-100';
                      borderColor = 'border-red-500';
                    }
                  }
                }

                const optionId = option.id ? option.id.toUpperCase() : String.fromCharCode(65 + index).toUpperCase();
                const optionText = option.text || option;

                return (
                  <div
                    key={index}
                    className={`border ${borderColor} p-3 rounded ${bgColor} ${isLoading || (isSubmittedForThis && currentQuestion.questionType === 'TYPE_A') ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {currentQuestion.questionType === 'TYPE_A' ? (
                      <div
                        onClick={() => !isSubmitted[currentIndex] && handleOptionSelect(index)}
                        className="cursor-pointer"
                      >
                        {`${optionId}. ${optionText}`}
                      </div>
                    ) : (
                      <div className="flex items-center">
                        <span className="mr-4">{`${optionId}. ${optionText}`}</span>
                        <label className="mr-4">
                          <input
                            type="checkbox"
                            checked={isSelectedTrue}
                            onChange={() => !isSubmitted[currentIndex] && handleOptionSelect(index, true)}
                            disabled={isLoading || isSubmittedForThis}
                            className="mr-1"
                          /> True
                        </label>
                        <label>
                          <input
                            type="checkbox"
                            checked={isSelectedFalse}
                            onChange={() => !isSubmitted[currentIndex] && handleOptionSelect(index, false)}
                            disabled={isLoading || isSubmittedForThis}
                            className="mr-1"
                          /> False
                        </label>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between gap-2 items-center mt-6 flex-wrap">
              <button
                className="bg-cyan-500 text-white md:py-2 py-1 text-sm md:text-xl md:px-4 px-1 rounded disabled:opacity-50"
                onClick={handlePrev}
                disabled={currentIndex === 0 || isLoading}
              >
                Previous
              </button>
              {!isSubmitted[currentIndex] && (
                <button
                  className="bg-yellow-500 text-white md:py-2 py-1 text-sm md:text-xl md:px-4 px-1 rounded disabled:opacity-50"
                  onClick={handleSkip}
                  disabled={isLoading}
                >
                  Skip Question
                </button>
              )}
              {!isSubmitted[currentIndex] && (
                <button
                  className="bg-green-700 text-white md:py-2 md:px-6 py-1 text-sm md:text-xl px-1 rounded disabled:opacity-50"
                  onClick={handleSubmitAnswer}
                  disabled={
                    (currentQuestion.questionType === 'TYPE_A' && selectedOptions[currentIndex] === undefined) ||
                    (currentQuestion.questionType === 'TYPE_K' && (!selectedOptions[currentIndex] || Object.keys(selectedOptions[currentIndex] || {}).length === 0)) ||
                    isLoading
                  }
                >
                  {isLoading ? 'Submitting...' : 'Submit Answer'}
                </button>
              )}
              {isSubmitted[currentIndex] && currentIndex < questions.length - 1 && (
                <button
                  className="bg-blue-600 text-white md:py-2 py-1 text-sm md:text-xl md:px-4 px-1 rounded disabled:opacity-50"
                  onClick={handleNext}
                  disabled={isLoading}
                >
                  Next
                </button>
              )}
              <button
                className="bg-red-600 text-white md:py-2 md:px-6 py-1 text-sm md:text-xl px-1 rounded disabled:opacity-50"
                onClick={handleExpire}
                disabled={isLoading}
              >
                END SESSION
              </button>
            </div>
            {isSubmitted[currentIndex] && (
              <div className="mb-6 p-4 bg-gray-50 rounded">
                <p>
                  <strong>Your Answer:</strong>{" "}
                  {currentQuestion.questionType === 'TYPE_A' ? (
                    <span
                      className={
                        selectedOptions[currentIndex] === currentQuestion.options.findIndex(
                          (opt) =>
                            opt.id?.toLowerCase() ===
                            currentQuestion.correctAnswers?.[0]?.optionId?.toLowerCase()
                        )
                          ? "text-green-600"
                          : "text-red-600"
                      }
                    >
                      {selectedOptions[currentIndex] !== undefined &&
                      currentQuestion.options[selectedOptions[currentIndex]] ? (
                        `${currentQuestion.options[selectedOptions[currentIndex]].id.toUpperCase()}. ${currentQuestion.options[selectedOptions[currentIndex]].text}`
                      ) : (
                        'Not answered'
                      )}
                    </span>
                  ) : (
                    <span
                      className={
                        Object.keys(selectedOptions[currentIndex] || {}).length > 0
                          ? Object.keys(selectedOptions[currentIndex])
                              .filter((idx) => selectedOptions[currentIndex][idx] === true)
                              .map((idx) =>
                                currentQuestion.options[parseInt(idx)].id
                                  ? currentQuestion.options[parseInt(idx)].id.toUpperCase()
                                  : String.fromCharCode(65 + parseInt(idx)).toUpperCase()
                              ).length === currentQuestion.correctAnswers.filter((ca) => ca.isCorrect).length &&
                            Object.keys(selectedOptions[currentIndex]).every(
                              (idx) =>
                                selectedOptions[currentIndex][idx] ===
                                currentQuestion.correctAnswers.find(
                                  (ca) =>
                                    ca.optionId.toUpperCase() ===
                                    (currentQuestion.options[parseInt(idx)].id
                                      ? currentQuestion.options[parseInt(idx)].id.toUpperCase()
                                      : String.fromCharCode(65 + parseInt(idx)).toUpperCase())
                                )?.isCorrect
                            )
                            ? "text-green-600"
                            : "text-red-600"
                          : "text-gray-500"
                      }
                    >
                      {Object.keys(selectedOptions[currentIndex] || {}).length > 0
                        ? Object.keys(selectedOptions[currentIndex])
                            .map((idx) => {
                              const isCorrect = selectedOptions[currentIndex][idx];
                              const option = currentQuestion.options[parseInt(idx)];
                              const optionId = option.id
                                ? option.id.toUpperCase()
                                : String.fromCharCode(65 + parseInt(idx)).toUpperCase();
                              return `${optionId}. ${option.text}: ${isCorrect ? 'True' : 'False'}`;
                            })
                            .join(', ')
                        : 'Not answered'}
                    </span>
                  )}
                </p>
                {isSubmitted[currentIndex] && currentQuestion.questionType === "TYPE_A" && (
                  <p>
                    <strong>Correct Answer:</strong>{" "}
                    <span className="text-green-600">
                      {(() => {
                        const correctOptionId = currentQuestion.correctAnswers?.[0]?.optionId?.toLowerCase();
                        const correctOption = currentQuestion.options.find(
                          (opt) => opt.id?.toLowerCase() === correctOptionId
                        );
                        return correctOption
                          ? `${correctOption.id.toUpperCase()}. ${correctOption.text}`
                          : "Not available";
                      })()}
                    </span>
                  </p>
                )}
                {currentQuestion.questionType === 'TYPE_K' && (
                  <p>
                    <strong>Correct Answer:</strong>{" "}
                    <span className="text-green-600">
                      {currentQuestion.correctAnswers
                        .map((ca) => `${ca.optionId.toUpperCase()}: ${ca.isCorrect ? 'True' : 'False'}`)
                        .join(', ')}
                    </span>
                  </p>
                )}
                {currentQuestion.explanation && (
                  <p>
                    <strong>Explanation:</strong>{" "}
                    <span
                      className="text-gray-600"
                      dangerouslySetInnerHTML={{ __html: currentQuestion.explanation }}
                    />
                  </p>
                )}
              </div>
            )}
          </div>
          <div
            className={`fixed top-0 md:pt-10 pt-40 left-0 h-full w-64 p-4 bg-white z-40 transition-transform duration-300 transform rounded-r-lg shadow-lg md:relative md:translate-x-0 md:block ${
              showSidebar ? 'translate-x-0' : '-translate-x-full'
            }`}
          >
            <button
              className="md:hidden absolute top-34 right-4 text-red-600 text-xl"
              onClick={() => setShowSidebar(false)}
            >
              ✕
            </button>
            <div className="max-h-[60vh] overflow-y-auto">
              <div className="grid md:grid-cols-5 grid-cols-4 gap-2 mt-10 md:mt-0">
                {questions.map((q, idx) => {
                  let bg = 'bg-white';
                  let text = 'text-black';
                  if (isSubmitted[idx]) {
                    bg = 'bg-green-600';
                    text = 'text-white';
                  } else if (skipped.includes(idx)) {
                    bg = 'bg-yellow-400';
                    text = 'text-black';
                  }
                  if (idx === currentIndex) {
                    bg = 'bg-gray-400';
                    text = 'text-white';
                  }
                  return (
                    <div
                      key={idx}
                      onClick={() => goToQuestion(idx)}
                      className={`w-8 h-8 rounded-full ${bg} ${text} text-sm flex items-center justify-center cursor-pointer`}
                      disabled={isLoading}
                    >
                      {idx + 1}
                    </div>
                  );
                })}
              </div>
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
      )}
      {showReview && (
        <div className="mt-10 bg-gray-100 p-6 rounded-lg shadow">
          <h2 className="text-2xl text-center text-blue-700 font-semibold mb-6">
            Review Summary
          </h2>
          <div className="flex justify-center gap-10 mb-6 text-lg flex-wrap">
            {timeRemaining !== null && (
              <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200">
                <p className="font-semibold">Time Taken</p>
                <p>{formatTime(timeTaken)}</p>
              </div>
            )}
            <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200">
              <p className="font-semibold">Total Questions</p>
              <p>{questions.length}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200">
              <p className="font-semibold">Answered</p>
              <p>{Object.keys(selectedOptions).length}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200">
              <p className="font-semibold">Skipped</p>
              <p>{skipped.length}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200">
              <p className="font-semibold">Correct Answers</p>
              <p>{Object.keys(selectedOptions).filter(
                (index) => {
                  const q = questions[parseInt(index)];
                  if (q.questionType === 'TYPE_A') {
                    const correctAnswerIndex = q.options.findIndex(
                      (opt) => opt.id?.toLowerCase() === q.correctAnswers?.[0]?.optionId?.toLowerCase()
                    );
                    return selectedOptions[index] === correctAnswerIndex;
                  } else if (q.questionType === 'TYPE_K') {
                    const userSelections = selectedOptions[index] || {};
                    const correctOptionIds = q.correctAnswers.filter((ca) => ca.isCorrect).map((ca) => ca.optionId.toUpperCase());
                    const userCorrectSelections = Object.keys(userSelections).filter((idx) => userSelections[idx] === true).map((idx) => q.options[parseInt(idx)].id ? q.options[parseInt(idx)].id.toUpperCase() : String.fromCharCode(65 + parseInt(idx)).toUpperCase());
                    return userCorrectSelections.length === correctOptionIds.length &&
                           userCorrectSelections.every((idx) => correctOptionIds.includes(idx)) &&
                           Object.keys(userSelections).every((idx) => userSelections[idx] === (correctOptionIds.includes(q.options[parseInt(idx)].id ? q.options[parseInt(idx)].id.toUpperCase() : String.fromCharCode(65 + parseInt(idx)).toUpperCase())));
                  }
                  return false;
                }
              ).length}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200">
              <p className="font-semibold">Incorrect Answers</p>
              <p>{Object.keys(selectedOptions).length - Object.keys(selectedOptions).filter(
                (index) => {
                  const q = questions[parseInt(index)];
                  if (q.questionType === 'TYPE_A') {
                    const correctAnswerIndex = q.options.findIndex(
                      (opt) => opt.id?.toLowerCase() === q.correctAnswers?.[0]?.optionId?.toLowerCase()
                    );
                    return selectedOptions[index] === correctAnswerIndex;
                  } else if (q.questionType === 'TYPE_K') {
                    const userSelections = selectedOptions[index] || {};
                    const correctOptionIds = q.correctAnswers.filter((ca) => ca.isCorrect).map((ca) => ca.optionId.toUpperCase());
                    const userCorrectSelections = Object.keys(userSelections).filter((idx) => userSelections[idx] === true).map((idx) => q.options[parseInt(idx)].id ? q.options[parseInt(idx)].id.toUpperCase() : String.fromCharCode(65 + parseInt(idx)).toUpperCase());
                    return userCorrectSelections.length === correctOptionIds.length &&
                           userCorrectSelections.every((idx) => correctOptionIds.includes(idx)) &&
                           Object.keys(userSelections).every((idx) => userSelections[idx] === (correctOptionIds.includes(q.options[parseInt(idx)].id ? q.options[parseInt(idx)].id.toUpperCase() : String.fromCharCode(65 + parseInt(idx)).toUpperCase())));
                  }
                  return false;
                }
              ).length}</p>
            </div>
          </div>
          <div className="mt-6">
            {questions.map((question, index) => {
              const userAnswer = selectedOptions[index];
              let isCorrect = false;
              if (question.questionType === 'TYPE_A') {
                const correctAnswerIndex = question.options.findIndex(
                  (opt) => opt.id?.toLowerCase() === question.correctAnswers?.[0]?.optionId?.toLowerCase()
                );
                isCorrect = userAnswer !== undefined && userAnswer === correctAnswerIndex;
              } else if (question.questionType === 'TYPE_K') {
                const userSelections = userAnswer || {};
                const correctOptionIds = question.correctAnswers.filter((ca) => ca.isCorrect).map((ca) => ca.optionId.toUpperCase());
                const userCorrectSelections = Object.keys(userSelections).filter((idx) => userSelections[idx] === true).map((idx) => question.options[parseInt(idx)].id ? question.options[parseInt(idx)].id.toUpperCase() : String.fromCharCode(65 + parseInt(idx)).toUpperCase());
                isCorrect = userCorrectSelections.length === correctOptionIds.length &&
                            userCorrectSelections.every((idx) => correctOptionIds.includes(idx)) &&
                            Object.keys(userSelections).every((idx) => userSelections[idx] === (correctOptionIds.includes(question.options[parseInt(idx)].id ? question.options[parseInt(idx)].id.toUpperCase() : String.fromCharCode(65 + parseInt(idx)).toUpperCase())));
              }
              return (
                <div key={index} className="mb-6 p-4 rounded bg-gray-50">
                  <p className="font-semibold mb-2">
                    Q{index + 1}. <span dangerouslySetInnerHTML={{ __html: question.question || question.questionText }} /> 
                    <span className="text-sm text-gray-500 ml-2">Type: {question.questionType}</span>
                  </p>
                  {question.practice_image?.url && (
                    <div className="mt-2">
                      <img src={question.practice_image.url} alt="Question" className="max-w-xs rounded" />
                    </div>
                  )}
                  {question.video?.url && (
                    <div className="mt-2">
                      <a
                        href={question.video.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                      >
                        Watch Video
                      </a>
                    </div>
                  )}
                  <p>
                    <strong>Your Answer:</strong>{" "}
                    <span className={isCorrect ? "text-green-600" : "text-red-600"}>
                      {question.questionType === 'TYPE_A'
                        ? (userAnswer !== undefined && question.options[userAnswer]
                          ? `${question.options[userAnswer].id ? question.options[userAnswer].id.toUpperCase() : String.fromCharCode(65 + userAnswer).toUpperCase()}.${question.options[userAnswer].text}`
                          : 'Not answered')
                        : (Object.keys(userAnswer || {}).length > 0
                          ? Object.keys(userAnswer).map((idx) => {
                              const isCorrect = userAnswer[parseInt(idx)];
                              const option = question.options[parseInt(idx)];
                              const optionId = option.id ? option.id.toUpperCase() : String.fromCharCode(65 + parseInt(idx)).toUpperCase();
                              return `${optionId}.${option.text}: ${isCorrect ? 'True' : 'False'}`;
                            }).join(', ')
                          : 'Not answered')}
                    </span>
                  </p>
                  {userAnswer !== undefined && !isCorrect && (
                    <p>
                      <strong>Correct Answer:</strong>{" "}
                      <span className="text-green-600">
                        {question.questionType === 'TYPE_A'
                          ? (question.correctAnswers?.[0]?.optionId && question.options.find((opt) => opt.id?.toLowerCase() === question.correctAnswers?.[0]?.optionId?.toLowerCase())
                            ? `${question.correctAnswers[0].optionId.toUpperCase()}.${question.options.find((opt) => opt.id?.toLowerCase() === question.correctAnswers[0].optionId.toLowerCase()).text}`
                            : 'Not available')
                          : question.correctAnswers.map((ca) => `${ca.optionId.toUpperCase()}: ${ca.isCorrect ? 'True' : 'False'}`).join(', ')}
                      </span>
                    </p>
                  )}
                  {question.explanation && (
                    <p>
                      <strong>Explanation:</strong>{" "}
                      <span className="text-gray-600" dangerouslySetInnerHTML={{ __html: question.explanation }} />
                    </p>
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex justify-end items-center mb-4">
            <Link
              to={`/question-bank/${courseId}`}
              className="flex items-end text-blue-600 font-medium hover:text-blue-800 transition-colors group"
            >
              <FiArrowLeft className="mr-2 group-hover:-translate-x-1 transition-transform duration-300" />
              Back to question filters
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShowQuestions;