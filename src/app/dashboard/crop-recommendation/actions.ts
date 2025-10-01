
'use server';

// This action is disabled because the backend has been erased.
// It returns a placeholder value to ensure the app does not crash.
export async function recommendCropsAction(input: {
  shcData?: string;
  location: string;
  language: string;
}): Promise<{
  result?: any;
  error?: string;
}> {
    console.log("DEMO MODE: recommendCropsAction called, but backend is disabled.");

    const staticRecommendationData = {
        crops: [
            {
                name: "Wheat",
                profit: 25, // Profit in INR per Kg
                risk: "Low",
                riskKey: "low",
                resilience: "High",
                isWeatherFavorable: true,
                plantingSeason: "Oct-Nov"
            },
            {
                name: "Mustard",
                profit: 55, // Profit in INR per Kg
                risk: "Low",
                riskKey: "low",
                resilience: "Medium",
                isWeatherFavorable: true,
                plantingSeason: "Sep-Oct"
            },
            {
                name: "Potato",
                profit: 15, // Profit in INR per Kg
                risk: "Medium",
                riskKey: "medium",
                resilience: "Medium",
                isWeatherFavorable: true,
                plantingSeason: "Oct-Nov"
            }
        ]
    };
    return { result: staticRecommendationData };
}

