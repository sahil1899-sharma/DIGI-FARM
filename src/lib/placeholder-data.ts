export type WeatherData = {
  temperature: number;
  humidity: number;
  windSpeed: number;
  sowingWindow: string;
};

export type CommunityAlert = {
  id: string;
  title: string;
  area: string;
  distance: string;
  timestamp: string;
};

export type GovernmentScheme = {
  id: string;
  name: string;
  description: string;
  link: string;
};

export type CropPrice = {
  crop: string;
  msp: number;
  marketPrice: number;
  trend: "up" | "down" | "stable";
};
