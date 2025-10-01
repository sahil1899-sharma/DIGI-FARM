
"use client";

import { useState, useTransition, useRef } from "react";
import { diagnosePestAction } from "./actions";
import { textToSpeechAction } from "../actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Loader2, Upload, AlertTriangle, CheckCircle, Send, Volume2 } from "lucide-react";
import { VoiceInputButton } from "@/components/voice-input-button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { LanguageSelector } from "@/components/language-selector";

// The DiagnosePestFromPhotoOutput type is no longer available, so we define it locally.
type DiagnosePestFromPhotoOutput = {
    diagnosis: string;
    actionPlan: string;
};


const toDataURL = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export function PestDetectionForm() {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<DiagnosePestFromPhotoOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("en-US");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const defaultImage = PlaceHolderImages.find((img) => img.id === "pest-example");

  const [audioUrls, setAudioUrls] = useState<{ diagnosis?: string; actionPlan?: string; }>({});
  const [isAudioLoading, setIsAudioLoading] = useState<{ diagnosis?: boolean; actionPlan?: boolean; }>({});
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) { // 4MB limit
        setError("File is too large. Please select an image under 4MB.");
        toast({ variant: 'destructive', title: "File too large", description: "Please select an image under 4MB."});
        return;
      }
      setResult(null);
      setError(null);
      setAudioUrls({});
      
      const previewUrl = URL.createObjectURL(file);
      setPreview(previewUrl);

      startTransition(async () => {
        try {
          const dataUri = await toDataURL(file);
          handleSubmit(dataUri, description);
        } catch (e) {
          setError("Failed to process image. Please try again.");
          console.error(e);
        }
      });
    }
  };

  const handleSubmit = (dataUri: string, desc: string) => {
     startTransition(async () => {
      const { result, error } = await diagnosePestAction({ 
          photoDataUri: dataUri,
          description: desc,
          language: selectedLanguage,
        });
        if (error) {
          setError(error);
        } else {
          setResult(result);
        }
     });
  }

  const handleDescriptionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!preview) {
      toast({ variant: 'destructive', title: 'Please upload an image first.'});
      return;
    }
    const file = fileInputRef.current?.files?.[0];
    if(file){
        setResult(null);
        setError(null);
        setAudioUrls({});
        toDataURL(file).then(dataUri => {
            handleSubmit(dataUri, description);
        })
    }
  }

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleVoiceInput = (transcript: string) => {
    setDescription((prev) => (prev || '') + ' ' + transcript);
  };
  
  const handleReadAloud = async (section: 'diagnosis' | 'actionPlan', text: string) => {
    if (!text) return;

    if (audioUrls[section]) {
      if (audioRef.current) {
        audioRef.current.src = audioUrls[section]!;
        audioRef.current.play();
      }
      return;
    }

    setIsAudioLoading(prev => ({ ...prev, [section]: true }));
    const { result: audioResult, error: audioError } = await textToSpeechAction({ text, language: selectedLanguage });
    setIsAudioLoading(prev => ({ ...prev, [section]: false }));

    if (audioError) {
      toast({ variant: "destructive", title: "Audio Error", description: audioError });
    } else if (audioResult) {
      setAudioUrls(prev => ({ ...prev, [section]: audioResult.audioDataUri }));
      if (audioRef.current) {
        audioRef.current.src = audioResult.audioDataUri;
        audioRef.current.play();
      }
    }
  };


  return (
    <div className="space-y-8">
       <audio ref={audioRef} className="hidden" />
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/*"
      />
      <div className="mx-auto max-w-lg">
        <Card
          className="relative aspect-video w-full cursor-pointer overflow-hidden border-2 border-dashed hover:border-primary/50"
          onClick={handleUploadClick}
        >
          {isPending && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/80">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="mt-4 text-lg font-semibold">Analyzing...</p>
            </div>
          )}
          <Image
            src={preview || defaultImage?.imageUrl || "https://picsum.photos/seed/placeholder/600/400"}
            alt="Plant for diagnosis"
            fill
            className="object-contain"
            data-ai-hint={defaultImage?.imageHint || "plant disease"}
          />
        </Card>
        <Button
          onClick={handleUploadClick}
          className="mt-4 w-full bg-accent text-accent-foreground hover:bg-accent/90"
          size="lg"
          disabled={isPending}
        >
          <Upload className="mr-2 h-5 w-5" />
          Take or Upload Photo
        </Button>
        <form onSubmit={handleDescriptionSubmit} className="mt-4 space-y-4">
            <div className="relative">
                <Textarea 
                    placeholder="Optionally, describe the issue with your voice or text..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="pr-12"
                    />
                <VoiceInputButton onTranscript={handleVoiceInput} lang={selectedLanguage} />
            </div>
            {preview && (
                 <Button type="submit" disabled={isPending} className="w-full">
                    {isPending ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ): (
                        <Send className="mr-2 h-4 w-4" />
                    )}
                    Update Diagnosis with Description
                </Button>
            )}
        </form>
        <div className="mt-4">
             <LanguageSelector selectedLanguage={selectedLanguage} onSelectLanguage={setSelectedLanguage} />
        </div>
      </div>

      {error && !isPending && (
        <Card className="border-destructive bg-destructive/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle />
              Analysis Failed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p>{error}</p>
          </CardContent>
        </Card>
      )}

      {result && !isPending && (
        <div className="mt-12">
          <div className="mb-6 flex items-center justify-center gap-4 text-center">
            <h3 className="text-2xl font-bold font-headline">Your Diagnosis</h3>
          </div>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                  Diagnosis
                </CardTitle>
                <Button variant="ghost" size="icon" onClick={() => handleReadAloud('diagnosis', result.diagnosis)} disabled={isAudioLoading.diagnosis}>
                    {isAudioLoading.diagnosis ? <Loader2 className="h-4 w-4 animate-spin"/> : <Volume2 className="h-4 w-4" />}
                </Button>
              </CardHeader>
              <CardContent className="prose prose-sm max-w-none text-foreground whitespace-pre-wrap">
                {result.diagnosis}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Action Plan
                </CardTitle>
                <Button variant="ghost" size="icon" onClick={() => handleReadAloud('actionPlan', result.actionPlan)} disabled={isAudioLoading.actionPlan}>
                    {isAudioLoading.actionPlan ? <Loader2 className="h-4 w-4 animate-spin"/> : <Volume2 className="h-4 w-4" />}
                </Button>
              </CardHeader>
              <CardContent className="prose prose-sm max-w-none text-foreground whitespace-pre-wrap">
                {result.actionPlan}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
