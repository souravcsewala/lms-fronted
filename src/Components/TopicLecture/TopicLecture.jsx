import React, { useState, useEffect, useRef } from 'react';
import { FiChevronDown, FiChevronUp, FiPlayCircle, FiPlay } from 'react-icons/fi';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { serverUrl } from '../../global/server';
import { motion, AnimatePresence } from 'framer-motion';

const TopicLecture = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [activeVideo, setActiveVideo] = useState(null);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openModules, setOpenModules] = useState({});
  const [videoDurations, setVideoDurations] = useState({});
  const [totalModuleVideos, setTotalModuleVideos] = useState(0);
  const [totalVideos, setTotalVideos] = useState(0);
  const [modulesDropdownOpen, setModulesDropdownOpen] = useState(false);
  const { id, accessToken, fullName } = useSelector((state) => state.auth);
  const videoRefs = useRef({});
  const videoPlayerRef = useRef(null); // Ref for the video player element
  const [isPlaying, setIsPlaying] = useState(false); // Track playback state

  const [courseInfo, setCourseInfo] = useState({
    courseName: '',
    courseDeadline: '',
    courseId: '',
    isFree: false,
  });
  const [courseInfoLoading, setCourseInfoLoading] = useState(true);
  const [courseInfoError, setCourseInfoError] = useState(null);

  const [sidebarState, setSidebarState] = useState('collapsed'); // 'collapsed', 'expanded', 'moduleSelected'
  const [selectedModuleTitle, setSelectedModuleTitle] = useState(null);

  const formatDuration = (seconds) => {
    if (isNaN(seconds)) return '00:00:00';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const calculateModuleVideos = (moduleTitle) => {
    if (!moduleTitle) return 0;
    return modules.reduce(
      (acc, mod) =>
        mod.moduleTitle === moduleTitle ? acc + (Array.isArray(mod.prelectures) ? mod.prelectures.length : 0) : acc,
      0
    );
  };

  const fetchCourseInfo = async () => {
    try {
      const response = await axios.get(`${serverUrl}/course-info/${courseId}/${id}`, {
        headers: {
          'x-auth-token': accessToken,
        },
      });
      setCourseInfo({
        courseName: response.data.courseName,
        courseDeadline: new Date(response.data.courseDeadline)
          .toLocaleDateString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
          })
          .split('/')
          .join('-'),
        courseId: response.data.courseId,
        isFree: response.data.isFree,
      });
      setCourseInfoLoading(false);
    } catch (err) {
      setCourseInfoError(err.response?.data?.message || 'Failed to fetch course info');
      setCourseInfoLoading(false);
    }
  };

  useEffect(() => {
    const fetchPreLectureVideos = async () => {
      try {
        const response = await axios.get(`${serverUrl}/get/pre-lecture/${courseId}`, {
          headers: {
            'x-auth-token': accessToken,
          },
        });

        const modulesData = response.data.data;
        setModules(modulesData);

        const totalVideos = modulesData.reduce(
          (acc, mod) => acc + (Array.isArray(mod.prelectures) ? mod.prelectures.length : 0),
          0
        );
        setTotalVideos(totalVideos);

        const initialOpenModules = modulesData.reduce((acc, mod) => {
          const hasVideos = Array.isArray(mod.prelectures) && mod.prelectures.length > 0;
          return hasVideos ? { ...acc, [mod.moduleTitle]: false } : acc;
        }, {});
        setOpenModules(initialOpenModules);

        const firstLecture = modulesData
          .flatMap((mod) =>
            Array.isArray(mod.prelectures)
              ? mod.prelectures.map((lecture) => ({ ...lecture, moduleTitle: mod.moduleTitle }))
              : []
          )
          .find((lecture) => lecture);

        if (firstLecture) {
          const moduleVideoCount = calculateModuleVideos(firstLecture.moduleTitle);
          setTotalModuleVideos(moduleVideoCount);
          setActiveVideo({
            id: firstLecture._id,
            title: firstLecture.lectureTitle,
            moduleTitle: firstLecture.moduleTitle,
            duration: '00:00:00',
            videoUrl: firstLecture.videoUrl,
          });
        }

        modulesData.forEach((mod) => {
          if (Array.isArray(mod.prelectures)) {
            mod.prelectures.forEach((lecture) => {
              const video = document.createElement('video');
              videoRefs.current[lecture._id] = video;
              video.src = lecture.videoUrl;
              video.preload = 'metadata';
              video.onloadedmetadata = () => {
                setVideoDurations((prev) => ({
                  ...prev,
                  [lecture._id]: formatDuration(video.duration),
                }));
                if (firstLecture && firstLecture._id === lecture._id) {
                  setActiveVideo((prev) => ({
                    ...prev,
                    duration: formatDuration(video.duration),
                  }));
                }
              };
            });
          }
        });
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || 'Failed to fetch pre-lecture videos');
      } finally {
        setLoading(false);
      }
    };

    fetchCourseInfo();
    fetchPreLectureVideos();

    return () => {
      Object.values(videoRefs.current).forEach((video) => {
        video.src = '';
        video.onloadedmetadata = null;
      });
    };
  }, [courseId, accessToken, id]);

  const handleSelectModuleClick = () => setSidebarState('expanded');
  const handleModuleClick = (moduleTitle) => {
    setSelectedModuleTitle(moduleTitle);
    setSidebarState('moduleSelected');
    setOpenModules({ [moduleTitle]: true });
  };
  const handleChangeModule = () => {
    setSidebarState('expanded');
    setSelectedModuleTitle(null);
    setOpenModules({});
  };

  const handleVideoSelect = (lecture, moduleTitle) => {
    const moduleVideoCount = calculateModuleVideos(moduleTitle);
    setTotalModuleVideos(moduleVideoCount);
    setActiveVideo({
      id: lecture._id,
      title: lecture.lectureTitle,
      moduleTitle,
      duration: videoDurations[lecture._id] || '00:00:00',
      videoUrl: lecture.videoUrl,
    });
  };

  // Handle play and pause events to track playback state
  const handlePlay = () => setIsPlaying(true);
  const handlePause = () => setIsPlaying(false);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;
  if (modules.length === 0)
    return (
      <div className="bg-gray-50 min-h-screen font-sans p-4 sm:p-6 lg:p-8">
        <header className="mb-4 bg-gradient-to-r from-blue-50 to-cyan-50 py-2 px-6 rounded-xl shadow-md border-l-4 border-blue-500 transform hover:scale-[1.01] transition-all duration-300 flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold text-blue-700">Welcome {fullName}</h2>
            {courseInfoLoading ? (
              <p>Loading course info...</p>
            ) : courseInfoError ? (
              <p className="text-red-600">{courseInfoError}</p>
            ) : (
              <>
                <h1 className="text-2xl font-bold text-gray-900 mt-1">{courseInfo.courseName}</h1>
                <p className="text-gray-600 mt-2 flex items-center">
                  <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  {courseInfo.isFree ? 'Free Course - Lifetime Access' : `Course deadline: ${courseInfo.courseDeadline}`}
                </p>
              </>
            )}
          </div>
          <button
            className="bg-blue-500 text-white text-lg font-bold px-4 py-3 rounded-md hover:bg-blue-800 transition mt-7 hover:cursor-pointer flex items-center gap-2"
            onClick={() => navigate(-1)}
          >
            Back
          </button>
        </header>
        <div className="mb-2">
          <p className="text-sm text-gray-600">Total Topic Lectures Videos: 0</p>
        </div>
        <div className="text-center text-gray-600 text-lg">No pre-lecture videos for this course</div>
      </div>
    );

  const modulesWithVideos = modules.filter((module) => Array.isArray(module.prelectures) && module.prelectures.length > 0);

  if (modulesWithVideos.length === 0)
    return (
      <div className="bg-gray-50 min-h-screen font-sans p-4 sm:p-6 lg:p-8">
        <header className="mb-4 bg-gradient-to-r from-blue-50 to-cyan-50 py-2 px-6 rounded-xl shadow-md border-l-4 border-blue-500 transform hover:scale-[1.01] transition-all duration-300 flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold text-blue-700">Welcome {fullName}</h2>
            {courseInfoLoading ? (
              <p>Loading course info...</p>
            ) : courseInfoError ? (
              <p className="text-red-600">{courseInfoError}</p>
            ) : (
              <>
                <h1 className="text-2xl font-bold text-gray-900 mt-1">{courseInfo.courseName}</h1>
                <p className="text-gray-600 mt-2 flex items-center">
                  <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  {courseInfo.isFree ? 'Free Course - Lifetime Access' : `Course deadline: ${courseInfo.courseDeadline}`}
                </p>
              </>
            )}
          </div>
          <button
            className="bg-blue-500 text-white text-lg font-bold px-4 py-3 rounded-md hover:bg-blue-800 transition mt-7 hover:cursor-pointer flex items-center gap-2"
            onClick={() => navigate(-1)}
          >
            Back
          </button>
        </header>
        <div className="mb-2">
          <p className="text-sm text-gray-600">Total Topic Lecture Videos: 0</p>
        </div>
        <div className="text-center text-gray-600 text-lg">No pre-lecture videos available for this course</div>
      </div>
    );

  return (
    <div className="bg-gray-50 min-h-screen font-sans p-4 sm:p-6 lg:p-8">
      <style>
        {`
          video {
            user-select: none;
            -webkit-user-select: none;
            -moz-user-select: none;
            -ms-user-select: none;
          }
        `}
      </style>

      <header className="mb-4 bg-gradient-to-r from-blue-50 to-cyan-50 py-2 px-6 rounded-xl shadow-md border-l-4 border-blue-500 flex items-start justify-between">
        <div>
          <h2 className="text-lg font-semibold text-blue-700">Welcome {fullName}</h2>
          {courseInfoLoading ? (
            <p>Loading course info...</p>
          ) : courseInfoError ? (
            <p className="text-red-600">{courseInfoError}</p>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-gray-900 mt-1">{courseInfo.courseName}</h1>
              <p className="text-gray-600 mt-2 flex items-center">
                <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                {courseInfo.isFree ? 'Free Course - Lifetime Access' : `Course deadline: ${courseInfo.courseDeadline}`}
              </p>
            </>
          )}
        </div>
        <button
          className="bg-blue-500 text-white text-lg font-bold px-4 py-3 rounded-md hover:bg-blue-800 transition mt-7 flex items-center gap-2"
          onClick={() => navigate(-1)}
        >
          Back
        </button>
      </header>

      <div className="mb-2">
        <p className="text-sm text-gray-600">Total Topic Lecture Videos: {totalVideos}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-1">
          <AnimatePresence initial={false}>
            {sidebarState === 'collapsed' && (
              <motion.button
                key="select-module"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="w-full bg-cyan-600 text-white text-lg font-bold py-4 rounded-lg shadow-lg hover:bg-cyan-700 transition-all flex items-center justify-between px-6"
                onClick={handleSelectModuleClick}
              >
                1. Select Module <FiChevronDown size={24} />
              </motion.button>
            )}
            {sidebarState === 'expanded' && (
              <motion.div
                key="module-list"
                initial={{ opacity: 0, x: -40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 40 }}
                transition={{ duration: 0.3 }}
                className="bg-white rounded-lg shadow-lg p-0 overflow-hidden"
              >
                <div className="bg-cyan-600 text-white text-lg font-bold py-4 px-6 flex items-center justify-between">
                  1. Select Module
                  <button onClick={() => setSidebarState('collapsed')} className="ml-2"><FiChevronUp size={24} /></button>
                </div>
                <div className="divide-y divide-gray-200">
                  {modulesWithVideos.map((mod, idx) => (
                    <button
                      key={mod.moduleTitle}
                      className="w-full text-left px-6 py-4 hover:bg-cyan-50 focus:bg-cyan-100 transition-all font-semibold text-cyan-700 text-base"
                      onClick={() => handleModuleClick(mod.moduleTitle)}
                    >
                      {mod.moduleTitle || `Module ${idx + 1}`}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
            {sidebarState === 'moduleSelected' && selectedModuleTitle && (
              <motion.div
                key="selected-module"
                initial={{ opacity: 0, x: -40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 40 }}
                transition={{ duration: 0.3 }}
                className="bg-white rounded-lg shadow-lg p-0 overflow-hidden"
              >
                <div className="bg-cyan-600 text-white text-lg font-bold py-4 px-6 flex items-center justify-between">
                  {selectedModuleTitle}
                  <button onClick={handleChangeModule} className="ml-2 text-white hover:text-cyan-200"><FiChevronDown size={24} /></button>
                </div>
                <div className="p-0">
                  <h3 className="text-md font-semibold text-gray-700 px-6 py-3">Topic Videos</h3>
                  <div className="space-y-1 max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 pr-2">
                    {modulesWithVideos.find((mod) => mod.moduleTitle === selectedModuleTitle)?.prelectures.map((lecture) => (
                      <motion.div
                        key={lecture._id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ duration: 0.2 }}
                        className={`px-6 py-3 rounded-lg flex items-center cursor-pointer transition-all duration-300 ${activeVideo?.id === lecture._id ? 'bg-green-50 border-l-4 border-green-500 shadow' : 'hover:bg-gray-100'}`}
                        onClick={() => handleVideoSelect(lecture, selectedModuleTitle)}
                      >
                        <FiPlayCircle size={28} className={`flex-shrink-0 transition-colors duration-300 ${activeVideo?.id === lecture._id ? 'text-green-500' : 'text-gray-400 group-hover:text-cyan-600'}`} />
                        <div className="ml-3">
                          <p className={`font-medium transition-colors duration-300 ${activeVideo?.id === lecture._id ? 'text-green-700' : 'text-gray-800 group-hover:text-cyan-700'}`}>{selectedModuleTitle} - {lecture.lectureTitle}</p>
                          <p className="text-xs text-gray-500">{videoDurations[lecture._id] || '00:00:00'}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="lg:col-span-2">
          <div className="flex items-center text-gray-600 mb-2">
            <FiPlayCircle className="mr-2" size={20} />
            <p>
              {activeVideo?.moduleTitle
                ? activeVideo?.title
                  ? `${activeVideo.moduleTitle} - ${activeVideo.title}, ${activeVideo.duration || '00:00:00'}`
                  : `${activeVideo.moduleTitle}, Total Module Videos: ${totalModuleVideos}`
                : `Select a module or video, 00:00:00, Total Module Videos: ${totalModuleVideos}`}
            </p>
          </div>
          <div className="w-full aspect-video bg-black rounded-lg flex items-center justify-center border border-gray-200">
            {activeVideo?.videoUrl ? (
              <video
                ref={videoPlayerRef}
                controls
                controlsList="nodownload"
                className="w-full h-full rounded-lg"
                src={activeVideo.videoUrl}
                onPlay={handlePlay}
                onPause={handlePause}
                onContextMenu={(e) => e.preventDefault()}
              />
            ) : (
              <div className="w-20 h-20 md:w-28 md:h-28 bg-black bg-opacity-50 rounded-full flex items-center justify-center cursor-pointer border-2 border-white">
                <FiPlay size={40} className="text-white ml-1" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopicLecture;