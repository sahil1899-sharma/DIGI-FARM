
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { getFertilizerScheduleAction } from "./actions";
import { textToSpeechAction } from "../actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, CircleDollarSign, CalendarDays, Volume2 } from "lucide-react";
import { VoiceInputButton } from "@/components/voice-input-button";
import { Input } from "@/components/ui/input";
import { LanguageSelector } from "@/components/language-selector";
import { useToast } from "@/hooks/use-toast";

// The FertilizerScheduleOutput type is no longer available, so we define it locally.
type FertilizerScheduleOutput = {
    fertilizerSchedule: string;
    costEstimate: string;
};


const formSchema = z.object({
  shcData: z.string().optional(),
  crop: z.string({ required_error: "Please select a crop." }),
  location: z.string().optional(),
});

const shcPlaceholder = `pH: 7.2
EC (dS/m): 0.4
Organic Carbon (%): 0.6
Nitrogen (N) (kg/ha): 250 (Low)
Phosphorus (P) (kg/ha): 15 (Low)
Potassium (K) (kg/ha): 180 (Medium)`;

const availableCrops = ["Wheat", "Rice", "Corn", "Sugarcane", "Cotton"];

export function FertilizerPlannerForm() {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<FertilizerScheduleOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState("en-US");
  const { toast } = useToast();
  
  const [audioUrls, setAudioUrls] = useState<{ schedule?: string; cost?: string; }>({});
  const [isAudioLoading, setIsAudioLoading] = useState<{ schedule?: boolean; cost?: boolean; }>({});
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

  function onSubmit(values: z.infer<typeof formSchema>) {
    startTransition(async () => {
      setError(null);
      setResult(null);
      setAudioUrls({});
      const { result, error } = await getFertilizerScheduleAction({
        shcData: values.shcData || "", 
        crop: values.crop,
        location: values.location,
        language: selectedLanguage,
      });
      if (error) {
        setError(error);
      } else {
        setResult(result);
      }
    });
  }

  const handleReadAloud = async (section: 'schedule' | 'cost', text: string) => {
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
                    If you do not provide this, please provide a location.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="space-y-8">
              <FormField
                control={form.control}
                name="crop"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Select Crop</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a crop to plan for" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {availableCrops.map((crop) => (
                          <SelectItem key={crop} value={crop}>
                            {crop}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location (Optional)</FormLabel>
                     <FormControl>
                      <div className="relative">
                        <Input placeholder="E.g., Panipat, Haryana" {...field} className="pr-12" />
                        <VoiceInputButton onTranscript={handleVoiceInput("location")} lang={selectedLanguage} />
                      </div>
                    </FormControl>
                    <FormDescription>
                      Used if Soil Health Card data is not provided.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <LanguageSelector selectedLanguage={selectedLanguage} onSelectLanguage={setSelectedLanguage} />
            </div>
          </div>
          <Button type="submit" disabled={isPending} className="bg-accent text-accent-foreground hover:bg-accent/90">
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Get Fertilizer Plan
          </Button>
        </form>
      </Form>

       {isPending && (
         <div className="mt-12 text-center">
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
            <p className="mt-4 text-lg font-semibold">Generating your plan...</p>
         </div>
      )}

      {error && <div className="mt-8 text-destructive">{error}</div>}

      {result && !isPending && (
        <div className="mt-12">
          <div className="mb-6 flex items-center justify-center gap-4 text-center">
            <h3 className="text-2xl font-bold font-headline">
              Your Fertilizer Plan
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <CalendarDays className="h-5 w-5 text-primary" />
                  Fertilizer Schedule
                </CardTitle>
                 <Button variant="ghost" size="icon" onClick={() => handleReadAloud('schedule', result.fertilizerSchedule)} disabled={isAudioLoading.schedule}>
                    {isAudioLoading.schedule ? <Loader2 className="h-4 w-4 animate-spin"/> : <Volume2 className="h-4 w-4" />}
                </Button>
              </CardHeader>
              <CardContent className="prose prose-sm max-w-none text-foreground whitespace-pre-wrap">
                {result.fertilizerSchedule}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <CircleDollarSign className="h-5 w-5 text-primary" />
                  Cost Estimate
                </CardTitle>
                <Button variant="ghost" size="icon" onClick={() => handleReadAloud('cost', result.costEstimate)} disabled={isAudioLoading.cost}>
                    {isAudioLoading.cost ? <Loader2 className="h-4 w-4 animate-spin"/> : <Volume2 className="h-4 w-4" />}
                </Button>
              </CardHeader>
              <CardContent className="prose prose-sm max-w-none text-foreground whitespace-pre-wrap">
                {result.costEstimate}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}
