import React from "react";
import { FiArrowLeft } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const HelpDesk = () => {
    const navigate = useNavigate();

    const handleBackClick = () => {
        navigate(-1);
    };

    return (
        <div className="py-6 md:py-10 pt-0 bg-gradient-to-b from-white to-blue-50 min-h-screen">

      {/* Page Header */}
      <div className="mb-8 bg-gradient-to-r from-blue-50 to-cyan-50 p-6 rounded-xl shadow-md border-l-4 border-blue-500 transform hover:scale-[1.01] transition-all duration-300">
        <div className="flex items-center mb-4">
          <button 
            onClick={handleBackClick}
            className="flex items-center text-blue-600 font-medium hover:text-blue-800 transition-colors group"
          >
            <FiArrowLeft className="mr-2 group-hover:-translate-x-1 transition-transform duration-300" />
            Back to overview
          </button>
        </div>
      </div>

          {/* Video Section */}
          <div className="w-full">
            <h2 className="text-3xl font-bold mb-10 mt-10 md:mb-12 md:mt-16 text-center">Step-by-Step Guide Video</h2>
            <div className="w-auto h-screen rounded-lg overflow-hidden">
              <iframe
                className="w-full h-full"
                src="https://www.youtube.com/embed/55FhP45qQjA?si=DAliw83adgc8V3XL"
                title="Helpdesk Guide"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
          </div>
    
          {/* Chat Section */}
<div className="flex flex-col justify-center items-center mt-12">
  <h2 className="text-3xl font-bold mb-10 mt-10 md:mb-6 md:mt text-center">Want more help?</h2>
  <p className="text-gray-600 mb-4 text-xl text-center">
    If you still have questions or need personalized support, feel free to reach out to our helpdesk.
  </p>
  <button className="bg-blue-500 text-white text-lg mt-4 px-5 py-2 rounded-md hover:bg-blue-900 transition hover:cursor-pointer">
    Chat with us
  </button>
</div>

        </div>
      );
    };
    
export default HelpDesk;