import { Link } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import { useSelector } from "react-redux";

const StudentProfile = () => {
  const {
    fullName,
    email,
    phone,
    isAuthenticated,
  } = useSelector((state) => state.auth);

 
  if (!isAuthenticated) {
    return (
      <div className="text-center py-10 text-red-600 text-xl">
        Please log in to view your profile.
      </div>
    );
  }

  return (
    <div className="py-6 md:py-10 pt-0 bg-gradient-to-br from-white to-blue-50 min-h-screen">
      {/* Page Header */}
      <div className="mb-8 bg-gradient-to-r from-blue-100 to-cyan-100 p-6 rounded-xl shadow-md border-l-4 border-blue-500 transform hover:scale-[1.01] transition-all duration-300">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold text-gray-900 mt-1">My Profile</h1>
          <Link
            to="/"
            className="flex items-center text-blue-700 font-medium hover:text-blue-900 transition-colors group"
          >
            <FiArrowLeft className="mr-2 group-hover:-translate-x-1 transition-transform duration-300" />
            Back to overview
          </Link>
        </div>
      </div>

      <div className="w-full md:w-4/5 lg:w-3/5 bg-white mx-auto p-20 rounded-xl shadow-2xl border border-blue-100">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <img
            src="/default-profile.jpg" // Use a dynamic or default image
            alt="Candidate"
            className="w-32 h-32 rounded-full object-cover border-4 border-blue-200 shadow-md"
          />
          <div>
            <h2 className="text-2xl font-bold text-blue-900 mb-1">{fullName}</h2>
            <p className="text-xl mt-4 text-gray-600">
              <strong className="text-gray-700">Email Id:</strong> {email}
            </p>
            <p className="text-xl text-gray-600">
              <strong className="text-gray-700">Contact No:</strong> {phone}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;
