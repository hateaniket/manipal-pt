import React, { useState, useEffect, useCallback } from 'react';
import ReportFeed from './components/ReportFeed';
import ReportModal from './components/ReportModal';
import MapView from './components/MapView';
import { Report, ActivityType, Coordinates } from './types';
import { generateReportSummary, reverseGeocode } from './services/geminiService';
import { getReports, addReport } from './services/reportService';

type View = 'feed' | 'map';

const App: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeView, setActiveView] = useState<View>('feed');
  const [focusedReportId, setFocusedReportId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchReports = useCallback(async () => {
    try {
      const latestReports = await getReports();
      // The service returns an empty array if data hasn't changed.
      // This prevents re-rendering the entire list on every poll.
      if (latestReports.length > 0) {
        setReports(latestReports.sort((a, b) => b.timestamp - a.timestamp));
      }
      setError(null); // Clear previous errors on successful fetch
    } catch (err) {
      setError("Couldn't connect to the live feed. Please check your connection.");
      console.error(err);
    }
  }, []);

  // Effect for loading data and polling for updates from the backend
  useEffect(() => {
    fetchReports(); // Initial load
    const pollInterval = setInterval(fetchReports, 5000); // Poll every 5 seconds

    return () => clearInterval(pollInterval);
  }, [fetchReports]);


  const getGeoLocation = (): Promise<Coordinates> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation is not supported by your browser."));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        () => {
          reject(new Error("Unable to retrieve your location. Please enable location permissions."));
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    });
  };

  const handleReportSubmit = async (activity: ActivityType, note: string | null) => {
      const location = await getGeoLocation();
      const [summary, locationName] = await Promise.all([
        generateReportSummary(activity, note),
        reverseGeocode(location)
      ]);
      
      const newReport: Report = {
        id: new Date().toISOString(),
        activity,
        summary,
        location,
        locationName,
        timestamp: Date.now(),
      };
      
      try {
        const updatedReports = await addReport(newReport);
        setReports(updatedReports.sort((a, b) => b.timestamp - a.timestamp));
        setIsModalOpen(false);
      } catch (e) {
        // Re-throw the error to be displayed in the modal
        if (e instanceof Error) throw new Error("Could not submit report. Please try again.");
        throw new Error("An unknown network error occurred.");
      }
  };

  const handleReportClick = (reportId: string) => {
    setFocusedReportId(reportId);
    setActiveView('map');
  };

  const handleRefresh = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    await fetchReports();
    // Add a small delay for better UX
    await new Promise(resolve => setTimeout(resolve, 500));
    setIsRefreshing(false);
  };

  return (
    <div className="min-h-screen bg-transparent font-sans">
      <div 
        className="fixed inset-x-0 top-0 h-64 bg-gradient-to-b from-purple-900/40 via-blue-800/20 to-transparent -z-10"
        style={{ filter: 'blur(100px)' }}
      />
      <div className="container mx-auto max-w-2xl p-4 sm:p-6 relative pb-28">
        <header className="text-center my-8 animate-fade-in-up">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight" style={{textShadow: '0 4px 20px rgba(124, 58, 237, 0.5), 0 0 10px rgba(0,0,0,0.5)'}}>
            Manipal Police Tracker
          </h1>
          <p className="mt-2 text-lg text-purple-200/90">
            Stay alert, stay informed. 📢
          </p>
        </header>
        
        {error && (
            <div className="bg-red-500/20 border border-red-500/50 text-red-300 text-sm rounded-lg p-3 text-center mb-4">
                {error}
            </div>
        )}

        <div className="p-1 bg-black/20 backdrop-blur-md rounded-xl flex justify-center gap-1 mb-6 border border-white/10 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
            <button 
                onClick={() => setActiveView('feed')}
                className={`w-full py-2 px-4 rounded-lg text-sm font-semibold transition-all duration-300 ${activeView === 'feed' ? 'bg-purple-600 text-white shadow-lg' : 'text-gray-300 hover:bg-white/5'}`}
            >
                Live Feed 👀
            </button>
            <button 
                onClick={() => setActiveView('map')}
                className={`w-full py-2 px-4 rounded-lg text-sm font-semibold transition-all duration-300 ${activeView === 'map' ? 'bg-purple-600 text-white shadow-lg' : 'text-gray-300 hover:bg-white/5'}`}
            >
                Map View 🗺️
            </button>
        </div>

        <main className="animate-fade-in-up" style={{ animationDelay: '200ms' }}>
          {activeView === 'feed' ? (
            <ReportFeed reports={reports} onReportClick={handleReportClick} onRefresh={handleRefresh} isRefreshing={isRefreshing} />
          ) : (
            <MapView reports={reports} focusedReportId={focusedReportId} />
          )}
        </main>
      </div>
      
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-gray-900 via-gray-900/80 to-transparent flex justify-center">
         <button
            onClick={() => setIsModalOpen(true)}
            className="bg-purple-600 text-white font-bold py-3 px-8 rounded-full shadow-lg shadow-purple-600/30 hover:bg-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-400 focus:ring-opacity-50 transform hover:scale-105 transition-all duration-300 flex items-center space-x-3"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Spotted! 👮</span>
          </button>
      </div>

      <ReportModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSubmit={handleReportSubmit} 
      />
    </div>
  );
};

export default App;
