

"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge";
import { DashboardHeader } from "@/components/dashboard/header";
import {
  ExternalLink,
  LocateFixed,
  Loader2,
  Wind,
  Droplets,
  Thermometer,
  Megaphone,
  Banknote,
  AreaChart,
  Volume2,
  AlertTriangle,
  Info,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { 
    getWeatherAndAlertsAction,
    getSchemesAction,
    getMandiPricesAction,
    textToSpeechAction
} from "./actions";
import { Skeleton } from "@/components/ui/skeleton";
import { LanguageSelector } from "@/components/language-selector";
import { cn } from "@/lib/utils";

// The types are no longer available, so we define them locally.
export type WeatherData = {
    temperature: number;
    humidity: number;
    windSpeed: number;
    sowingWindow: string;
};
export type WeatherAlert = {
    title: string;
    severity: string;
};
export type CommunityAlert = {
    title: string;
    area: string;
    distance: string;
    timestamp: string;
};
export type WeatherAndAlertsData = {
    weather: WeatherData;
    weatherAlerts: WeatherAlert[];
    communityAlerts: CommunityAlert[];
};
export type GovernmentScheme = {
    name: string;
    description: string;
    link: string;
};
export type SchemesData = {
    governmentSchemes: GovernmentScheme[];
};
export type MandiPrice = {
    commodity: string;
    market: string;
    modal_price: number;
};


type AudioState = {
  weather?: string;
  weatherAlerts?: string;
  communityAlerts?: string;
  governmentSchemes?: string;
};

type AudioLoadingState = {
  weather?: boolean;
  weatherAlerts?: boolean;
  communityAlerts?: boolean;
  governmentSchemes?: boolean;
};

type CacheData = {
    weatherData: WeatherAndAlertsData | null;
    schemesData: SchemesData | null;
    mandiData: { prices: MandiPrice[] } | null;
};

const cache = new Map<string, CacheData>();


export default function DashboardPage() {
  const [isWeatherLoading, setWeatherLoading] = useState(false);
  const [isSchemesLoading, setSchemesLoading] = useState(false);
  const [isMandiLoading, setMandiLoading] = useState(false);

  const [location, setLocation] = useState("");
  
  const [weatherData, setWeatherData] = useState<WeatherAndAlertsData | null>(null);
  const [schemesData, setSchemesData] = useState<SchemesData | null>(null);
  const [mandiData, setMandiData] = useState<{ prices: MandiPrice[] } | null>(null);

  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [schemesError, setSchemesError] = useState<string | null>(null);
  const [mandiError, setMandiError] = useState<string | null>(null);

  const [selectedLanguage, setSelectedLanguage] = useState("en-US");
  const [audio, setAudio] = useState<AudioState>({});
  const [audioLoading, setAudioLoading] = useState<AudioLoadingState>({});
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();

  const fetchDashboardData = useCallback((loc: string, lang: string) => {
    const cacheKey = `${loc}-${lang}`;
    if (cache.has(cacheKey)) {
        const cached = cache.get(cacheKey)!;
        setWeatherData(cached.weatherData);
        setSchemesData(cached.schemesData);
        setMandiData(cached.mandiData);
        return;
    }

    if (!loc) {
      setWeatherLoading(false);
      setSchemesLoading(false);
      setMandiLoading(false);
      return;
    };

    setWeatherLoading(true);
    setSchemesLoading(true);
    setMandiLoading(true);
    setWeatherData(null);
    setSchemesData(null);
    setMandiData(null);
    setWeatherError(null);
    setSchemesError(null);
    setMandiError(null);
    setAudio({});

    const weatherPromise = getWeatherAndAlertsAction({ location: loc, language: lang });
    const schemesPromise = getSchemesAction({ location: loc, language: lang });
    const mandiPromise = getMandiPricesAction({ location: loc, language: lang });

    Promise.all([weatherPromise, schemesPromise, mandiPromise]).then(([weatherResult, schemesResult, mandiResult]) => {
        const newCacheData: CacheData = { weatherData: null, schemesData: null, mandiData: null };
        
        if (weatherResult.error) setWeatherError(weatherResult.error);
        else {
            setWeatherData(weatherResult.result);
            newCacheData.weatherData = weatherResult.result;
        }
        setWeatherLoading(false);

        if (schemesResult.error) setSchemesError(schemesResult.error);
        else {
            setSchemesData(schemesResult.result);
            newCacheData.schemesData = schemesResult.result;
        }
        setSchemesLoading(false);

        if (mandiResult.error) setMandiError(mandiResult.error);
        else {
            const prices = { prices: mandiResult.result?.mandiPrices || [] };
            setMandiData(prices);
            newCacheData.mandiData = prices;
        }
        setMandiLoading(false);
        
        cache.set(cacheKey, newCacheData);
    });

  }, []);
  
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


  const handleUseCurrentLocation = () => {
    if (navigator.geolocation) {
      toast({ title: "Fetching location..." });
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`, {
              headers: {
                'User-Agent': 'DIGIFARM/1.0 (sharmasahil2365@gmail.com)'
              }
            }
          )
            .then((res) => {
               if (!res.ok) {
                    throw new Error(`HTTP error! status: ${res.status}`);
                }
                return res.json();
            })
            .then((data) => {
              const city =
                data.address.city ||
                data.address.town ||
                data.address.village;
              const state = data.address.state;
              if (city && state) {
                const determinedLocation = `${city}, ${state}`;
                setLocation(determinedLocation);
                toast({
                  title: "Location set!",
                  description: determinedLocation,
                });
                fetchDashboardData(determinedLocation, selectedLanguage);
              } else {
                toast({
                  variant: "destructive",
                  title: "Could not determine location name.",
                  description: "The geocoding service did not return a city and state."
                });
              }
            })
            .catch((err) => {
              console.error("Failed to fetch location details:", err);
              toast({
                variant: "destructive",
                title: "Failed to fetch location details.",
                description: "Please check your network connection or try again later."
              });
            });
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

  const handleLocationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchDashboardData(location, selectedLanguage);
  };
  
  // Refetch data when language changes
  const handleLanguageChange = (lang: string) => {
    setSelectedLanguage(lang);
    if(location) { // only refetch if a location is set
        fetchDashboardData(location, lang);
    }
  }

  const isAnythingLoading = isWeatherLoading || isSchemesLoading || isMandiLoading;
  const isAnythingRendered = weatherData || schemesData || mandiData || weatherError || schemesError || mandiError;

  return (
    <div className="flex flex-col h-full">
      <DashboardHeader title="Dashboard" />
       <audio ref={audioRef} className="hidden" />
      <main className="flex-1 overflow-auto p-4 md:p-6">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Your Location</CardTitle>
            <CardDescription>
              Get hyperlocal weather, alerts, and schemes.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleLocationSubmit}
              className="flex flex-col gap-4 sm:flex-row"
            >
              <div className="relative w-full">
                <Input
                  placeholder="E.g., Panipat, Haryana"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="pr-10"
                />
                <Button
                  size="icon"
                  variant="ghost"
                  type="button"
                  onClick={handleUseCurrentLocation}
                  className="absolute right-0 top-0 h-10 w-10 text-muted-foreground"
                  title="Use current location"
                >
                  <LocateFixed className="h-4 w-4" />
                </Button>
              </div>
              <Button type="submit" disabled={isAnythingLoading} className="bg-accent text-accent-foreground hover:bg-accent/90">
                {isAnythingLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Search
              </Button>
            </form>
            <div className="mt-4">
              <LanguageSelector selectedLanguage={selectedLanguage} onSelectLanguage={handleLanguageChange} />
            </div>
          </CardContent>
        </Card>

        {!isAnythingLoading && !isAnythingRendered && (
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>Welcome to your Dashboard!</AlertTitle>
            <AlertDescription>
              Enter a location above to get started. You can see local weather, alerts, government schemes, and mandi prices.
            </AlertDescription>
          </Alert>
        )}

        {isAnythingLoading || isAnythingRendered ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Thermometer className="text-primary"/> Today's Weather
                </CardTitle>
                {weatherData?.weather && (
                  <Button variant="ghost" size="icon" onClick={() => handleReadAloud('weather', `${weatherData.weather.temperature} degrees Celsius, ${weatherData.weather.humidity}% humidity. Sowing is ${weatherData.weather.sowingWindow}`)} disabled={audioLoading.weather}>
                      {audioLoading.weather ? <Loader2 className="h-4 w-4 animate-spin"/> : <Volume2 className="h-4 w-4" />}
                    </Button>
                )}
              </CardHeader>
              <CardContent>
                {isWeatherLoading ? (
                  <div className="space-y-2 pt-2">
                    <Skeleton className="h-8 w-1/2" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-6 w-3/4 mt-4" />
                  </div>
                ) : weatherData?.weather ? (
                  <>
                    <div className="text-2xl font-bold">{weatherData.weather.temperature}°C</div>
                    <div className="text-xs text-muted-foreground flex justify-between">
                      <span className="flex items-center gap-1"><Droplets className="h-3 w-3"/> Humidity: {weatherData.weather.humidity}%</span>
                      <span className="flex items-center gap-1"><Wind className="h-3 w-3"/> Wind: {weatherData.weather.windSpeed} km/h</span>
                    </div>
                    <div className="mt-4 flex items-center gap-2">
                      <p className="text-sm font-medium text-foreground">
                          Sowing:
                        </p>
                        <Badge variant={weatherData.weather.sowingWindow.includes("Optimal") ? "default" : "secondary"}>
                          {weatherData.weather.sowingWindow}
                        </Badge>
                    </div>
                  </>
                ) : (
                  <p className="text-muted-foreground text-sm pt-2">{weatherError || "Enter a location to see the weather."}</p>
                )}
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <AlertTriangle className="text-destructive"/> Weather Alerts
                </CardTitle>
                {weatherData?.weatherAlerts && weatherData.weatherAlerts.length > 0 && (
                  <Button variant="ghost" size="icon" onClick={() => handleReadAloud('weatherAlerts', weatherData.weatherAlerts.map(a => a.title).join('. '))} disabled={audioLoading.weatherAlerts}>
                      {audioLoading.weatherAlerts ? <Loader2 className="h-4 w-4 animate-spin"/> : <Volume2 className="h-4 w-4" />}
                    </Button>
                )}
              </CardHeader>
              <CardContent>
                {isWeatherLoading ? (
                  <div className="space-y-3 pt-2">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                ) : weatherData?.weatherAlerts && weatherData.weatherAlerts.length > 0 ? (
                  <ul className="space-y-2">
                    {weatherData.weatherAlerts.map((alert, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <div className={cn("mt-1 flex h-2 w-2 translate-y-1 rounded-full", alert.severity === "Warning" ? "bg-destructive" : "bg-yellow-500")} />
                        <div>
                          <p className="font-semibold text-sm">{alert.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {alert.severity}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted-foreground text-sm pt-2">{weatherError || "No critical weather alerts."}</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Megaphone className="text-primary"/> Community Alerts
                </CardTitle>
                {weatherData?.communityAlerts && weatherData.communityAlerts.length > 0 && (
                  <Button variant="ghost" size="icon" onClick={() => handleReadAloud('communityAlerts', weatherData.communityAlerts.map(a => a.title).join('. '))} disabled={audioLoading.communityAlerts}>
                      {audioLoading.communityAlerts ? <Loader2 className="h-4 w-4 animate-spin"/> : <Volume2 className="h-4 w-4" />}
                    </Button>
                )}
              </CardHeader>
              <CardContent>
                {isWeatherLoading ? (
                  <div className="space-y-3 pt-2">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                ) : weatherData?.communityAlerts && weatherData.communityAlerts.length > 0 ? (
                  <ul className="space-y-4">
                    {weatherData.communityAlerts.map((alert, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <div className="mt-1 flex h-2 w-2 translate-y-1 rounded-full bg-blue-500" />
                        <div>
                          <p className="font-semibold text-sm">{alert.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {alert.area} ({alert.distance}) &bull; {alert.timestamp}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted-foreground text-sm pt-2">{weatherError || "No community alerts."}</p>
                )}
              </CardContent>
            </Card>

            <Card className="lg:col-span-3">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Banknote className="text-primary"/> Government Schemes
                </CardTitle>
                {schemesData?.governmentSchemes && schemesData.governmentSchemes.length > 0 && (
                  <Button variant="ghost" size="icon" onClick={() => handleReadAloud('governmentSchemes', schemesData.governmentSchemes.map(s => s.name).join('. '))} disabled={audioLoading.governmentSchemes}>
                      {audioLoading.governmentSchemes ? <Loader2 className="h-4 w-4 animate-spin"/> : <Volume2 className="h-4 w-4" />}
                    </Button>
                )}
              </CardHeader>
              <CardContent>
                {isSchemesLoading ? (
                  <div className="space-y-4 pt-2">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                ) : schemesData?.governmentSchemes && schemesData.governmentSchemes.length > 0 ? (
                <ul className="space-y-4">
                  {schemesData.governmentSchemes.map((scheme, index) => (
                    <li key={index}>
                      <Link
                        href={scheme.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group font-semibold text-sm hover:underline"
                      >
                        {scheme.name}
                        <ExternalLink className="ml-1 inline-block h-3 w-3 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {scheme.description}
                      </p>
                    </li>
                  ))}
                </ul>
                ) : (
                  <p className="text-muted-foreground text-sm pt-2">{schemesError || "No schemes found."}</p>
                )}
              </CardContent>
            </Card>

            <Card className="md:col-span-2 lg:col-span-3">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AreaChart className="text-primary"/> Live Mandi Prices
                </CardTitle>
                <CardDescription>
                  Latest commodity prices from markets near you. Prices are in Indian Rupees.
                </CardDescription>
              </CardHeader>
              <CardContent>
                  {isMandiLoading ? (
                      <div className="space-y-2 pt-2">
                          <Skeleton className="h-8 w-full" />
                          <Skeleton className="h-8 w-full" />
                          <Skeleton className="h-8 w-full" />
                          <Skeleton className="h-8 w-full" />
                          <Skeleton className="h-8 w-full" />
                      </div>
                  ) : mandiData && mandiData.prices.length > 0 ? (
                      <>
                      
                      <Table>
                          <TableHeader>
                          <TableRow>
                              <TableHead>🌾 Crop</TableHead>
                              <TableHead>📍 Market</TableHead>
                              <TableHead className="text-right">Price (per Quintal)</TableHead>
                              <TableHead className="text-right">Price (per kg)</TableHead>
                          </TableRow>
                          </TableHeader>
                          <TableBody>
                          {mandiData.prices.map((price, index) => (
                              <TableRow key={index}>
                              <TableCell className="font-medium">{price.commodity}</TableCell>
                              <TableCell>{price.market}</TableCell>
                              <TableCell className="text-right">{price.modal_price.toLocaleString('en-IN')}</TableCell>
                              <TableCell className="text-right">{(price.modal_price / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                              </TableRow>
                          ))}
                          </TableBody>
                      </Table>
                      </>
                  ) : (
                    <p className="text-muted-foreground text-sm pt-2">{mandiError || "No price data available."}</p>
                  )}
              </CardContent>
            </Card>
          </div>
        ) : null}
      </main>
    </div>
  );
}

    