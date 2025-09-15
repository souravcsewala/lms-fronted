import React, { useState, useEffect, useRef, useCallback } from 'react';
import ReactPlayer from 'react-player';
import axios from 'axios';
import debounce from 'lodash/debounce';
import {serverUrl} from "../../global/server"
 import { useSelector } from 'react-redux';

const VideoPlayer = ({ videoUrl, lectureId, classId, userId }) => {
  const [currentTime, setCurrentTime] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState(null);
  const playerRef = useRef(null);
 const {  accessToken } = useSelector((state) => state.auth);
  // Fetch saved progress on mount
  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const response = await axios.get(
          `${serverUrl}/get-video-progress/${userId}/${classId}/${lectureId}`,
           {
  
    headers: {
      'x-auth-token': accessToken
    }
  }
        );
        setCurrentTime(response.data.currentTime || 0);
        setError(null);
      } catch (error) {
        console.error('Error fetching video progress:', error);
        setError('Failed to load video progress.');
      }
    };
    fetchProgress();
  }, [lectureId, classId, userId]);

  // Debounced save progress function
  const debouncedSaveProgress = useCallback(
    debounce(async (playedSeconds) => {
      try {
     await axios.post(
  `${serverUrl}/save-video-progress/${userId}/${classId}/${lectureId}`,
  { currentTime: Math.floor(playedSeconds) },
  {
    headers: {
      'x-auth-token': accessToken
    }
  }
);
        console.log('Progress saved at:', Math.floor(playedSeconds));
      } catch (error) {
        console.error('Error saving video progress:', error);
        setError('Failed to save video progress.');
      }
    }, 60000), 
    [userId, classId, lectureId]
  );

  // Immediate save progress function
  const saveImmediateProgress = useCallback(
    async (playedSeconds) => {
      try {
      await axios.post(
  `${serverUrl}/save-video-progress/${userId}/${classId}/${lectureId}`,
  { currentTime: Math.floor(playedSeconds) },
  {
    headers: {
      'x-auth-token': accessToken
    }
  }
);
        console.log('Immediate save at:', Math.floor(playedSeconds));
      } catch (error) {
        console.error('Error saving video progress:', error);
        setError('Failed to save video progress.');
      }
    },
    [userId, classId, lectureId]
  );

  // Delete progress tracking function
  const deleteProgress = useCallback(async () => {
    try {
     await axios.delete(
  `${serverUrl}/delete-video-progress/${userId}/${classId}/${lectureId}`,
  {
    headers: {
      'x-auth-token': accessToken
    }
  }
);

      console.log('Progress tracking deleted for:', { userId, classId, lectureId });
      setCurrentTime(0); // Reset local state
    } catch (error) {
      console.error('Error deleting video progress:', error);
      setError('Failed to delete video progress.');
    }
  }, [userId, classId, lectureId]);

  
  const handleProgress = ({ playedSeconds }) => {
    setCurrentTime(playedSeconds);
    debouncedSaveProgress(playedSeconds);
  };

  
  const handlePauseOrUnload = useCallback(
    (eventType) => {
      if (playerRef.current) {
        const playedSeconds = playerRef.current.getCurrentTime();
        const duration = playerRef.current.getDuration();

      
        if (eventType === 'ended' && duration && Math.abs(playedSeconds - duration) < 1) {
          deleteProgress(); 
        } else {
          debouncedSaveProgress.flush(); 
          saveImmediateProgress(playedSeconds); 
        }
      }
    },
    [debouncedSaveProgress, saveImmediateProgress, deleteProgress]
  );


  const handleReady = () => {
    if (!isReady && playerRef.current) {
      playerRef.current.seekTo(currentTime, 'seconds');
      setIsReady(true);
    }
  };

 
  useEffect(() => {
    const handleBeforeUnload = () => {
      handlePauseOrUnload('unload');
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      debouncedSaveProgress.flush(); 
    };
  }, [handlePauseOrUnload, debouncedSaveProgress]);

  return (
    <div className="relative">
      {error && (
        <div className="absolute top-0 left-0 right-0 bg-red-100 p-2 text-red-700 text-center">
          {error}
        </div>
      )}
      <ReactPlayer
        ref={playerRef}
        url={videoUrl}
        controls
        width="100%"
        height="100%"
        onProgress={handleProgress}
        onPause={() => handlePauseOrUnload('pause')}
        onEnded={() => handlePauseOrUnload('ended')}
        onReady={handleReady}
        onError={(e) => {
          console.error('Video player error:', e);
          setError('Failed to load video.');
        }}
        config={{
          file: {
            attributes: {
              controlsList: 'nodownload', 
            },
          },
        }}
      />
    </div>
  );
};

export default VideoPlayer;
