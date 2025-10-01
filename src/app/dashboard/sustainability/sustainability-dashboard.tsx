"use client";

import { useState, useEffect, useTransition, useRef } from 'react';
import { getSustainabilityStatsAction } from './actions';
import { textToSpeechAction } from '../actions';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { LanguageSelector } from '@/components/language-selector';
import { Droplets, FlaskConical, Bug, Footprints, Loader2, Volume2, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';

type StatData = {
  value: number;
  description: string;
  unit?: string;
};

type SustainabilityStats = {
  waterSaved: StatData;
  fertilizerSaved: StatData;
  pesticideReduction: StatData;
  carbonFootprint: StatData;
};

type AudioState = {
  waterSaved?: string;
  fertilizerSaved?: string;
  pesticideReduction?: string;
  carbonFootprint?: string;
};

type AudioLoadingState = {
  waterSaved?: boolean;
  fertilizerSaved?: boolean;
  pesticideReduction?: boolean;
  carbonFootprint?: boolean;
};


const StatCard = ({
  icon,
  title,
  value,
  unit,
  description,
  progress,
  onReadAloud,
  isAudioLoading,
  audioUrl,
}: {
  icon: React.ReactNode;
  title: string;
  value: number;
  unit: string;
  description: string;
  progress: number;
  onReadAloud: () => void;
  isAudioLoading?: boolean;
  audioUrl?: string;
}) => (
  <Card>
    <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="text-primary">{icon}</div>
                <CardTitle className="text-lg">{title}</CardTitle>
            </div>
            <Button variant="ghost" size="icon" onClick={onReadAloud} disabled={isAudioLoading}>
                {isAudioLoading ? <Loader2 className="h-4 w-4 animate-spin"/> : <Volume2 className="h-4 w-4" />}
            </Button>
        </div>
    </CardHeader>
    <CardContent>
      <div className="text-3xl font-bold text-primary">
        {value.toLocaleString()}
        <span className="text-xl font-medium text-muted-foreground">{unit}</span>
      </div>
      <Progress value={progress} className="mt-2 h-2" />
      <p className="mt-3 text-sm text-muted-foreground">{description}</p>
    </CardContent>
  </Card>
);

export function SustainabilityDashboardView() {
  const [isPending, startTransition] = useTransition();
  const [stats, setStats] = useState<SustainabilityStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState("en-US");
  const { toast } = useToast();

  const [audio, setAudio] = useState<AudioState>({});
  const [audioLoading, setAudioLoading] = useState<AudioLoadingState>({});
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    startTransition(async () => {
      setError(null);
      const { result, error } = await getSustainabilityStatsAction({ language: selectedLanguage });
      if (error) {
        setError(error);
      } else {
        setStats(result);
      }
    });
  }, [selectedLanguage]);

  const handleReadAloud = async (section: keyof AudioState, text: string) => {
    if (!text) return;
    if (audio[section]) {
      if (audioRef.current) {
        audioRef.current.src = audio[section]!;
        audioRef.current.play();
      }
      return;
    }

    setAudioLoading((prev) => ({ ...prev, [section]: true }));
    const { result, error } = await textToSpeechAction({ text, language: selectedLanguage });
    setAudioLoading((prev) => ({ ...prev, [section]: false }));

    if (error) {
      toast({ variant: "destructive", title: "Audio Error", description: error });
    } else if (result) {
      setAudio((prev) => ({ ...prev, [section]: result.audioDataUri }));
       if (audioRef.current) {
        audioRef.current.src = result.audioDataUri;
        audioRef.current.play();
      }
    }
  };


  return (
    <div className="space-y-8">
      <audio ref={audioRef} className="hidden" />
      <div className="flex justify-start">
        <LanguageSelector selectedLanguage={selectedLanguage} onSelectLanguage={setSelectedLanguage} />
      </div>

      {isPending && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-8 w-1/2" />
                <Skeleton className="h-2 w-full" />
                <Skeleton className="h-10 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {error && !isPending && (
        <Card className="border-destructive bg-destructive/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle />
              Error
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p>{error}</p>
          </CardContent>
        </Card>
      )}

      {stats && !isPending && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            icon={<Droplets className="h-8 w-8" />}
            title="Water Saved"
            value={stats.waterSaved.value}
            unit="%"
            progress={stats.waterSaved.value}
            description={stats.waterSaved.description}
            onReadAloud={() => handleReadAloud('waterSaved', stats.waterSaved.description)}
            isAudioLoading={audioLoading.waterSaved}
            audioUrl={audio.waterSaved}
          />
          <StatCard
            icon={<FlaskConical className="h-8 w-8" />}
            title="Fertilizer Saved"
            value={stats.fertilizerSaved.value}
            unit="%"
            progress={stats.fertilizerSaved.value}
            description={stats.fertilizerSaved.description}
            onReadAloud={() => handleReadAloud('fertilizerSaved', stats.fertilizerSaved.description)}
            isAudioLoading={audioLoading.fertilizerSaved}
            audioUrl={audio.fertilizerSaved}
          />
          <StatCard
            icon={<Bug className="h-8 w-8" />}
            title="Pesticide Reduction"
            value={stats.pesticideReduction.value}
            unit="%"
            progress={stats.pesticideReduction.value}
            description={stats.pesticideReduction.description}
            onReadAloud={() => handleReadAloud('pesticideReduction', stats.pesticideReduction.description)}
            isAudioLoading={audioLoading.pesticideReduction}
            audioUrl={audio.pesticideReduction}
          />
          <StatCard
            icon={<Footprints className="h-8 w-8" />}
            title="Carbon Footprint"
            value={stats.carbonFootprint.value}
            unit={stats.carbonFootprint.unit || "kg"}
            progress={(stats.carbonFootprint.value / 100) * 100} // Assuming 100kg is a target
            description={stats.carbonFootprint.description}
            onReadAloud={() => handleReadAloud('carbonFootprint', stats.carbonFootprint.description)}
            isAudioLoading={audioLoading.carbonFootprint}
            audioUrl={audio.carbonFootprint}
          />
        </div>
      )}
    </div>
  );
}
