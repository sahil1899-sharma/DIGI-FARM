"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { analyzeFeedbackAction } from "./actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Send, CheckCircle, AlertTriangle, PartyPopper } from "lucide-react";
import { VoiceInputButton } from "@/components/voice-input-button";
import { LanguageSelector } from "@/components/language-selector";

// The AnalyzeFeedbackOutput type is no longer available, so we define it locally.
type AnalyzeFeedbackOutput = {
    sentiment: string;
    category: string;
    summary: string;
};


const formSchema = z.object({
  feedback: z.string().min(10, "Please provide at least 10 characters of feedback."),
});


export function FeedbackForm() {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<AnalyzeFeedbackOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState("en-US");

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      feedback: "",
    },
  });

  const handleVoiceInput = (transcript: string) => {
    form.setValue("feedback", (form.getValues("feedback") || '') + ' ' + transcript);
  };

  function onSubmit(values: z.infer<typeof formSchema>) {
    startTransition(async () => {
      setError(null);
      setResult(null);
      
      const { result, error } = await analyzeFeedbackAction({
        feedback: values.feedback,
        language: selectedLanguage,
      });

      if (error) {
        setError(error);
      } else {
        // We don't display the analysis to the user, just a success message.
        // The analysis would be viewed by the app administrators in a separate dashboard.
        setResult({ sentiment: 'Positive', category: 'Praise', summary: 'Success' }); // Dummy result for success state
        form.reset();
      }
    });
  }

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <FormField
              control={form.control}
              name="feedback"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Feedback</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Textarea
                        placeholder="Tell us what you love, or what could be better..."
                        className="min-h-[150px] resize-none pr-12"
                        {...field}
                      />
                      <VoiceInputButton onTranscript={handleVoiceInput} lang={selectedLanguage} />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
                 <LanguageSelector selectedLanguage={selectedLanguage} onSelectLanguage={setSelectedLanguage} />
                <Button type="submit" disabled={isPending} className="bg-accent text-accent-foreground hover:bg-accent/90 w-full sm:w-auto">
                    {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                    Submit Feedback
                </Button>
            </div>
        </form>
      </Form>

      {isPending && (
         <div className="mt-12 text-center">
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
            <p className="mt-4 text-lg font-semibold">Submitting feedback...</p>
         </div>
      )}

      {error && !isPending && (
        <Card className="mt-8 border-destructive bg-destructive/10">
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
                    <PartyPopper className="h-6 w-6" />
                    Thank You!
                </CardTitle>
             </CardHeader>
             <CardContent>
                <p className="text-lg text-green-900">Your feedback has been submitted successfully. We appreciate you helping us improve!</p>
             </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}
