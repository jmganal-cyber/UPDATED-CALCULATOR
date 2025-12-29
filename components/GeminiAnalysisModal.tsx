
import React from 'react';
import Button from './ui/Button';

interface GeminiAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  result: string;
}

const GeminiAnalysisModal: React.FC<GeminiAnalysisModalProps> = ({ isOpen, onClose, isLoading, result }) => {
  if (!isOpen) return null;

  // A simple markdown to HTML converter for demonstration
  const renderMarkdown = (text: string) => {
    // Bold **text**
    text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Headers
    text = text.replace(/^### (.*$)/gim, '<h3 class="text-lg font-semibold mt-4 mb-2">$1</h3>');
    text = text.replace(/^## (.*$)/gim, '<h2 class="text-xl font-bold mt-6 mb-3">$1</h2>');
    // Bullets * item
    text = text.replace(/^\* (.*$)/gim, '<li class="ml-4">$1</li>');
    text = text.replace(/<\/li>(\s*)<li/g, '</li><li'); // Fix spacing
    text = text.replace(/(<li.*<\/li>)/gs, '<ul class="list-disc pl-5 mb-4">$1</ul>');
    // New lines
    text = text.replace(/\n/g, '<br />');
    return { __html: text };
  };


  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="p-4 border-b dark:border-gray-700 flex justify-between items-center">
          <h2 className="text-xl font-bold">AI Scenario Analysis</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">&times;</button>
        </div>
        <div className="p-6 overflow-y-auto">
          {isLoading && (
            <div className="flex flex-col items-center justify-center h-48">
              <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-500"></div>
              <p className="mt-4 text-gray-600 dark:text-gray-300">Analyzing with Gemini...</p>
            </div>
          )}
          {!isLoading && result && (
             <div className="prose prose-sm dark:prose-invert max-w-none" dangerouslySetInnerHTML={renderMarkdown(result)} />
          )}
        </div>
        <div className="p-4 border-t dark:border-gray-700 text-right">
          <Button onClick={onClose} variant="secondary">Close</Button>
        </div>
      </div>
    </div>
  );
};

export default GeminiAnalysisModal;
