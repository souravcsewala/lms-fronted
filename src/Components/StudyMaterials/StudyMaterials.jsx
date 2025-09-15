import React, { useState, useEffect } from 'react';
import { FaFilePdf } from 'react-icons/fa';
import { useParams } from 'react-router-dom';
import { HiOutlineLibrary } from 'react-icons/hi';
import axios from 'axios';
import { serverUrl } from '../../global/server';
import AllpageHeader from '../common/AllpageHeader';
import { useSelector } from 'react-redux';

const StudyMaterials = () => {
  const [notes, setNotes] = useState([]);
  const [selectedPdf, setSelectedPdf] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { courseId } = useParams();
  const { accessToken } = useSelector((state) => state.auth);

  const fetchNotes = async (title = '') => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${serverUrl}/get-note/${courseId}`,
        {
          params: { title },
          headers: {
            'x-auth-token': accessToken
          }
        }
      );

      if (response.data.success) {
        setNotes(response.data.notes);
      } else {
        setError(response.data.message || 'Failed to fetch notes');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching notes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (courseId) {
      fetchNotes(searchTerm);
    }
  }, [courseId, searchTerm]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  return (
    <div className="py-6 md:py-10 pt-0 bg-gradient-to-b from-white to-blue-50 min-h-screen">
      <AllpageHeader courseId={courseId} />

      <h1 className="text-3xl font-bold mb-10 mt-10 md:mb-16 md:mt-12 text-center flex items-center justify-center gap-3">
        <HiOutlineLibrary />
        Notes Library
      </h1>

      <div className="max-w-md mx-auto mb-6">
        <input
          type="text"
          value={searchTerm}
          onChange={handleSearch}
          placeholder="Search notes by title..."
          className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {loading && <p className="text-center text-gray-600">Loading notes...</p>}
      {error && <p className="text-center text-red-600">{error}</p>}

      {!loading && !error && notes.length === 0 && (
        <p className="text-center text-gray-600">No notes found for this course.</p>
      )}

      {!loading && !error && notes.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 mt-10">
          {notes.map((note) => (
            <div
              key={note._id}
              className="bg-white rounded-2xl shadow-md p-5 flex flex-col justify-around relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-2 rounded-t-2xl bg-gradient-to-r from-blue-600 to-cyan-500" />
              <div className="pt-3">
                <h2 className="text-lg font-semibold text-gray-800 mb-2">{note.title}</h2>
                <p className="text-m text-gray-600 mb-4">
                  {note.description || 'No description available'}
                </p>
              </div>
              <button
                onClick={() => setSelectedPdf(note.url)}
                className="mt-8 flex items-center justify-center gap-2 bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                disabled={!note.url}
              >
                <FaFilePdf className="text-xl" />
                View PDF
              </button>
            </div>
          ))}
        </div>
      )}

      {selectedPdf && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 's' || e.key === 'u')) {
              e.preventDefault();
            }
          }}
          tabIndex={0}
        >
          <div className="bg-white rounded-xl shadow-lg w-full max-w-4xl h-[90vh] relative overflow-hidden flex flex-col">
            <button
              onClick={() => setSelectedPdf(null)}
              className="absolute top-2 right-2 text-gray-600 hover:text-red-600 text-lg font-bold z-10"
            >
              ✕
            </button>
            <iframe
              src={selectedPdf + '#toolbar=0&navpanes=0&scrollbar=0'}
              className="w-full h-full"
              title="PDF Viewer"
              frameBorder="0"
              allow="fullscreen"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default StudyMaterials;
