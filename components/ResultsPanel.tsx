
import React from 'react';

interface ResultRowProps {
  label: string;
  value: string;
  isLarge?: boolean;
  tooltip?: string;
}

export const ResultRow: React.FC<ResultRowProps> = ({ label, value, isLarge = false, tooltip }) => (
  <div className={`flex justify-between items-center py-2 ${isLarge ? 'py-3' : 'py-2'} border-b border-gray-200 dark:border-gray-700`}>
    <span title={tooltip} className={`text-sm ${isLarge ? 'font-semibold text-base' : 'text-gray-600 dark:text-gray-300'} ${tooltip ? 'cursor-help' : ''}`}>
      {label}
    </span>
    <span className={`font-medium ${isLarge ? 'text-xl font-bold text-indigo-600 dark:text-indigo-400' : 'text-gray-900 dark:text-gray-100'}`}>
      {value}
    </span>
  </div>
);

interface ResultsPanelProps {
  title: string;
  children: React.ReactNode;
}

const ResultsPanel: React.FC<ResultsPanelProps> = ({ title, children }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold leading-6 text-gray-900 dark:text-white">{title}</h3>
      </div>
      <div className="p-4 space-y-2">
        {children}
      </div>
    </div>
  );
};

export default ResultsPanel;
