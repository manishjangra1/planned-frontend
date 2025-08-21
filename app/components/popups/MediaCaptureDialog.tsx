'use client';

import React from 'react';
import { X, Camera, Video, Mic } from 'lucide-react';
import CameraPhoto from '../shared/CameraPhoto';
import VideoRecorderEnhanced from '../shared/VideoRecorderEnhanced';
import AudioRecorderEnhanced from '../shared/AudioRecorderEnhanced';

interface MediaCaptureDialogProps {
  open: boolean;
  type: 'image' | 'video' | 'audio' | '';
  onClose: () => void;
  setCapturedFile: (file: File | Blob | null) => void;
  setContentData: (data: any) => void;
}

const MediaCaptureDialog: React.FC<MediaCaptureDialogProps> = ({
  open,
  type,
  onClose,
  setCapturedFile,
  setContentData,
}) => {
  if (!open || !type) return null;

  const getTitle = () => {
    switch (type) {
      case 'image':
        return 'Capture Photo';
      case 'video':
        return 'Record Video';
      case 'audio':
        return 'Record Audio';
      default:
        return 'Capture Media';
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'image':
        return <Camera className="w-6 h-6 text-white" />;
      case 'video':
        return <Video className="w-6 h-6 text-white" />;
      case 'audio':
        return <Mic className="w-6 h-6 text-white" />;
      default:
        return null;
    }
  };

  const getGradient = () => {
    switch (type) {
      case 'image':
        return 'from-blue-500 to-blue-600';
      case 'video':
        return 'from-green-500 to-green-600';
      case 'audio':
        return 'from-purple-500 to-purple-600';
      default:
        return 'from-[#425586] to-[#4A90E2]';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col transform transition-all duration-300 scale-100 animate-slideUp">
        {/* Enhanced Header */}
        <div className={`relative p-6 bg-gradient-to-r ${getGradient()} rounded-t-2xl`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-white/20 backdrop-blur-sm rounded-lg">
                {getIcon()}
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">{getTitle()}</h3>
                <p className="text-white/90 text-sm mt-0.5">
                  {type === 'image' && 'Take a photo using your camera'}
                  {type === 'video' && 'Record a video message'}
                  {type === 'audio' && 'Record your voice or sounds'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-white/30 transition-all duration-200 group"
            >
              <X className="w-5 h-5 text-white group-hover:rotate-90 transition-transform duration-200" />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-6 overflow-y-auto bg-gray-50">
          {type === 'image' && (
            <CameraPhoto
              setOpenCaptureType={onClose}
              setCapturedFile={(file) => {
                setCapturedFile(file);
                setContentData((prev: any) => ({
                  ...prev,
                  file: file,
                }));
              }}
            />
          )}
          
          {type === 'video' && (
            <VideoRecorderEnhanced
              setOpenCaptureType={onClose}
              setCapturedFile={(file) => {
                setCapturedFile(file);
                setContentData((prev: any) => ({
                  ...prev,
                  file: file,
                }));
              }}
            />
          )}
          
          {type === 'audio' && (
            <AudioRecorderEnhanced
              setOpenCaptureType={onClose}
              setCapturedFile={(file) => {
                setCapturedFile(file);
                setContentData((prev: any) => ({
                  ...prev,
                  file: file,
                }));
              }}
            />
          )}
        </div>

        {/* Footer Instructions */}
        <div className="p-4 bg-white border-t border-gray-200 rounded-b-2xl">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div>
              {type === 'image' && (
                <span className="flex items-center gap-2">
                  <Camera className="w-4 h-4" />
                  Position yourself in the camera view and click capture
                </span>
              )}
              {type === 'video' && (
                <span className="flex items-center gap-2">
                  <Video className="w-4 h-4" />
                  Click start to begin recording, stop when finished
                </span>
              )}
              {type === 'audio' && (
                <span className="flex items-center gap-2">
                  <Mic className="w-4 h-4" />
                  Click the microphone to start recording your audio
                </span>
              )}
            </div>
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MediaCaptureDialog;