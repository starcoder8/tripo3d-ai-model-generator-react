import React, { useState, useCallback } from 'react';
import { Zap, Download } from 'lucide-react';
import FileUpload from './components/FileUpload';
import ModelViewer from './components/ModelViewer';
import ProgressTracker from './components/ProgressTracker';

const API_BASE = "http://192.168.1.127:4000/api"; 

interface GenerationStatus {
  status: 'idle' | 'uploading' | 'generating' | 'success' | 'error';
  progress: number;
  message?: string;
  taskId?: string;
  modelUrl?: string;
}

function App() {
  const [files, setFiles] = useState<{ [key: string]: File | null }>({
    front: null,
    left: null,
    bottom: null,
    right: null,
  });

  const [generationStatus, setGenerationStatus] = useState<GenerationStatus>({
    status: 'idle',
    progress: 0,
  });

  const uploadImage = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`${API_BASE}/upload-image`, {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      throw new Error('Failed to upload image');
    }
    
    const data = await response.json();
    return data.image_token;
  };

  const generateModel = async (fileTokens: any[]): Promise<string> => {
    const response = await fetch(`${API_BASE}/generate-model`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ files: fileTokens }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to start model generation');
    }
    
    const data = await response.json();
    return data.task_id;
  };

  const checkStatus = async (taskId: string) => {
    const response = await fetch(`${API_BASE}/check-status?taskId=${taskId}`);
    
    if (!response.ok) {
      throw new Error('Failed to check status');
    }
    
    const data = await response.json();
    return {
      status: data.status,
      output: data.output,
    };
  };

  const pollTaskStatus = useCallback(async (taskId: string) => {
    const interval = setInterval(async () => {
      try {
        const { status, output } = await checkStatus(taskId);
        
        if (status === 'success') {
          clearInterval(interval);
          setGenerationStatus({
            status: 'success',
            progress: 100,
            modelUrl: output?.pbr_model || output?.model,
            message: 'Model ready for viewing!',
          });
        } else if (status === 'failed') {
          clearInterval(interval);
          setGenerationStatus({
            status: 'error',
            progress: 0,
            message: 'Model generation failed. Please try again.',
          });
        } else {
          // Still processing
          setGenerationStatus(prev => ({
            ...prev,
            progress: Math.min(prev.progress + 10, 90),
          }));
        }
      } catch (error) {
        clearInterval(interval);
        setGenerationStatus({
          status: 'error',
          progress: 0,
          message: 'Failed to check generation status.',
        });
      }
    }, 5000);
  }, []);

  const handleGenerate = async () => {
    try {
      setGenerationStatus({
        status: 'uploading',
        progress: 10,
        message: 'Uploading your images...',
      });

      // Upload files and get tokens
      const fileTokens: any[] = [];
      const viewOrder = ['front', 'left', 'bottom', 'right'];
      
      for (let i = 0; i < viewOrder.length; i++) {
        const viewType = viewOrder[i];
        const file = files[viewType];
        
        if (file) {
          const token = await uploadImage(file);
          fileTokens.push({ type: 'jpg', file_token: token });
          setGenerationStatus(prev => ({
            ...prev,
            progress: 20 + (i + 1) * 10,
          }));
        } else {
          fileTokens.push({});
        }
      }
      console.log("fileToken:", fileTokens)
      
      setGenerationStatus({
        status: 'generating',
        progress: 60,
        message: 'Starting 3D model generation...',
      });

      // Start model generation
      const taskId = await generateModel(fileTokens);
      
      setGenerationStatus({
        status: 'generating',
        progress: 70,
        message: 'Generating your 3D model, this may take a few minutes...',
        taskId,
      });

      // Poll for completion
      await pollTaskStatus(taskId);

    } catch (error) {
      console.error('Generation failed:', error);
      setGenerationStatus({
        status: 'error',
        progress: 0,
        message: error instanceof Error ? error.message : 'Generation failed',
      });
    }
  };

  const canGenerate = files.front !== null;
  const isGenerating = ['uploading', 'generating'].includes(generationStatus.status);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 bg-white rounded-full px-6 py-3 shadow-lg mb-6">
            <Zap className="w-6 h-6 text-blue-500" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Tripo3D Model Generator
            </h1>
          </div>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Upload multiple view images of your object and generate stunning 3D models using AI
          </p>
        </div>

        <div className="max-w-6xl mx-auto space-y-8">
          {/* File Upload Section */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Upload View Images
            </h2>
            <FileUpload files={files} onFilesChange={setFiles} />
            
            <div className="mt-8 flex justify-center">
              <button
                onClick={handleGenerate}
                disabled={!canGenerate || isGenerating}
                className={`
                  px-8 py-4 rounded-xl font-semibold text-white text-lg
                  transition-all duration-200 transform hover:scale-105
                  ${canGenerate && !isGenerating
                    ? 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 shadow-lg hover:shadow-xl'
                    : 'bg-gray-300 cursor-not-allowed'
                  }
                `}
              >
                {isGenerating ? (
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Generating...
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <Zap size={20} />
                    Generate 3D Model
                  </div>
                )}
              </button>
            </div>
          </div>

          {/* Progress Section */}
          {generationStatus.status !== 'idle' && (
            <ProgressTracker
              status={generationStatus.status}
              progress={generationStatus.progress}
              message={generationStatus.message}
            />
          )}

          {/* Model Viewer Section */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                3D Model Preview
              </h2>
              {generationStatus.modelUrl && (
                <a
                  href={generationStatus.modelUrl}
                  download
                  className="inline-flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                >
                  <Download size={16} />
                  Download Model
                </a>
              )}
            </div>
            <ModelViewer modelUrl={generationStatus.modelUrl || null} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;