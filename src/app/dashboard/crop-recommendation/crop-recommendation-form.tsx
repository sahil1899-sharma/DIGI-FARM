

"use client";

import { useState, useTransition, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { recommendCropsAction } from "./actions";
import { textToSpeechAction } from "../actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import Image from "next/image";
import { Loader2, Shield, Sparkles, TrendingUp, LocateFixed, Volume2, CalendarClock, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { VoiceInputButton } from "@/components/voice-input-button";
import { LanguageSelector } from "@/components/language-selector";
import { cn } from "@/lib/utils";

// The CropRecommendationOutput type is no longer available, so we define it locally.
type CropRecommendationOutput = {
    crops: {
        name: string;
        profit: number;
        risk: string;
        riskKey: "low" | "medium" | "high";
        resilience: string;
        plantingSeason: string;
        isWeatherFavorable: boolean;
    }[];
};


const formSchema = z.object({
  shcData: z.string().optional(),
  location: z.string().min(2, "Please enter your location."),
});

const shcPlaceholder = `pH: 7.2
EC (dS/m): 0.4
Organic Carbon (%): 0.6
Nitrogen (N) (kg/ha): 250 (Low)
Phosphorus (P) (kg/ha): 15 (Low)
Potassium (K) (kg/ha): 180 (Medium)`;

const cropImages = {
  Wheat: PlaceHolderImages.find((img) => img.id === "crop-wheat"),
  Corn: PlaceHolderImages.find((img) => img.id === "crop-corn"),
  Rice: PlaceHolderImages.find((img) => img.id === "crop-rice"),
  Sugarcane: PlaceHolderImages.find((img) => img.id === "crop-corn"), // using corn as placeholder
};

export function CropRecommendationForm() {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<CropRecommendationOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState("en-US");
  const { toast } = useToast();
  
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      shcData: "",
      location: "",
    },
  });
  
  const handleVoiceInput = (field: "shcData" | "location") => (transcript: string) => {
    form.setValue(field, (form.getValues(field) || '') + ' ' + transcript);
  };
  
  const handleUseCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          toast({ title: "Fetching location..." });
          fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`, {
            headers: {
              'User-Agent': 'DIGIFARM/1.0 (sharmasahil2365@gmail.com)'
            }
          })
            .then(res => {
                if (!res.ok) {
                    throw new Error(`HTTP error! status: ${res.status}`);
                }
                return res.json();
            })
            .then(data => {
              const city = data.address.city || data.address.town || data.address.village;
              const state = data.address.state;
              if (city && state) {
                form.setValue("location", `${city}, ${state}`);
                toast({ title: "Location set!", description: `${city}, ${state}` });
              } else {
                 toast({ variant: 'destructive', title: "Could not determine location name.", description: "The geocoding service did not return a city and state." });
              }
            }).catch((err) => {
                 console.error("Failed to fetch location details:", err);
                 toast({ variant: 'destructive', title: "Failed to fetch location details.", description: "Please check your network connection or try again later." });
            })

        },
        (error) => {
          console.error("Geolocation error:", error);
          let description = "Could not get your location. Please enter it manually.";
          if (error.code === error.PERMISSION_DENIED) {
            description = "You denied the request for Geolocation. Please enable it in your browser settings.";
          }
          toast({
            variant: "destructive",
            title: "Geolocation Error",
            description,
          });
        }
      );
    } else {
      toast({
        variant: "destructive",
        title: "Geolocation Not Supported",
        description: "Your browser does not support geolocation.",
      });
    }
  };


  function onSubmit(values: z.infer<typeof formSchema>) {
    startTransition(async () => {
      setError(null);
      setResult(null);
      setAudioUrl(null);
      const { result, error } = await recommendCropsAction({shcData: values.shcData, location: values.location, language: selectedLanguage});
      if (error) {
        setError(error);
      } else {
        setResult(result);
      }
    });
  }
  
  const handleReadAloud = async () => {
    if (!result) return;
    if (audioUrl) {
      if (audioRef.current) {
        audioRef.current.play();
      }
      return;
    }

    setIsAudioLoading(true);
    const textToRead = `Here are your crop recommendations: ${result.crops.map(c => `${c.name}, planting season is ${c.plantingSeason}.`).join('. ')}`;
    const { result: audioResult, error: audioError } = await textToSpeechAction({ text: textToRead, language: selectedLanguage });
    setIsAudioLoading(false);

    if (audioError) {
      toast({ variant: "destructive", title: "Audio Error", description: audioError });
    } else if (audioResult) {
      setAudioUrl(audioResult.audioDataUri);
      if (audioRef.current) {
        audioRef.current.src = audioResult.audioDataUri;
        audioRef.current.play();
      }
    }
  };

  const getRiskBadge = (riskKey: string) => {
    if (riskKey === "low") {
      return "bg-green-200 text-green-800 hover:bg-green-200";
    }
    if (riskKey === "medium") {
      return "bg-yellow-200 text-yellow-800 hover:bg-yellow-200";
    }
    if (riskKey === "high") {
      return "bg-red-200 text-red-800 hover:bg-red-200";
    }
    return "bg-gray-200 text-gray-800 hover:bg-gray-200";
  };

  return (
    <>
      <audio ref={audioRef} className="hidden" />
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <FormField
              control={form.control}
              name="shcData"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Soil Health Card Data (Optional)</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Textarea
                        placeholder={shcPlaceholder}
                        className="min-h-[200px] resize-none pr-12"
                        {...field}
                      />
                      <VoiceInputButton onTranscript={handleVoiceInput("shcData")} lang={selectedLanguage} />
                    </div>
                  </FormControl>
                  <FormDescription>
                    You can leave this empty. We will use general soil data for your location.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="space-y-8">
                <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Location (e.g., Village, District, State)</FormLabel>
                    <FormControl>
                        <div className="relative">
                        <Input placeholder="E.g., Panipat, Haryana" {...field} className="pr-20" />
                        <div className="absolute top-0 right-0 flex h-full items-center">
                            <VoiceInputButton onTranscript={handleVoiceInput("location")} lang={selectedLanguage} className="bottom-0 right-10"/>
                            <Button size="icon" variant="ghost" type="button" onClick={handleUseCurrentLocation} className="h-10 w-10 text-muted-foreground" title="Use current location">
                            <LocateFixed className="h-4 w-4" />
                            </Button>
                        </div>
                        </div>
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                 <LanguageSelector selectedLanguage={selectedLanguage} onSelectLanguage={setSelectedLanguage} />
            </div>
          </div>
          <Button type="submit" disabled={isPending} className="bg-accent text-accent-foreground hover:bg-accent/90">
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Get Recommendation
          </Button>
        </form>
      </Form>

      {isPending && (
         <div className="mt-12 text-center">
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
            <p className="mt-4 text-lg font-semibold">Generating recommendations...</p>
         </div>
      )}

      {error && <div className="mt-8 text-destructive">{error}</div>}

      {result && !isPending && (
        <div className="mt-12">
           <div className="mb-6 flex flex-col sm:flex-row items-center justify-center gap-4 text-center">
            <h3 className="text-2xl font-bold font-headline">
              Your Crop Recommendations
            </h3>
             <Button onClick={handleReadAloud} variant="outline" size="icon" disabled={isAudioLoading}>
                {isAudioLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Volume2 className="h-5 w-5" />}
              </Button>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {result.crops.map((crop) => {
              const englishCropName = Object.keys(cropImages).find(key => crop.name.toLowerCase().includes(key.toLowerCase()));
              const cropImage = englishCropName ? cropImages[englishCropName as keyof typeof cropImages] : null;
              return (
                <Card key={crop.name} className={cn("overflow-hidden flex flex-col transition-all", crop.isWeatherFavorable && "ring-2 ring-accent shadow-lg")}>
                  {cropImage && (
                    <div className="relative h-48 w-full">
                      <Image
                        src={cropImage.imageUrl}
                        alt={crop.name}
                        fill
                        className="object-cover"
                        data-ai-hint={cropImage.imageHint}
                      />
                       {crop.isWeatherFavorable && (
                        <div className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-accent/90 px-3 py-1 text-xs font-bold text-accent-foreground">
                          <Star className="h-4 w-4" />
                          Weather Favorable
                        </div>
                      )}
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle>{crop.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 flex-grow flex flex-col">
                     <div className="space-y-4 flex-grow">
                        <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <TrendingUp className="h-4 w-4 text-green-600" />
                            Expected Profit
                        </div>
                        <span className="font-bold text-green-600">
                            {crop.profit.toLocaleString()}/kg
                        </span>
                        </div>
                        <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Shield className="h-4 w-4 text-orange-600" />
                            Risk Level
                        </div>
                        <Badge className={getRiskBadge(crop.riskKey)}>
                            {crop.risk}
                        </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Sparkles className="h-4 w-4 text-blue-600" />
                            Resilience
                        </div>
                        <Badge variant="secondary">{crop.resilience}</Badge>
                        </div>
                     </div>
                     <div className="mt-4 pt-4 border-t flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <CalendarClock className="h-4 w-4 text-primary" />
                            Planting Season
                        </div>
                        <Badge variant={crop.plantingSeason.toLowerCase() === 'now' ? 'default' : 'outline'}>
                            {crop.plantingSeason}
                        </Badge>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}

    
