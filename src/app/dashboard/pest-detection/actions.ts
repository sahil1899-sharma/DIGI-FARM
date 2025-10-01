'use server';

// This action is disabled because the backend has been erased.
// It returns a placeholder value to ensure the app does not crash.
export async function diagnosePestAction(input: {
  photoDataUri: string;
  description: string;
  language: string;
}): Promise<{
  result?: any;
  error?: string;
}> {
  console.log("DEMO MODE: diagnosePestAction called, but backend is disabled.");
  
  const staticDiagnosisData = {
    diagnosis: "This appears to be a Colorado Potato Beetle. It is a major pest of potato plants. Both the adult beetles and their larvae feed on potato leaves, which can quickly defoliate and weaken the plants, leading to significant yield loss.",
    actionPlan: `1.  **Hand-Picking:** For small gardens, regularly inspect plants and hand-pick the adult beetles, larvae (reddish-brown grubs), and orange-yellow egg clusters found on the underside of leaves.\n2.  **Crop Rotation:** Avoid planting potatoes or other related crops (like tomatoes and eggplant) in the same location for at least two years.\n3.  **Organic Insecticides:** Apply neem oil or spinosad-based insecticides, which are most effective against young larvae. Follow product instructions carefully.\n4.  **Row Covers:** Use floating row covers on young plants to create a physical barrier that prevents beetles from laying eggs.`
  };

  return { result: staticDiagnosisData };
}
