import React from 'react';
import { Link } from 'react-router-dom';
import logo from "../../assets/Logo/Farz_logo.png"

const Home = () => {


 

  return (
    <div className="w-full h-[100vh] flex justify-center items-center bg-[#dee7dd] dark:bg-custum-hover-dark">
      <div className="flex flex-col justify-center items-center space-y-28">
        <img src={logo} alt="logo" className="w-64"/>
        <h1 className="text-white text-xl uppercase font-bold tracking-widest">FARZ ACADEMY student panel</h1>
        <Link to="/dashboard" className="border border-orange-700 text-gray-600 font-semibold dark:text-gray-300 uppercase flex items-center justify-center  px-4 py-2 rounded text-xs">
          Go To Dashboard
        </Link>
      </div>
    </div>
  );
};

export default Home;
