import { useLocation, Navigate } from 'react-router-dom';

const CourseExpireGuard = ({ children }) => {
  const location = useLocation();
  const state = location.state;

  if (!state || !state.fromExpiredRoute || !state.expiredCourseId) {
    return <Navigate to="/enroll-course" replace />;
  }

  return children;
};

export default CourseExpireGuard;
