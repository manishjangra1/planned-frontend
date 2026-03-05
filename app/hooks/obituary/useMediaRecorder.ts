'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

interface UseMediaRecorderOptions {
  constraints: MediaStreamConstraints;
  mimeTypes?: string[];
  videoBitsPerSecond?: number;
  enableTimer?: boolean;
  maxDuration?: number;
  onRecordingComplete?: (blob: Blob, url: string) => void;
  onError?: (error: Error) => void;
}

// Prefer MP4 first for best playback support (Safari, iOS); fall back to WebM (Chrome, Firefox).
const DEFAULT_VIDEO_MIME_TYPES = [
  'video/mp4',
  'video/webm;codecs=h264,opus',
  'video/webm;codecs=vp9,opus',
  'video/webm;codecs=vp8,opus',
  'video/webm',
];

const DEFAULT_AUDIO_MIME_TYPES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/ogg;codecs=opus',
  'audio/mp4',
];

/** Request data every N ms so the final blob has full duration (fixes canvas/short recordings). */
const RECORD_TIMESLICE_MS = 1000;

/**
 * Shared hook for audio/video recording.
 *
 * Eliminates duplicated recording logic across voice/page.tsx and video/page.tsx.
 * Handles MIME type negotiation, stream cleanup, blob URL lifecycle, and timer management.
 */
export function useMediaRecorder({
  constraints,
  mimeTypes,
  videoBitsPerSecond,
  enableTimer = true,
  maxDuration,
  onRecordingComplete,
  onError,
}: UseMediaRecorderOptions) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recordedUrlRef = useRef<string | null>(null);

  // Determine if this is video recording
  const isVideo =
    typeof constraints.video === 'object'
      ? true
      : constraints.video === true;

  // Resolve default MIME types based on constraints
  const resolvedMimeTypes =
    mimeTypes || (isVideo ? DEFAULT_VIDEO_MIME_TYPES : DEFAULT_AUDIO_MIME_TYPES);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (mediaRecorderRef.current?.state !== 'inactive') {
        try { mediaRecorderRef.current?.stop(); } catch { /* noop */ }
      }
      if (recordedUrlRef.current) {
        URL.revokeObjectURL(recordedUrlRef.current);
      }
    };
  }, []);

  const startRecording = useCallback(async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Media recording is not supported in this browser');
      }
      if (typeof MediaRecorder === 'undefined') {
        throw new Error('MediaRecorder is not supported in this browser');
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = mediaStream;
      setStream(mediaStream);

      // Determine best supported MIME type
      let selectedMimeType = resolvedMimeTypes[0];
      for (const type of resolvedMimeTypes) {
        if (MediaRecorder.isTypeSupported(type)) {
          selectedMimeType = type;
          break;
        }
      }

      const recorderOptions: MediaRecorderOptions = { mimeType: selectedMimeType };
      if (videoBitsPerSecond && isVideo) {
        recorderOptions.videoBitsPerSecond = videoBitsPerSecond;
      }

      const recorder = new MediaRecorder(mediaStream, recorderOptions);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: selectedMimeType });

        // Revoke previous URL
        if (recordedUrlRef.current) {
          URL.revokeObjectURL(recordedUrlRef.current);
        }

        const url = URL.createObjectURL(blob);
        recordedUrlRef.current = url;

        setRecordedBlob(blob);
        setRecordedUrl(url);

        // Clean up stream tracks
        mediaStream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setStream(null);

        onRecordingComplete?.(blob, url);
      };

      recorder.start(isVideo ? RECORD_TIMESLICE_MS : undefined);
      setIsRecording(true);
      setRecordingTime(0);

      // Timer
      if (enableTimer) {
        timerRef.current = setInterval(() => {
          setRecordingTime((prev) => {
            const next = prev + 1;
            if (maxDuration && next >= maxDuration) {
              // Auto-stop
              recorder.stop();
              setIsRecording(false);
              if (timerRef.current) clearInterval(timerRef.current);
            }
            return next;
          });
        }, 1000);
      }
    } catch (err: any) {
      // Clean up on failure
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setStream(null);
      }

      const error =
        err instanceof Error
          ? err
          : new Error(err?.message || 'Failed to start recording');
      onError?.(error);
      throw error;
    }
  }, [
    constraints,
    resolvedMimeTypes,
    videoBitsPerSecond,
    isVideo,
    enableTimer,
    maxDuration,
    onRecordingComplete,
    onError,
  ]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  }, [isRecording]);

  const deleteRecording = useCallback(() => {
    if (recordedUrlRef.current) {
      URL.revokeObjectURL(recordedUrlRef.current);
      recordedUrlRef.current = null;
    }
    setRecordedBlob(null);
    setRecordedUrl(null);
    setRecordingTime(0);
  }, []);

  const formatTime = useCallback((seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, []);

  return {
    isRecording,
    recordedBlob,
    recordedUrl,
    recordingTime,
    stream,
    startRecording,
    stopRecording,
    deleteRecording,
    formatTime,
    /** Swap the active MediaRecorder to record from a different stream
     * (e.g. a canvas stream with virtual background).
     * Call this after startRecording, once the composited stream is ready. */
    swapRecordStream: (newStream: MediaStream) => {
      if (!isRecording || !mediaRecorderRef.current) return;
      // Stop the current recorder without triggering onstop cleanup
      try {
        const currentRecorder = mediaRecorderRef.current;
        // Temporarily remove onstop to prevent cleanup
        const originalOnStop = currentRecorder.onstop;
        currentRecorder.onstop = null;
        if (currentRecorder.state !== 'inactive') currentRecorder.stop();

        // Determine MIME type
        let selectedMimeType = resolvedMimeTypes[0];
        for (const type of resolvedMimeTypes) {
          if (MediaRecorder.isTypeSupported(type)) {
            selectedMimeType = type;
            break;
          }
        }

        const recorderOptions: MediaRecorderOptions = { mimeType: selectedMimeType };
        if (videoBitsPerSecond && isVideo) {
          recorderOptions.videoBitsPerSecond = videoBitsPerSecond;
        }

        // Reset chunks and create new recorder from composited stream
        chunksRef.current = [];
        const newRecorder = new MediaRecorder(newStream, recorderOptions);
        mediaRecorderRef.current = newRecorder;

        newRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            chunksRef.current.push(event.data);
          }
        };
        // Restore the original onstop handler
        newRecorder.onstop = originalOnStop;
        newRecorder.start(isVideo ? RECORD_TIMESLICE_MS : undefined);
      } catch (err) {
        console.error('Failed to swap recording stream:', err);
      }
    },
  };
}

export default useMediaRecorder;
