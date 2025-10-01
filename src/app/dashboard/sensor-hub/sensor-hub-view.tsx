
"use client";

import { useState, useEffect, useTransition } from 'react';
import { getSensorDataAction, updateSensorDataAction } from './actions';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Thermometer, Droplets, FlaskConical, Lightbulb, Loader2, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type SensorData = {
  soilMoisture: number;
  temperature: number;
  ph: number;
};

type Recommendation = {
  title: string;
  description: string;
  severity: "low" | "medium" | "high";
};

const SensorCard = ({
  icon,
  title,
  value,
  unit,
  onValueChange,
  isPending
}: {
  icon: React.ReactNode;
  title: string;
  value: number;
  unit: string;
  onValueChange: (newValue: number) => void;
  isPending: boolean;
}) => {
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const getBackgroundColor = () => {
    if (title === 'Soil Moisture') {
      if (localValue < 30) return 'bg-yellow-100 dark:bg-yellow-900/30';
      if (localValue > 70) return 'bg-blue-100 dark:bg-blue-900/30';
      return 'bg-green-100 dark:bg-green-900/30';
    }
    if (title === 'Soil pH') {
        if (localValue < 6 || localValue > 7.5) return 'bg-yellow-100 dark:bg-yellow-900/30';
        return 'bg-green-100 dark:bg-green-900/30';
    }
    return 'bg-background';
  }

  return (
    <Card className={cn("transition-colors", getBackgroundColor())}>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-3">
          {icon}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-4xl font-bold text-primary">
          {localValue.toFixed(1)}
          <span className="text-2xl text-muted-foreground">{unit}</span>
        </div>
        <Slider
          value={[localValue]}
          onValueChange={(val) => setLocalValue(val[0])}
          max={title === 'Soil Moisture' ? 100 : title === 'Soil pH' ? 14 : 50}
          step={title === 'Soil pH' ? 0.1 : 1}
          className="my-4"
          disabled={isPending}
        />
        <Button onClick={() => onValueChange(localValue)} disabled={isPending || localValue === value} size="sm">
          {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Save className="mr-2 h-4 w-4" />}
          Update
        </Button>
      </CardContent>
    </Card>
  );
};


export function SensorHubView() {
  const [isFetching, startFetching] = useTransition();
  const [isUpdating, startUpdating] = useTransition();
  const [sensorData, setSensorData] = useState<SensorData | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    startFetching(async () => {
      const { result, error } = await getSensorDataAction();
      if (error) {
        setError(error);
      } else {
        setSensorData(result!);
      }
    });
  }, []);
  
  useEffect(() => {
    if (sensorData) {
        const newRecs: Recommendation[] = [];
        if (sensorData.soilMoisture < 30) {
            newRecs.push({ title: "Low Soil Moisture", description: "The soil is very dry. Immediate irrigation is recommended to avoid crop stress.", severity: "high" });
        } else if (sensorData.soilMoisture > 70) {
            newRecs.push({ title: "High Soil Moisture", description: "Soil is waterlogged. Pause irrigation to prevent root rot and nutrient leaching.", severity: "medium" });
        }

        if (sensorData.ph < 6.0) {
            newRecs.push({ title: "Acidic Soil (Low pH)", description: "Soil is too acidic. Consider applying lime to raise the pH to an optimal level for nutrient uptake.", severity: "medium" });
        } else if (sensorData.ph > 7.5) {
             newRecs.push({ title: "Alkaline Soil (High pH)", description: "Soil is too alkaline. Consider applying sulfur or using acidifying fertilizers to lower the pH.", severity: "medium" });
        }
        
        if (newRecs.length === 0) {
            newRecs.push({ title: "Optimal Conditions", description: "Your soil conditions are currently optimal. Keep monitoring for any changes.", severity: "low" });
        }
        setRecommendations(newRecs);
    }
  }, [sensorData]);

  const handleUpdate = (sensor: keyof SensorData, value: number) => {
    startUpdating(async () => {
        const { result, error } = await updateSensorDataAction(sensor, value);
        if (error) {
            toast({ variant: 'destructive', title: "Update failed", description: error });
        } else {
            setSensorData(result!);
            toast({ title: "Success", description: `${sensor} value updated.` });
        }
    });
  }

  const isPending = isFetching || isUpdating;

  return (
    <div className="space-y-8">
      {isFetching && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-10 w-1/2" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-9 w-24 mt-2" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {sensorData && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <SensorCard
            icon={<Droplets />}
            title="Soil Moisture"
            value={sensorData.soilMoisture}
            unit="%"
            onValueChange={(val) => handleUpdate('soilMoisture', val)}
            isPending={isPending}
          />
          <SensorCard
            icon={<Thermometer />}
            title="Temperature"
            value={sensorData.temperature}
            unit="°C"
            onValueChange={(val) => handleUpdate('temperature', val)}
            isPending={isPending}
          />
          <SensorCard
            icon={<FlaskConical />}
            title="Soil pH"
            value={sensorData.ph}
            unit=""
            onValueChange={(val) => handleUpdate('ph', val)}
            isPending={isPending}
          />
        </div>
      )}
      
      <div>
        <h3 className="text-xl font-bold font-headline mb-4 flex items-center gap-2"><Lightbulb className="text-accent" /> AI Recommendations</h3>
        {isPending ? (
            <Skeleton className="h-24 w-full" />
        ) : (
            <div className="space-y-4">
                {recommendations.map((rec, i) => (
                    <Alert key={i} variant={rec.severity === 'high' ? 'destructive' : 'default'}>
                        <AlertTitle>{rec.title}</AlertTitle>
                        <AlertDescription>{rec.description}</AlertDescription>
                    </Alert>
                ))}
            </div>
        )}
      </div>

    </div>
  );
}
