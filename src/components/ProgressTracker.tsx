import React from 'react';
import { CheckCircle, Clock, AlertCircle } from 'lucide-react';

interface ProgressTrackerProps {
  status: 'idle' | 'uploading' | 'generating' | 'success' | 'error';
  progress?: number;
  message?: string;
}

const ProgressTracker: React.FC<ProgressTrackerProps> = ({ status, progress = 0, message }) => {
  const getStatusIcon = () => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case 'uploading':
      case 'generating':
        return <Clock className="w-5 h-5 text-blue-500 animate-spin" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'success':
        return 'bg-green-500';
      case 'error':
        return 'bg-red-500';
      case 'uploading':
      case 'generating':
        return 'bg-blue-500';
      default:
        return 'bg-gray-300';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'uploading':
        return 'Uploading images...';
      case 'generating':
        return 'Generating 3D model...';
      case 'success':
        return 'Model generated successfully!';
      case 'error':
        return message || 'An error occurred';
      default:
        return 'Ready to generate';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className="flex items-center gap-3 mb-4">
        {getStatusIcon()}
        <h3 className="text-lg font-semibold text-gray-900">
          {getStatusText()}
        </h3>
      </div>

      {(status === 'uploading' || status === 'generating') && (
        <div className="space-y-2">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${getStatusColor()}`}
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-sm text-gray-600">
            {progress}% complete
          </p>
        </div>
      )}

      {message && status !== 'error' && (
        <p className="text-sm text-gray-600 mt-2">{message}</p>
      )}
    </div>
  );
};

export default ProgressTracker;