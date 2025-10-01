
"use client";

import { useState, useEffect, useTransition } from 'react';
import { getAgriStackInsightsAction } from './actions';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Satellite, TestTube, BookCopy, AlertTriangle } from 'lucide-react';
import { LanguageSelector } from '@/components/language-selector';
import { cn } from '@/lib/utils';
import Image from 'next/image';

type Insight = {
  title: string;
  source: string;
  date: string;
  summary: string;
  tags: string[];
};

type SatelliteInsight = {
  title: string;
  imageUrl: string;
  imageHint: string;
  analysis: string;
  recommendation: string;
  date: string;
};

type AgriStackData = {
  bestPractices: Insight[];
  researchPapers: Insight[];
  satelliteInsights: SatelliteInsight;
};

const sectionIcons = {
  bestPractices: <BookCopy className="h-5 w-5" />,
  researchPapers: <TestTube className="h-5 w-5" />,
  satelliteInsights: <Satellite className="h-5 w-5" />,
};

export function AgriStackInsightsView() {
  const [isPending, startTransition] = useTransition();
  const [insights, setInsights] = useState<AgriStackData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState("en-US");

  useEffect(() => {
    startTransition(async () => {
      setError(null);
      const { result, error } = await getAgriStackInsightsAction({ language: selectedLanguage });
      if (error) {
        setError(error);
      } else {
        setInsights(result);
      }
    });
  }, [selectedLanguage]);

  return (
    <div className="space-y-8">
      <div className="flex justify-start">
        <LanguageSelector selectedLanguage={selectedLanguage} onSelectLanguage={setSelectedLanguage} />
      </div>

      {isPending && (
        <div className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-12 w-full" />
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

      {insights && !isPending && (
        <Accordion type="multiple" defaultValue={['best-practices', 'satellite-insights']} className="w-full">
          <AccordionItem value="best-practices">
            <AccordionTrigger className="text-lg font-semibold flex items-center gap-2">
              {sectionIcons.bestPractices} Crop Best Practices
            </AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4">
              {insights.bestPractices.map((item, index) => (
                <Card key={index}>
                  <CardHeader>
                    <CardTitle className="text-base">{item.title}</CardTitle>
                    <CardDescription>{item.source} - {item.date}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">{item.summary}</p>
                    <div className="flex flex-wrap gap-2">
                      {item.tags.map(tag => <Badge key={tag} variant="secondary">{tag}</Badge>)}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="satellite-insights">
            <AccordionTrigger className="text-lg font-semibold flex items-center gap-2">
              {sectionIcons.satelliteInsights} Satellite Imagery Insights
            </AccordionTrigger>
            <AccordionContent className="pt-4">
               <Card className="overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-2">
                    <div className="relative aspect-video">
                         <Image 
                            src={insights.satelliteInsights.imageUrl} 
                            alt={insights.satelliteInsights.title} 
                            fill 
                            className="object-cover"
                            data-ai-hint={insights.satelliteInsights.imageHint}
                        />
                    </div>
                    <div className="p-6">
                        <h3 className="font-bold text-lg">{insights.satelliteInsights.title}</h3>
                        <p className="text-xs text-muted-foreground mb-4">{insights.satelliteInsights.date}</p>
                        
                        <h4 className="font-semibold mt-4 text-primary">Analysis</h4>
                        <p className="text-sm text-muted-foreground">{insights.satelliteInsights.analysis}</p>

                        <h4 className="font-semibold mt-4 text-accent">Recommendation</h4>
                        <p className="text-sm text-muted-foreground">{insights.satelliteInsights.recommendation}</p>
                    </div>
                </div>
               </Card>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="research-papers">
            <AccordionTrigger className="text-lg font-semibold flex items-center gap-2">
              {sectionIcons.researchPapers} Latest Research
            </AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4">
               {insights.researchPapers.map((item, index) => (
                <Card key={index}>
                  <CardHeader>
                    <CardTitle className="text-base">{item.title}</CardTitle>
                    <CardDescription>{item.source} - {item.date}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">{item.summary}</p>
                     <div className="flex flex-wrap gap-2">
                      {item.tags.map(tag => <Badge key={tag} variant="outline">{tag}</Badge>)}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )}
    </div>
  );
}
