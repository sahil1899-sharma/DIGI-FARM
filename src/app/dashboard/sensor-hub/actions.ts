
'use server';

// This is a mock in-memory store for the demo.
// In a real app, this would be stored in Firestore per user/farm.
let MOCK_SENSOR_DATA = {
  soilMoisture: 45, // in percentage
  temperature: 28, // in Celsius
  ph: 6.8,
};

export async function getSensorDataAction(): Promise<{
  result?: typeof MOCK_SENSOR_DATA;
  error?: string;
}> {
  console.log("DEMO MODE: getSensorDataAction called.");
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
  return { result: MOCK_SENSOR_DATA };
}

export async function updateSensorDataAction(
  sensor: keyof typeof MOCK_SENSOR_DATA,
  value: number
): Promise<{
  result?: typeof MOCK_SENSOR_DATA;
  error?: string;
}> {
  console.log(`DEMO MODE: updateSensorDataAction called for ${sensor} with value ${value}.`);
  
  if (typeof MOCK_SENSOR_DATA[sensor] !== 'number') {
    return { error: "Invalid sensor specified." };
  }

  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  MOCK_SENSOR_DATA[sensor] = value;
  
  return { result: MOCK_SENSOR_DATA };
}
