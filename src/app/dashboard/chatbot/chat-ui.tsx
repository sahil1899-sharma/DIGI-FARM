
"use client";

import { useState, useTransition, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { chatAction } from "./actions";
import { Bot, Loader2, Send, User } from "lucide-react";
import { VoiceInputButton } from "@/components/voice-input-button";
import { LanguageSelector } from "@/components/language-selector";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { textToSpeechAction } from "../actions";
import { useToast } from "@/hooks/use-toast";
import { Volume2 } from "lucide-react";

const formSchema = z.object({
  query: z.string().min(1, "Please enter a message."),
});

type Message = {
  id: string;
  role: "user" | "model";
  text: string;
  audioUrl?: string;
};

export function ChatUI() {
  const [isPending, startTransition] = useTransition();
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedLanguage, setSelectedLanguage] = useState("en-US");
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const userAvatar = PlaceHolderImages.find((img) => img.id === "user-avatar");
  const { toast } = useToast();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioLoading, setAudioLoading] = useState<Record<string, boolean>>({});

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      query: "",
    },
  });

  const handleVoiceInput = (transcript: string) => {
    form.setValue("query", form.getValues("query") + transcript);
  };
  
  useEffect(() => {
    if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
        if (viewport) {
             viewport.scrollTop = viewport.scrollHeight;
        }
    }
  }, [messages]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      text: values.query,
    };
    setMessages((prev) => [...prev, userMessage]);
    form.reset();

    startTransition(async () => {
      const { result, error } = await chatAction({
        query: values.query,
        language: selectedLanguage,
        history: messages.map(m => ({role: m.role, text: m.text})),
      });

      if (error) {
        const errorMessage: Message = {
          id: `bot-error-${Date.now()}`,
          role: "model",
          text: `Error: ${error}`,
        };
        setMessages((prev) => [...prev, errorMessage]);
      } else if (result) {
        const botMessage: Message = {
          id: `bot-${Date.now()}`,
          role: "model",
          text: result.response,
        };
        setMessages((prev) => [...prev, botMessage]);
      }
    });
  }

  const handleReadAloud = async (message: Message) => {
    if (message.audioUrl && audioRef.current) {
      audioRef.current.src = message.audioUrl;
      audioRef.current.play();
      return;
    }
    
    setAudioLoading(prev => ({ ...prev, [message.id]: true }));
    const { result, error } = await textToSpeechAction({ text: message.text, language: selectedLanguage });
    setAudioLoading(prev => ({ ...prev, [message.id]: false }));
    
    if (error) {
      toast({ variant: 'destructive', title: 'Audio Error', description: error });
    } else if (result && result.audioDataUri) {
        setMessages(prev => prev.map(m => m.id === message.id ? {...m, audioUrl: result.audioDataUri} : m));
        if (audioRef.current) {
            audioRef.current.src = result.audioDataUri;
            audioRef.current.play();
        }
    }
  };

  return (
    <div className="flex flex-col h-full">
       <audio ref={audioRef} className="hidden" />
      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        <div className="space-y-6">
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "flex items-start gap-4",
                message.role === "user" ? "justify-end" : ""
              )}
            >
              {message.role === "model" && (
                <Avatar className="h-8 w-8 border">
                  <AvatarFallback>
                    <Bot />
                  </AvatarFallback>
                </Avatar>
              )}
              <div
                className={cn(
                  "max-w-lg rounded-xl px-4 py-3",
                  message.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted"
                )}
              >
                <div className="prose prose-sm max-w-none text-foreground whitespace-pre-wrap">
                  {message.text}
                </div>
                 {message.role === "model" && (
                  <Button 
                    size="icon" 
                    variant="ghost" 
                    className="h-6 w-6 mt-2 -ml-1 text-muted-foreground"
                    onClick={() => handleReadAloud(message)}
                    disabled={audioLoading[message.id]}
                  >
                    {audioLoading[message.id] ? <Loader2 className="h-4 w-4 animate-spin"/> : <Volume2 className="h-4 w-4" />}
                  </Button>
                )}
              </div>
              {message.role === "user" && userAvatar && (
                <Avatar className="h-8 w-8 border">
                  <AvatarImage src={userAvatar.imageUrl} alt="User" />
                  <AvatarFallback>
                    <User />
                  </AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}
          {isPending && (
             <div className="flex items-start gap-4">
                <Avatar className="h-8 w-8 border">
                    <AvatarFallback><Bot /></AvatarFallback>
                </Avatar>
                 <div className="max-w-lg rounded-xl px-4 py-3 bg-muted flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin"/>
                    Thinking...
                </div>
             </div>
          )}
        </div>
      </ScrollArea>
      <div className="border-t p-4">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="query"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <div className="relative">
                      <Input
                        placeholder="Ask a question in English or Hindi..."
                        className="pr-20"
                        {...field}
                        disabled={isPending}
                      />
                      <div className="absolute top-0 right-0 flex h-full items-center">
                        <VoiceInputButton
                          onTranscript={handleVoiceInput}
                          lang={selectedLanguage}
                          className="bottom-0 right-10"
                        />
                        <Button
                          size="icon"
                          type="submit"
                          className="h-10 w-10"
                          disabled={isPending}
                        >
                          <Send className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <LanguageSelector
              selectedLanguage={selectedLanguage}
              onSelectLanguage={setSelectedLanguage}
            />
          </form>
        </Form>
      </div>
    </div>
  );
}
