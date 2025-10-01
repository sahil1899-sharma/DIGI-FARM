
"use client";

import { useState, useTransition, useRef } from "react";
import { askExpertAction } from "./actions";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Loader2, Mic, Camera, FileAudio, Check, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LanguageSelector } from "@/components/language-selector";

// The AskExpertOutput type is no longer available, so we define it locally.
type AskExpertOutput = { message: string };


const toDataURL = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export function AskExpertForm() {
  const [isPending, startTransition] = useTransition();
  const [submission, setSubmission] = useState<{ photo?: string; audio?: string }>({});
  const [result, setResult] = useState<AskExpertOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [selectedLanguage, setSelectedLanguage] = useState("en-US");
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudio, setRecordedAudio] = useState<string | null>(null);
  
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) { // 4MB limit
        toast({ variant: 'destructive', title: "File too large", description: "Please select an image under 4MB."});
        return;
      }
      const dataUri = await toDataURL(file);
      setSubmission(prev => ({ ...prev, photo: dataUri }));
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const audioDataUrl = await toDataURL(audioBlob);
        setRecordedAudio(audioDataUrl);
        setSubmission(prev => ({ ...prev, audio: audioDataUrl }));
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);

      setTimeout(() => {
        if (mediaRecorderRef.current?.state === "recording") {
            stopRecording();
        }
      }, 30000); // 30 seconds max recording
    } catch (err) {
        console.error("Could not start recording", err);
        toast({ variant: 'destructive', title: "Recording Error", description: "Could not access microphone."})
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleSubmit = () => {
    if (!submission.photo && !submission.audio) {
      toast({ variant: "destructive", title: "Nothing to submit", description: "Please upload a photo or record a message." });
      return;
    }

    startTransition(async () => {
      setError(null);
      setResult(null);
      const { result, error } = await askExpertAction({ submission, lang: selectedLanguage });
      if (error) {
        setError(error);
      } else if (result) {
        setResult(result);
        setSubmission({});
        setRecordedAudio(null);
      }
    });
  };

  return (
    <div className="space-y-8">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/*"
      />
      
      <div className="mx-auto max-w-lg space-y-4 text-center">
        <p className="text-muted-foreground">Select your language and tap an option below.</p>
        <div className="flex justify-center">
             <LanguageSelector selectedLanguage={selectedLanguage} onSelectLanguage={setSelectedLanguage} />
        </div>
      </div>

      <div className="mx-auto max-w-lg text-center">
        <p className="mb-4 text-muted-foreground">Tap an option below to ask your question.</p>
        <div className="flex justify-center gap-4">
          <Button
            onClick={isRecording ? stopRecording : startRecording}
            variant="outline"
            className="h-24 w-24 flex-col gap-2 border-primary/50 text-primary hover:bg-primary/5 hover:text-primary"
          >
            {isRecording ? <Loader2 className="h-8 w-8 animate-spin" /> : <Mic className="h-8 w-8" />}
            <span>{isRecording ? "Recording..." : "Record Audio"}</span>
          </Button>
          <Button
            onClick={handleUploadClick}
            variant="outline"
            className="h-24 w-24 flex-col gap-2 border-primary/50 text-primary hover:bg-primary/5 hover:text-primary"
          >
            <Camera className="h-8 w-8" />
            <span>Upload Photo</span>
          </Button>
        </div>
      </div>
      
      {(submission.photo || recordedAudio) && (
        <div className="space-y-4">
             <Card className="mx-auto max-w-lg">
                <CardHeader>
                    <CardTitle>Your Submission</CardTitle>
                </CardHeader>
                <CardContent>
                    {submission.photo && (
                         <div className="relative aspect-video w-full">
                            <Image src={submission.photo} alt="Submission preview" fill className="object-contain rounded-md" />
                         </div>
                    )}
                     {recordedAudio && (
                        <div className="flex flex-col items-center gap-2">
                            <FileAudio className="h-12 w-12 text-primary" />
                            <audio src={recordedAudio} controls className="w-full" />
                        </div>
                    )}
                </CardContent>
             </Card>
            <Button onClick={handleSubmit} disabled={isPending} className="w-full max-w-lg mx-auto block bg-accent text-accent-foreground">
                {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Submit to Expert
            </Button>
        </div>
      )}


      {error && !isPending && (
        <Card className="border-destructive bg-destructive/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle />
              Submission Failed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p>{error}</p>
          </CardContent>
        </Card>
      )}

      {result && !isPending && (
        <div className="mt-12">
          <Card className="max-w-lg mx-auto border-green-500 bg-green-50">
             <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-800">
                    <Check className="h-6 w-6" />
                    Success!
                </CardTitle>
             </CardHeader>
             <CardContent>
                <p className="text-lg text-green-900">{result.message}</p>
             </CardContent>
          </Card>
        </div>
      )}

    </div>
  );
}
