'use server';

// This action is disabled because the backend has been erased.
// It returns a placeholder value to ensure the app does not crash.
export async function analyzeFeedbackAction(input: {
  feedback: string;
  language: string;
}): Promise<{
  result?: any;
  error?: string;
}> {
  console.log("DEMO MODE: analyzeFeedbackAction called, but backend is disabled.");
  // Return a dummy success result. The UI for this feature only shows a success message.
  return { result: { sentiment: 'Positive', category: 'Praise', summary: 'Success' } };
}
