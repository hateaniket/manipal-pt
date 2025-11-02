import React, { useState } from 'react';
import { Report } from '../types';
import ReportCard from './ReportCard';

interface ReportFeedProps {
  reports: Report[];
  onReportClick: (reportId: string) => void;
  onRefresh: () => Promise<void>;
  isRefreshing: boolean;
}

const RefreshIndicator: React.FC<{ isRefreshing: boolean, pullProgress: number }> = ({ isRefreshing, pullProgress }) => {
    const opacity = Math.min(pullProgress, 1);
    return (
        <div
            className="absolute -top-12 left-0 right-0 h-12 flex items-center justify-center text-gray-400 transition-opacity duration-200"
            style={{ opacity: isRefreshing ? 1 : opacity }}
        >
            {isRefreshing ? (
                <>
                    <svg className="h-5 w-5 mr-2 refresh-spinner" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Updating...</span>
                </>
            ) : (
                <span>Pull to refresh 👇</span>
            )}
        </div>
    );
};


const ReportFeed: React.FC<ReportFeedProps> = ({ reports, onReportClick, onRefresh, isRefreshing }) => {
  const [touchStartY, setTouchStartY] = useState(0);
  const [touchMoveY, setTouchMoveY] = useState(0);
  const PULL_THRESHOLD = 80;

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isRefreshing || window.scrollY > 0) return;
    setTouchStartY(e.targetTouches[0].clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartY === 0 || window.scrollY > 0) return;
    setTouchMoveY(e.targetTouches[0].clientY);
  };

  const handleTouchEnd = () => {
    if (touchStartY === 0) return;
    const pullDistance = touchMoveY - touchStartY;
    if (pullDistance > PULL_THRESHOLD) {
      onRefresh();
    }
    setTouchStartY(0);
    setTouchMoveY(0);
  };
  
  const pullDistance = Math.max(0, touchMoveY - touchStartY);
  const pullProgress = Math.min(pullDistance / PULL_THRESHOLD, 1.5);


  if (reports.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center text-gray-500 h-64 bg-black/10 rounded-2xl border border-white/5">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <h3 className="text-xl font-semibold">All quiet... for now.</h3>
        <p className="mt-1">Be the first to report police activity!</p>
      </div>
    );
  }

  return (
    <div 
        className="relative"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
    >
        <RefreshIndicator isRefreshing={isRefreshing} pullProgress={pullProgress / 1.5} />
        <div 
            className="space-y-4 transition-transform duration-300" 
            style={{ transform: isRefreshing ? `translateY(50px)` : `translateY(${Math.min(pullDistance, PULL_THRESHOLD)}px)` }}
        >
          {reports.map((report, index) => (
            <ReportCard key={report.id} report={report} animationDelay={`${index * 100}ms`} onClick={() => onReportClick(report.id)} />
          ))}
        </div>
    </div>
  );
};

export default ReportFeed;