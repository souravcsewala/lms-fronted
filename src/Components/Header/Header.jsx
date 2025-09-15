import React, { useState, useRef, useEffect } from 'react';
import { Link } from "react-router-dom";
import { useDispatch } from 'react-redux'; 
import { logout } from '../../Components/redux/authSlice';
import logo from '../../assets/Logo/Farz_logo.png';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

const Header = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const dispatch = useDispatch(); 
  const { fullName } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  
  const studentName = fullName || '';

  const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    if (dropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownOpen]);

  const handleLogout = () => {
    dispatch(logout()); 
    setDropdownOpen(false); 
    navigate('/login');
  };

  return (
    <>
      <div className="fixed top-0 left-0 right-0 z-50 bg-white border-b-2 border-blue-400 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center p-4">
          <Link to="/">
            <img src={logo} alt="Logo" className="h-16 w-28" />
          </Link>
          <div
            className="relative"
            ref={dropdownRef}
          >
            <div 
              onClick={toggleDropdown}
              className={`flex items-center px-4 py-2 rounded-full cursor-pointer transition-all duration-300 ${dropdownOpen ? 'bg-blue-500 text-white shadow-lg' : 'bg-gradient-to-r from-blue-100 to-cyan-50 text-blue-800 hover:shadow-md'}`}
            >
              <div className="mr-2 w-8 h-8 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold">
                {studentName.charAt(0)}
              </div>
              <span className="font-semibold">{studentName}</span>
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                className={`h-4 w-4 ml-2 transition-transform duration-300 ${dropdownOpen ? 'rotate-180' : ''}`} 
                viewBox="0 0 20 20" 
                fill="currentColor"
              >
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </div>
            
            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg border border-gray-100 shadow-xl overflow-hidden transition-all duration-300 transform origin-top-right">
                <div className="py-2 bg-gradient-to-r from-blue-50 to-cyan-50 border-b border-gray-100">
                  <p className="text-sm text-gray-500 px-4">Signed in as</p>
                  <p className="text-sm font-medium text-gray-800 px-4">{studentName}</p>
                </div>
                <ul className="py-2">
                  <li className="cursor-pointer bg-blue-50 rounded-2xl mx-2 my-1 px-4 py-2 hover:text-blue-600">
                    <Link to="/dashboard" onClick={() => setDropdownOpen(false)}>Dashboard</Link>
                  </li>
                  <li className="cursor-pointer bg-blue-50 rounded-2xl mx-2 my-1 px-4 py-2 hover:text-blue-600">
                    <Link to="/enroll-course" onClick={() => setDropdownOpen(false)}>Enrolled Courses</Link>
                  </li>
                  <li className="cursor-pointer bg-blue-50 rounded-2xl mx-2 my-1 px-4 py-2 hover:text-blue-600">
                    <Link to="/student-profile" onClick={() => setDropdownOpen(false)}>My Profile</Link>
                  </li>
                  <li className="cursor-pointer bg-blue-50 rounded-2xl mx-2 my-1 px-4 py-2 hover:text-blue-600">
                    <Link to="/payment-status" onClick={() => setDropdownOpen(false)}>Payment Status</Link>
                  </li>
                </ul>
                <button 
                  onClick={handleLogout} 
                  className="w-full text-left px-4 py-3 hover:bg-red-50 text-gray-700 hover:text-red-600 transition-colors flex items-center"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
                  </svg>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <div className="h-24"></div>
    </>
  );
}

export default Header;