import React, { useState } from 'react';
import { ActivityType } from '../types';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (activity: ActivityType, note: string | null) => Promise<void>;
}

const ReportModal: React.FC<ReportModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [selectedActivity, setSelectedActivity] = useState<ActivityType | null>(null);
  const [note, setNote] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!selectedActivity) {
      setError("Please select an activity type.");
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      await onSubmit(selectedActivity, note.trim() === '' ? null : note.trim());
      handleClose();
    } catch (e) {
        if (e instanceof Error) {
            setError(e.message);
        } else {
            setError('An unknown error occurred.');
        }
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleClose = () => {
      setSelectedActivity(null);
      setNote('');
      setError(null);
      setIsLoading(false);
      onClose();
  }

  const activityOptions = Object.values(ActivityType);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4" onClick={handleClose}>
      <div 
        className="bg-gray-800/60 backdrop-blur-2xl rounded-2xl shadow-2xl p-6 w-full max-w-md border border-white/10 transform transition-all animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">New Report ✨</h2>
          <button onClick={handleClose} className="text-gray-400 hover:text-white text-2xl">&times;</button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">What's happening?</label>
            <div className="grid grid-cols-2 gap-2">
              {activityOptions.map(activity => (
                <button
                  key={activity}
                  onClick={() => setSelectedActivity(activity)}
                  className={`px-4 py-2.5 text-sm rounded-lg transition-all duration-200 border ${selectedActivity === activity ? 'bg-purple-600 text-white border-purple-500 shadow-lg' : 'bg-gray-700/50 hover:bg-gray-700 border-transparent text-gray-200'}`}
                >
                  {activity}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="note" className="block text-sm font-medium text-gray-300 mb-2">Optional Note (spill the tea ☕)</label>
            <textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Near the main gate..."
              rows={3}
              className="w-full bg-gray-900/70 border border-gray-600 rounded-lg p-3 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-shadow"
            />
          </div>
        </div>

        {error && <p className="text-red-400 text-sm mt-4 text-center">{error}</p>}
        
        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <button 
            onClick={handleClose} 
            className="w-full sm:w-1/2 px-4 py-2.5 bg-gray-600/50 text-white rounded-lg hover:bg-gray-600 transition-colors duration-200 disabled:opacity-50 border border-white/10"
            disabled={isLoading}
          >
            Cancel
          </button>
          <button 
            onClick={handleSubmit} 
            className="w-full sm:w-1/2 px-4 py-2.5 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 transition-all duration-200 flex items-center justify-center disabled:bg-purple-800/50 disabled:cursor-not-allowed"
            disabled={isLoading || !selectedActivity}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Submitting...
              </>
            ) : "Submit Report 🚀"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportModal;