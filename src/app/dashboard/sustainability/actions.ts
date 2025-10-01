'use server';

// This action is disabled because the backend has been erased.
// It returns a placeholder value to ensure the app does not crash.
export async function getSustainabilityStatsAction(input: {
  language: string;
}): Promise<{
  result?: any;
  error?: string;
}> {
  console.log("DEMO MODE: getSustainabilityStatsAction called, but backend is disabled.");
  
  const staticData = {
    waterSaved: {
      value: 15, // in percentage
      description: "You've used 15% less water this month compared to traditional irrigation methods by following our irrigation schedule.",
    },
    fertilizerSaved: {
      value: 20, // in percentage
      description: "Your fertilizer usage is down by 20% by using AI-powered soil-test based recommendations.",
    },
    pesticideReduction: {
      value: 35, // in percentage
      description: "Organic and timely pest detection has reduced your chemical pesticide usage by 35%.",
    },
    carbonFootprint: {
      value: 50, // in kg
      unit: "kg CO₂e",
      description: "You've reduced your farm's carbon footprint by an estimated 50 kg this season through efficient practices."
    },
  };

  return { result: staticData };
}
