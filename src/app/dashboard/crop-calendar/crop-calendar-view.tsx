
"use client";

import { useState, useTransition, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format, addDays, parseISO } from "date-fns";
import {
  Form,
  FormControl,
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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { getCropCareScheduleAction } from "./actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, CalendarIcon, PlusCircle, Trash2, Droplets, FlaskConical, Bug, Info } from "lucide-react";
import { LanguageSelector } from "@/components/language-selector";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

// The CropCareScheduleOutput type is no longer available, so we define it locally.
type CropCareScheduleOutput = {
    schedule: {
        week: number;
        category: "Fertilizer" | "Irrigation" | "Pest Control" | "General";
        title: string;
        description: string;
    }[];
};


const formSchema = z.object({
  crop: z.string({ required_error: "Please select a crop." }),
  plantingDate: z.date({ required_error: "Please select a planting date." }),
  acres: z.number().optional(),
});

const availableCrops = ["Wheat", "Rice", "Corn", "Sugarcane", "Cotton", "Potato", "Tomato"];

type PlantedCrop = z.infer<typeof formSchema> & {
    id: string;
    schedule: CropCareScheduleOutput['schedule'] | null;
    isLoading: boolean;
    error: string | null;
};

const categoryIcons = {
    Fertilizer: <FlaskConical className="h-5 w-5 text-yellow-600" />,
    Irrigation: <Droplets className="h-5 w-5 text-blue-500" />,
    'Pest Control': <Bug className="h-5 w-5 text-red-600" />,
    General: <Info className="h-5 w-5 text-gray-500" />,
};

export function CropCalendarView() {
  const [isPending, startTransition] = useTransition();
  const [plantedCrops, setPlantedCrops] = useState<PlantedCrop[]>([]);
  const [selectedLanguage, setSelectedLanguage] = useState("en-US");
  const [location, setLocation] = useState("Jammu, Jammu and Kashmir"); // Assuming a default location

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        plantingDate: new Date(),
    }
  });

  const sortedSchedule = useMemo(() => {
    const allEvents = plantedCrops.flatMap(crop => {
        if (!crop.schedule) return [];
        return crop.schedule.map(event => ({
            ...event,
            cropName: crop.crop,
            date: addDays(crop.plantingDate, (event.week - 1) * 7),
        }))
    });
    return allEvents.sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [plantedCrops]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    const cropId = `${values.crop}-${Date.now()}`;
    const newCrop: PlantedCrop = {
        ...values,
        id: cropId,
        schedule: null,
        isLoading: true,
        error: null,
    };
    setPlantedCrops(prev => [...prev, newCrop]);
    form.reset({ plantingDate: new Date() });

    startTransition(async () => {
      const { result, error } = await getCropCareScheduleAction({
        crop: values.crop,
        plantingDate: format(values.plantingDate, "yyyy-MM-dd"),
        location: location, // You might want to make this dynamic
        language: selectedLanguage,
      });

      setPlantedCrops(prev => prev.map(c => {
        if (c.id === cropId) {
            return {
                ...c,
                isLoading: false,
                schedule: result ? result.schedule : null,
                error: error,
            }
        }
        return c;
      }))
    });
  }
  
  const removeCrop = (id: string) => {
    setPlantedCrops(prev => prev.filter(c => c.id !== id));
  }

  return (
    <div className="space-y-8">
        <Card>
            <CardHeader>
                <CardTitle>Add a New Crop</CardTitle>
            </CardHeader>
            <CardContent>
                 <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <FormField
                                control={form.control}
                                name="crop"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Crop</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger><SelectValue placeholder="Select a crop" /></SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {availableCrops.map((crop) => (
                                        <SelectItem key={crop} value={crop}>{crop}</SelectItem>
                                        ))}
                                    </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name="plantingDate"
                                render={({ field }) => (
                                <FormItem className="flex flex-col">
                                    <FormLabel>Planting Date</FormLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                        <FormControl>
                                            <Button
                                            variant={"outline"}
                                            className={cn(
                                                "w-full pl-3 text-left font-normal",
                                                !field.value && "text-muted-foreground"
                                            )}
                                            >
                                            {field.value ? (
                                                format(field.value, "PPP")
                                            ) : (
                                                <span>Pick a date</span>
                                            )}
                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                            </Button>
                                        </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar
                                            mode="single"
                                            selected={field.value}
                                            onSelect={field.onChange}
                                            disabled={(date) => date > new Date() || date < new Date("2000-01-01")}
                                            initialFocus
                                        />
                                        </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="acres"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Area (Acres)</FormLabel>
                                    <FormControl>
                                    <Input 
                                        type="number" 
                                        placeholder="e.g., 2.5" 
                                        {...field} 
                                        onChange={event => field.onChange(+event.target.value)}
                                    />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                            <div className="flex items-end">
                                <Button type="submit" disabled={isPending} className="w-full bg-accent text-accent-foreground">
                                    <PlusCircle className="mr-2 h-4 w-4" /> Add Crop
                                </Button>
                            </div>
                        </div>
                         <div className="mt-4">
                             <LanguageSelector selectedLanguage={selectedLanguage} onSelectLanguage={setSelectedLanguage} />
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
        
        <div className="mt-8">
            <h3 className="text-xl font-bold font-headline mb-4">Your Crop Timeline</h3>
            {plantedCrops.length === 0 ? (
                <Alert>
                    <CalendarIcon className="h-4 w-4"/>
                    <AlertTitle>No Crops Added Yet</AlertTitle>
                    <AlertDescription>
                        Add a crop using the form above to see your personalized care schedule.
                    </AlertDescription>
                </Alert>
            ) : (
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                    <h4 className="font-semibold mb-2">Active Crops</h4>
                    <div className="space-y-2">
                        {plantedCrops.map(crop => (
                            <Card key={crop.id} className="flex items-center p-3">
                                <div className="flex-grow">
                                    <p className="font-bold">{crop.crop}</p>
                                    <p className="text-sm text-muted-foreground">Planted: {format(crop.plantingDate, "PPP")}</p>
                                </div>
                                {crop.isLoading && <Loader2 className="h-5 w-5 animate-spin" />}
                                <Button variant="ghost" size="icon" onClick={() => removeCrop(crop.id)}>
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                            </Card>
                        ))}
                    </div>
                </div>
                 <div className="lg:col-span-2">
                     <h4 className="font-semibold mb-2">Upcoming Tasks</h4>
                      <ScrollArea className="h-[400px] w-full rounded-md border p-4">
                          {sortedSchedule.length === 0 && !plantedCrops.some(c => c.isLoading) && (
                            <p className="text-muted-foreground">No upcoming tasks. Your schedule will appear here once generated.</p>
                          )}
                           {plantedCrops.some(c => c.isLoading) && sortedSchedule.length === 0 && (
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <Loader2 className="h-4 w-4 animate-spin"/>
                                <span>Generating your schedule...</span>
                            </div>
                          )}

                         <div className="relative space-y-6 before:absolute before:inset-0 before:ml-5 before:h-full before:w-0.5 before:bg-muted">
                            {sortedSchedule.map((event, index) => (
                                <div key={index} className="relative flex gap-6">
                                     <div className="h-10 w-10 flex items-center justify-center rounded-full bg-background border-2 border-primary-foreground shadow-sm">
                                        {categoryIcons[event.category]}
                                    </div>
                                    <div className="flex-grow">
                                        <Card>
                                            <CardHeader className="p-3">
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <p className="text-xs text-muted-foreground">{format(event.date, "PPP")} (Week {event.week})</p>
                                                        <CardTitle className="text-base mt-1">{event.title}</CardTitle>
                                                    </div>
                                                    <Badge variant="secondary">{event.cropName}</Badge>
                                                </div>
                                            </CardHeader>
                                            <CardContent className="p-3 pt-0">
                                                <p className="text-sm text-muted-foreground">{event.description}</p>
                                            </CardContent>
                                        </Card>
                                    </div>
                                </div>
                            ))}
                        </div>
                      </ScrollArea>
                 </div>

             </div>
            )}
        </div>
    </div>
  );
}



    
