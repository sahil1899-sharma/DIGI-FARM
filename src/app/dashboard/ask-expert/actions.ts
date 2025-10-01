'use server';

// This action is disabled because the backend has been erased.
// It returns a placeholder value to ensure the app does not crash.
export async function askExpertAction(input: {
  submission: { photo?: string; audio?: string };
  lang: string;
}): Promise<{ result?: { message: string }; error?: string }> {
  console.log("DEMO MODE: askExpertAction called, but backend is disabled.");
  // Return a success message to simulate a successful interaction.
  return { result: { message: "Your query has been submitted! Our experts will get back to you shortly." } };
}
