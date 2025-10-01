
'use server';

// This action is disabled because the backend has been erased.
// It returns a placeholder value to ensure the app does not crash.
export async function getFertilizerScheduleAction(input: {
  shcData?: string;
  crop: string;
  location?: string;
  language: string;
}): Promise<{
  result?: any;
  error?: string;
}> {
    console.log("DEMO MODE: getFertilizerScheduleAction called, but backend is disabled.");
    
    const staticScheduleData = {
        fertilizerSchedule: `
- **Basal Dose (at sowing for Wheat):**
  - Urea: 25 kg/acre
  - DAP: 50 kg/acre
  - MOP: 20 kg/acre
- **First Top Dressing (25-30 days after sowing):**
  - Urea: 35 kg/acre
- **Second Top Dressing (50-55 days after sowing):**
  - Urea: 35 kg/acre
        `,
        costEstimate: `
- **Urea:** ~300 per 45kg bag
- **DAP:** ~1350 per 50kg bag
- **MOP:** ~1700 per 50kg bag

**Total Estimated Cost for Wheat:** 3500 - 4500 per acre
(Prices are approximate and vary by location and subsidy)
        `,
    };

  return { result: staticScheduleData };
}
