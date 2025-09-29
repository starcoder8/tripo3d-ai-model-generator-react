import React, { useState, useCallback } from 'react';
import { Upload, X, Image } from 'lucide-react';

interface FileUploadProps {
  onFilesChange: (files: { [key: string]: File | null }) => void;
  files: { [key: string]: File | null };
}

const FileUpload: React.FC<FileUploadProps> = ({ onFilesChange, files }) => {
  const [dragOver, setDragOver] = useState<string | null>(null);

  const viewTypes = [
    { key: 'front', label: 'Front View', required: true },
    { key: 'left', label: 'Left View', required: false },
    { key: 'bottom', label: 'Bottom View', required: false },
    { key: 'right', label: 'Right View', required: false },
  ];

  const handleFileSelect = useCallback((viewType: string, file: File | null) => {
    onFilesChange({ ...files, [viewType]: file });
  }, [files, onFilesChange]);

  const handleDrop = useCallback((e: React.DragEvent, viewType: string) => {
    e.preventDefault();
    setDragOver(null);
    const droppedFiles = Array.from(e.dataTransfer.files);
    if (droppedFiles.length > 0) {
      handleFileSelect(viewType, droppedFiles[0]);
    }
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent, viewType: string) => {
    e.preventDefault();
    setDragOver(viewType);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(null);
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {viewTypes.map((view) => (
        <div key={view.key} className="space-y-2">
          <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            {view.label}
            {view.required && <span className="text-red-500">*</span>}
          </label>
          
          <div
            onDrop={(e) => handleDrop(e, view.key)}
            onDragOver={(e) => handleDragOver(e, view.key)}
            onDragLeave={handleDragLeave}
            className={`
              relative border-2 border-dashed rounded-lg p-6 transition-all duration-200
              ${dragOver === view.key 
                ? 'border-blue-400 bg-blue-50' 
                : 'border-gray-300 hover:border-gray-400'
              }
              ${files[view.key] ? 'bg-green-50 border-green-300' : ''}
            `}
          >
            {files[view.key] ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100">
                    <img
                      src={URL.createObjectURL(files[view.key]!)}
                      alt={view.label}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {files[view.key]!.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {(files[view.key]!.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleFileSelect(view.key, null)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <div className="text-center">
                <div className="mx-auto w-12 h-12 text-gray-400 mb-3">
                  <Upload size={48} />
                </div>
                <p className="text-sm text-gray-600 mb-2">
                  Drop image here or click to browse
                </p>
                <p className="text-xs text-gray-400">
                  PNG, JPG up to 10MB
                </p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    handleFileSelect(view.key, file);
                  }}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default FileUpload;