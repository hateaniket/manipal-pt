import React, { useState, useEffect } from 'react';
import { Report } from '../types';
import { ActivityIcon } from './Icons';

interface ReportCardProps {
  report: Report;
  animationDelay: string;
  onClick: () => void;
}

const formatTimeAgo = (timestamp: number): string => {
    const now = Date.now();
    const seconds = Math.floor((now - timestamp) / 1000);

    if (seconds < 2) return "just now";
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
};

const ReportCard: React.FC<ReportCardProps> = ({ report, animationDelay, onClick }) => {
  const [timeAgo, setTimeAgo] = useState(formatTimeAgo(report.timestamp));

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeAgo(formatTimeAgo(report.timestamp));
    }, 5000); // Update every 5 seconds for more real-time feel

    return () => clearInterval(interval);
  }, [report.timestamp]);

  return (
    <button 
      onClick={onClick}
      className="w-full text-left bg-gray-800/40 backdrop-blur-xl p-4 rounded-2xl shadow-lg flex items-start space-x-4 border border-white/10 animate-fade-in-up transition-all duration-200 hover:bg-gray-800/60 hover:border-white/20"
      style={{ animationDelay }}
    >
      <div className="flex-shrink-0 text-blue-400 pt-1">
        <ActivityIcon activity={report.activity} className="w-8 h-8" />
      </div>
      <div className="flex-1">
        <p className="text-gray-100 text-base leading-relaxed">{report.summary}</p>
        <div className="text-xs text-gray-400 mt-2 flex items-center justify-between">
            <p className="font-medium">
                📍 {report.locationName || `Lat: ${report.location.latitude.toFixed(4)}, Lon: ${report.location.longitude.toFixed(4)}`}
            </p>
            <span className="font-mono">{timeAgo}</span>
        </div>
      </div>
    </button>
  );
};

export default ReportCard;