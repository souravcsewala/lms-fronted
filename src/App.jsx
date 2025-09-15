import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';



import StudentDashboard from './Components/Dashboard/StudentDashboard'
import Header from './Components/Header/Header'

import AllLiveclasses from './Components/Classes/AllLiveclasses'
import QuestionFilter from './Components/QuestionBank/QuestionFilter';
import Mock from './Components/MockExam/Mock'
import ProgressTracker from './Components/ProgressTracker/ProgressTracker';
import MockExamProgTracker from './Components/MockExamProgTracker/MockExamProgTracker';
import ShowQuestions from './Components/QuestionBank/ShowQuestions';
import LiveRecord from './Components/Classes/LiveRecord';
import Library from './Components/LibraryRoom/Library';
import HelpDesk from './Components/HelpDesk/HelpDesk.jsx';
import StudyMaterials from './Components/StudyMaterials/StudyMaterials.jsx';
import StudentProfile from './Components/StudentProfile/StudentProfile.jsx';
import MainDashboard from './Components/Dashboard/MainDashboard.jsx';
import MockExamLandingPage from './Components/MockExamLandingPage/MockExamLandingPage.jsx';
import Login from "./auth/Login.jsx"
import ForgotPassword from "./auth/ForgotPassword.jsx"
import ResetPassword from "./auth/ResetPassword.jsx"
import AccessDenied from "./AccessDenied.jsx"
import Home from './Components/home/Home.jsx';
import Protected from "./Components/Sidebar/ProtectedRoute.jsx"
import EnrollCourse from "./enrollcourse/EnrollCourse.jsx"
import { useLocation as useReactRouterLocation } from 'react-router-dom';
import Payment from "./payment/Payment.jsx"
import PaymentDetails from './payment/PaymentDetails.jsx';
import CourseExpired from './CourseExpired/CourseExpired.jsx';
import CourseExpireGuard from './CourseExpired/CourseExpireGuard.jsx';
import TopicLecture from './Components/TopicLecture/TopicLecture.jsx';

function LayoutWrapper() {
  const location = useReactRouterLocation();
  // const [showSidebar, setShowSidebar] = useState(false);

  // const toggleSidebar = () => setShowSidebar(prev => !prev);


 const hiddenLayoutRoutes = ['/', '/login', '/forgot-password'];
  const hideLayout = hiddenLayoutRoutes.includes(location.pathname) || location.pathname.match(/^\/mock-exam\/[^/]+\/[^/]+$/) || location.pathname.match(/^\/forgot-password\/[^/]+$/);

  return (
    <>
      {!hideLayout && <Header />}
     

      <div className={`${!hideLayout ? 'max-w-7xl mx-auto px-4 mt-16 md:mt-5 sm:px-6 lg:px-8' : ''}`}>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/login' element={<Login />} />
          <Route path='/forgot-password' element={<ForgotPassword />} />
          <Route path='/forgot-password/:token' element={<ResetPassword />} />
          <Route path="/access-denied" element={<AccessDenied />} />


            <Route
  path="/course-expired"
  element={
    <CourseExpireGuard>
      <CourseExpired />
    </CourseExpireGuard>
  }
/>


           <Route
  path="/payment-status"
  element={
   
<Payment/>
 
  }
/>       

                 <Route
  path="/payment-details/:orderId"
  element={
   
<PaymentDetails/>
 
  }
/>  



      <Route path="/dashboard" element={<Protected isStudentRoute={true}><MainDashboard /></Protected>} /> 

      {/* <Route path="/dashboard" element={<MainDashboard />} /> */}
       <Route path="/enroll-course" element={<Protected isStudentRoute={true}><EnrollCourse /></Protected>} />



 <Route path="/verified-student/dashboard/course/:courseId" element={<Protected isStudentRoute={true}><StudentDashboard /></Protected>} />

 <Route path="/mock-exam/:courseId" element={<Protected isStudentRoute={true}><MockExamLandingPage  /></Protected>} />

  <Route path="/mock-exam/:courseId/:mockId" element={<Protected isStudentRoute={true}>
    <Mock />
    </Protected>} />

  <Route path="/live-record/:courseId" element={<Protected isStudentRoute={true}>
    
    <LiveRecord  />
  
  </Protected>} />


   <Route path="/topic-lectures/:courseId" element={<Protected isStudentRoute={true}>
    
    <TopicLecture  />
  
  </Protected>} />


   <Route path="/study-materials/:courseId" element={<Protected isStudentRoute={true}>
    
    <StudyMaterials />
  
  </Protected>} />



 <Route
  path="/all-live-classes/:courseId"
  element={
    <Protected isStudentRoute={true}>
      <AllLiveclasses />
    </Protected>
  }
/>


 <Route
  path="/library-room/:courseId"
  element={
    <Protected isStudentRoute={true}>
    <Library/>
    </Protected>
  }
/>






          <Route
  path="/question-bank/:courseId"
  element={
    <Protected isStudentRoute={true}>
      <QuestionFilter />
    </Protected>
  }
/>

<Route
  path="/progress-tracker/:courseId"
  element={
    <Protected isStudentRoute={true}>
      <ProgressTracker />
    </Protected>
  }
/>

<Route
  path="/mock-exam-score/:courseId"
  element={
    <Protected isStudentRoute={true}>
      <MockExamProgTracker />
    </Protected>
  }
/>
          <Route path="/show-questions" element={<ShowQuestions />} />
        
       
          <Route path='/help-desk' element={<HelpDesk />} />

      <Route
  path="/study-materials"
  element={
    <Protected isStudentRoute={true}>
      <StudyMaterials />
    </Protected>
  }
/>

          <Route path='/student-profile' element={<StudentProfile />} />
        </Routes>
      </div>
    </>
  );
}

function App() {
  return (
    <Router>
      <LayoutWrapper />
    </Router>
  );
}

export default App;
