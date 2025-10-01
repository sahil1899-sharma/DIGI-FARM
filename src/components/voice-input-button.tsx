'use client';

import { useEffect } from 'react';
import { Button } from './ui/button';
import { Mic, MicOff } from 'lucide-react';
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';
import { cn } from '@/lib/utils';

interface VoiceInputButtonProps {
  onTranscript: (transcript: string) => void;
  lang?: string;
  className?: string;
}

export function VoiceInputButton({ onTranscript, lang = 'en-US', className }: VoiceInputButtonProps) {
  const { isListening, transcript, startListening, stopListening, hasSupport } = useSpeechRecognition(lang);

  useEffect(() => {
    if (transcript) {
      onTranscript(transcript);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transcript]);
  
  if (!hasSupport) {
    return null; // Or render a disabled button with a tooltip
  }

  const handleMicClick = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <Button
      type="button"
      size="icon"
      variant="ghost"
      onClick={handleMicClick}
      className={cn("absolute bottom-2 right-2 h-8 w-8 text-muted-foreground", className)}
    >
      {isListening ? (
        <MicOff className="h-4 w-4 text-destructive animate-pulse" />
      ) : (
        <Mic className="h-4 w-4" />
      )}
      <span className="sr-only">{isListening ? 'Stop listening' : 'Start listening'}</span>
    </Button>
  );
}
