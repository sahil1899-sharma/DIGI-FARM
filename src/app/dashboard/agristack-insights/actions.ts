
'use server';

// This action is disabled because the backend has been erased.
// It returns a placeholder value to ensure the app does not crash.
export async function getAgriStackInsightsAction(input: {
  language: string;
}): Promise<{
  result?: any;
  error?: string;
}> {
  console.log("DEMO MODE: getAgriStackInsightsAction called, but backend is disabled.");
  
  const staticData = {
    bestPractices: [
        {
            title: "Zero-Till Wheat Sowing after Rice Harvest",
            source: "Punjab Agricultural University (PAU)",
            date: "October 2023",
            summary: "Direct sowing of wheat into rice stubble without tillage saves water, reduces costs, and improves soil health by retaining organic matter. Recommended for Northern plains.",
            tags: ["Wheat", "Water Conservation", "Soil Health"]
        },
        {
            title: "Integrated Pest Management (IPM) for Cotton",
            source: "ICAR - Central Institute for Cotton Research",
            date: "August 2023",
            summary: "Use of pheromone traps, biological agents (Trichogramma), and neem-based formulations to control bollworm populations, reducing reliance on chemical insecticides by up to 40%.",
            tags: ["Cotton", "Pest Management", "Sustainability"]
        }
    ],
    researchPapers: [
        {
            title: "Impact of Nano-Urea on Paddy Yields",
            source: "Indian Agricultural Research Institute (IARI)",
            date: "September 2023",
            summary: "Field trials indicate that foliar application of nano-urea can supplement up to 50% of the conventional nitrogen requirement for rice crops, improving nutrient use efficiency and reducing environmental runoff.",
            tags: ["Rice", "Fertilizer", "Nano-technology"]
        }
    ],
    satelliteInsights: {
        title: "NDVI Anomaly Detection in Central Jammu",
        imageUrl: "https://picsum.photos/seed/ndvi/600/400",
        imageHint: "satellite map",
        analysis: "Recent satellite data (NDVI index) shows a 15% lower vegetation index in the Marh block compared to the 5-year average for this period, suggesting potential crop stress.",
        recommendation: "Farmers in the Marh block should perform ground-truthing to check for moisture stress or nutrient deficiency. Prioritize irrigation if rainfall is scarce.",
        date: "Current Week"
    }
  };

  return { result: staticData };
}
