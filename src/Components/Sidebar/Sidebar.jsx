import React from 'react';
import { Link } from 'react-router-dom';

const Sidebar = ({ onClose }) => {
  return (
    <div className="fixed top-16 left-0 pt-12 w-64 p-4 h-full bg-white shadow-lg z-40 ">
      <div className="flex justify-between">
      {/* Close button */}
      <button
        className="text-sm text-red-500 hover:text-red-700 absolute top-4 pt-6 right-4"
        onClick={onClose}
      >
        ✖
      </button>


      <h2 className="text-blue-600 px-4 py-2 font-bold mb-8">Student Panel</h2>
      </div>
      <ul className="space-y-4">
        <li className="cursor-pointer bg-blue-50 rounded-2xl px-4 py-2 hover:text-blue-600"><Link to="/dashboard" onClick={onClose}>Dashboard</Link></li>
        <li className="cursor-pointer bg-blue-50 rounded-2xl px-4 py-2 hover:text-blue-600"><Link to="/enroll-course" onClick={onClose}>Enrolled Courses</Link></li>
        <li className="cursor-pointer bg-blue-50 rounded-2xl px-4 py-2 hover:text-blue-600"><Link to="/student-profile" onClick={onClose}>My Profile</Link></li>
        <li className="cursor-pointer bg-blue-50 rounded-2xl px-4 py-2 hover:text-blue-600"><Link to="/payment-status" onClick={onClose}>Payment Status</Link></li>
      </ul>
    </div>
  );
};

export default Sidebar;