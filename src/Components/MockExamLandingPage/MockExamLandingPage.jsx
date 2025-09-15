import React, { useState } from "react";
import { useParams } from "react-router-dom";
import AllpageHeader from "../common/AllpageHeader";
import axios from "axios";
import { useSelector } from "react-redux";
import { serverUrl } from "../../global/server";

const MockExamLandingPage = () => {
  const { courseId } = useParams();
  const { accessToken, id } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const openExamInNewWindow = async () => {
    try {
      setLoading(true);
      const response = await axios.post(
        `${serverUrl}/attempt-mock`,
        {
          userId: id,
          courseId,
        },
        {
          headers: {
            "x-auth-token": accessToken,
          },
        }
      );

      const { mockId } = response.data;
      const url = `${window.location.origin}/mock-exam/${courseId}/${mockId}`;
      const features =
        "width=1200,height=700,menubar=no,toolbar=no,location=no,status=no,resizable=yes,scrollbars=yes";

      window.open(url, "_blank", features);
      setLoading(false);
    } catch (err) {
      console.error("Error assigning mock:", err);
      setError(err.response?.data?.message || "Failed to start mock exam");
      setLoading(false);
    }
  };

  return (
    <div className="py-8 px-6 md:px-16 bg-white min-h-screen text-gray-800">
      <AllpageHeader courseId={courseId} />

      <h2 className="text-2xl font-bold text-center mb-6">
        Mock Exam Instructions
      </h2>

      <div className="max-w-4xl mx-auto text-base leading-relaxed">
        <p className="mb-6 text-center">
          Please read the following instructions carefully to ensure a smooth and fair exam experience. The mock exam will open in a new window upon clicking "GO TO EXAM."
        </p>

        <h3 className="font-semibold underline mb-3">General Instructions</h3>
        <ol className="mb-6 list-decimal list-inside space-y-2">
          <li>
            The exam duration is 3 hours (or as specified). The timer starts immediately upon entering the exam and cannot be paused.
          </li>
          <li>
            Ensure a stable internet connection and avoid refreshing the browser or closing the exam window, as this may result in automatic submission.
          </li>
          <li>
            The exam consists of multiple-choice questions (MCQs). Each question has four options (A, B, C, D), with one correct answer.
          </li>
          <li>
            Use a compatible browser (e.g., Chrome, Firefox) and disable pop-up blockers to ensure the exam window opens correctly.
          </li>
        </ol>

        <h3 className="font-semibold underline mb-3">Navigating the Exam</h3>
        <ol className="mb-6 list-decimal list-inside space-y-2">
          <li>
            The question palette on the right (or accessible via the ☰ menu on mobile) displays all questions with their statuses:
            <ul className="list-disc list-inside ml-5 mt-1 space-y-1">
              <li><span className="text-green-600">Green</span>: Answered</li>
              <li><span className="text-yellow-400">Yellow</span>: Skipped</li>
              <li><span className="text-gray-400">Gray</span>: Active question</li>
              <li>White: Not visited</li>
            </ul>
          </li>
          <li>
            Click a question number in the palette to jump to that question.
          </li>
          <li>
            Use the <strong>Previous</strong> and <strong>Next Question</strong> buttons to navigate sequentially.
          </li>
        </ol>

        <h3 className="font-semibold underline mb-3">Answering Questions</h3>
        <ol className="mb-6 list-decimal list-inside space-y-2">
          <li>
            To answer a question, click an option (A, B, C, or D). The selected option will highlight in blue.
          </li>
          <li>
            To change your answer, click a different option. To deselect, click the selected option again.
          </li>
          <li>
            Click <strong>Next Question</strong> to save your answer and move forward. Unanswered questions are automatically marked as skipped when you click <strong>Next Question</strong> or <strong>Skip</strong>.
          </li>
          <li>
            Use the <strong>Skip</strong> button to mark a question as skipped without selecting an answer.
          </li>
          <li>
            Only answers saved by selecting an option and navigating away (via <strong>Next Question</strong> or palette navigation) are recorded.
          </li>
        </ol>

        <h3 className="font-semibold underline mb-3">Saving and Submitting</h3>
        <ol className="mb-6 list-decimal list-inside space-y-2">
          <li>
            In case of an emergency, click <strong>Save & Leave</strong> to save your progress (answers, skipped questions, and remaining time) and exit the exam. You can resume the mock exam later from where you left off by restarting the exam.
          </li>
          <li>
            Click <strong>Final Submit</strong> to end the exam and submit all answers. This action cannot be undone.
          </li>
          <li>
            If the timer reaches zero, the exam will automatically submit, and you’ll enter review mode.
          </li>
        </ol>

        <h3 className="font-semibold underline mb-3">Review Mode</h3>
        <ol className="mb-6 list-decimal list-inside space-y-2">
          <li>
            After submission or timer expiration, a review summary will display your performance, including time taken, questions answered, correct/incorrect answers, and skipped questions.
          </li>
          <li>
            Each question will show your answer, the correct answer (if incorrect), and an explanation (if available).
          </li>
          <li>
            Click <strong>Back to Exam</strong> to close the review window and return to the main platform.
          </li>
        </ol>

        <h3 className="font-semibold underline mb-3">Important Notes</h3>
        <ol className="mb-6 list-decimal list-inside space-y-2">
          <li>
            Use <strong>Save & Leave</strong> periodically to avoid losing progress due to technical issues or emergencies.
          </li>
          <li>
            Once you click <strong>Final Submit</strong> or the timer expires, you cannot return to the exam.
          </li>
          <li>
            For technical issues, contact support immediately. Provide your user ID and mock exam ID for assistance.
          </li>
        </ol>

        {error && (
          <div className="text-red-600 text-center mt-4">{error}</div>
        )}

        <div className="text-center mt-10">
          <button
            onClick={openExamInNewWindow}
            disabled={loading}
            className={`bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 px-8 rounded-md transition ${
              loading ? "opacity-60 cursor-not-allowed" : ""
            }`}
          >
            {loading ? "Preparing Exam..." : "GO TO EXAM"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MockExamLandingPage;