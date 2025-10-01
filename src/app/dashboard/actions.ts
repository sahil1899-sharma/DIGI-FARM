'use server';

// This action is disabled because the backend has been erased.
// It returns a placeholder value to ensure the app does not crash.
export async function textToSpeechAction(input: {
  text: string;
  language: string;
}): Promise<{
  result?: { audioDataUri: string };
  error?: string;
}> {
  console.log("DEMO MODE: textToSpeechAction called, but backend is disabled.");
  return { result: { audioDataUri: "" } };
}


// This action is disabled because the backend has been erased.
// It returns a placeholder value to ensure the app does not crash.
export async function getWeatherAndAlertsAction(input: {
    location: string;
    language: string;
}): Promise<{
    result?: any;
    error?: string;
}> {
    console.log("DEMO MODE: getWeatherAndAlertsAction called, but backend is disabled.");
    return { result: { 
        weather: { temperature: 33, humidity: 60, windSpeed: 10, sowingWindow: 'Good' }, 
        weatherAlerts: [], 
        communityAlerts: [
            { title: "Locust swarm reported moving towards R.S. Pura.", area: "R.S. Pura", distance: "15km away", timestamp: "3 hours ago" },
            { title: "High demand for organic vegetables at Gandhi Nagar market.", area: "Gandhi Nagar", distance: "5km away", timestamp: "Yesterday" },
            { title: "Wild boar activity reported near agricultural fields in Marh.", area: "Marh Block", distance: "22km away", timestamp: "Yesterday" },
        ] 
    } };
}

// This action is disabled because the backend has been erased.
// It returns a placeholder value to ensure the app does not crash.
export async function getSchemesAction(input: {
    location: string;
    language: string;
}): Promise<{
    result?: any;
    error?: string;
}> {
    console.log("DEMO MODE: getSchemesAction called, but backend is disabled.");
    return { result: { 
        governmentSchemes: [
            {
                name: "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
                description: "Provides income support of ₹6,000 per year to all landholding farmer families.",
                link: "https://pmkisan.gov.in/"
            },
            {
                name: "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
                description: "An insurance service for farmers for their yields. It provides financial support to farmers suffering crop loss/damage arising out of unforeseen events.",
                link: "https://pmfby.gov.in/"
            },
            {
                name: "Kisan Credit Card (KCC) Scheme",
                description: "A scheme that provides farmers with timely access to credit for their agricultural needs.",
                link: "https://www.sbi.co.in/web/agri-rural/agriculture-banking/crop-finance/kisan-credit-card-kcc"
            }
        ] 
    } };
}

// This action is disabled because the backend has been erased.
// It returns a placeholder value to ensure the app does not crash.
export async function getMandiPricesAction(input: {
    location: string;
    language: string;
}): Promise<{
    result?: any;
    error?: string;
}> {
    console.log("DEMO MODE: getMandiPricesAction called, but backend is disabled.");
    return { result: { 
        mandiPrices: [
            { commodity: "Basmati (Raw)", market: "R.S. Pura", modal_price: 4200 },
            { commodity: "Wheat", market: "Jammu", modal_price: 2350 },
            { commodity: "Mustard", market: "Samba", modal_price: 5800 },
            { commodity: "Maize", market: "Udhampur", modal_price: 2100 },
            { commodity: "Apple", market: "Sopore (Kashmir)", modal_price: 8500 }
        ] 
    } };
}
