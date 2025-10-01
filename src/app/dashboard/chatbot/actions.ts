'use server';

// This action is disabled because the backend has been erased.
// It returns a placeholder value to ensure the app does not crash.
export async function chatAction(input: {
  query: string;
  language: string;
  history: { role: string; text: string }[];
}): Promise<{ result?: { response: string }; error?: string }> {
  console.log("DEMO MODE: chatAction called, but backend is disabled.");
  const historyCount = input.history.length;
  const historyMessage = historyCount > 0 
    ? `I see we have a history of ${historyCount} messages. Based on that, here is my mock response to your query: "${input.query}"`
    : `This is a mock response to your query: "${input.query}"`;

  return { result: { response: historyMessage } };
}
