
'use server';

// This action is disabled because the backend has been erased.
// It returns a placeholder value to ensure the app does not crash.
export async function getCropCareScheduleAction(input: {
  crop: string;
  plantingDate: string;
  location: string;
  language: string;
}): Promise<{
  result?: any;
  error?: string;
}> {
  console.log("DEMO MODE: getCropCareScheduleAction called, but backend is disabled.");

  const staticScheduleData = {
    schedule: [
        { week: 1, category: "General", title: "Planting Week", description: `This is the first week of planting ${input.crop}. Ensure the soil is well-prepared.` },
        { week: 2, category: "Irrigation", title: "First Irrigation", description: "Provide light irrigation to help the seeds germinate." },
        { week: 4, category: "Fertilizer", title: "Starter Fertilizer", description: "Apply a starter dose of NPK fertilizer. Consult local recommendations for exact dosage." },
        { week: 6, category: "Pest Control", title: "Pest Scouting", description: "Begin regular scouting for common pests and diseases." },
        { week: 8, category: "Irrigation", title: "Regular Irrigation", description: "Continue with regular irrigation cycles based on weather conditions." },
        { week: 10, category: "Fertilizer", title: "Top-dressing", description: `Apply the first top-dressing of Nitrogen for ${input.crop}.` }
    ]
  };

  return { result: staticScheduleData };
}

