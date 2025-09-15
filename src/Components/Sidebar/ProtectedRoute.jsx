import { useSelector, useDispatch } from 'react-redux';
import { Navigate, Outlet, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { checkTokenExpiration } from '../redux/authSlice';
import axios from 'axios';
import { serverUrl } from './../../global/server';

const Protected = ({ isStudentRoute = false, children, courseId }) => {
  const dispatch = useDispatch();
  const { isAuthenticated, role, id } = useSelector((state) => state.auth);
  const [isCourseExpired, setIsCourseExpired] = useState(null);
  const params = useParams();
  const effectiveCourseId = courseId || params.courseId;

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(checkTokenExpiration());

      // Only check course access if courseId is available
      if (effectiveCourseId && id) {
        const checkCourseAccess = async () => {
          try {
            const response = await axios.get(
              `${serverUrl}/enrollment-status/${effectiveCourseId}/${id}`
            );
            const { enrolled, isExpired, isFree } = response.data;

            if (role === 'student') {
              if (!isFree && (!enrolled || isExpired)) {
                setIsCourseExpired(true);
              } else {
                setIsCourseExpired(false);
              }
            } else if (role === 'user') {
              if (!isFree) {
                setIsCourseExpired(true);
              } else {
                setIsCourseExpired(false);
              }
            } else {
              setIsCourseExpired(false); 
            }
          } catch (error) {
            console.error('Error checking enrollment status:', error);
            setIsCourseExpired(true);
          }
        };
        checkCourseAccess();
      } else {
     
        setIsCourseExpired(false);
      }
    }
  }, [isAuthenticated, dispatch, effectiveCourseId, id, role]);

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (isStudentRoute && role !== 'student' && role !== 'user') {
    return <Navigate replace to="/access-denied" />;
  }

  if (isStudentRoute && effectiveCourseId && isCourseExpired === true) {
    return (
      <Navigate
        to="/course-expired"
        replace
        state={{
          fromExpiredRoute: true,
          expiredCourseId: effectiveCourseId,
        }}
      />
    );
  }

  if (isStudentRoute && effectiveCourseId && isCourseExpired === null) {
    return null; 
  }

  return children ? children : <Outlet />;
};

export default Protected;
