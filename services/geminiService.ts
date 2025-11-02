import { GoogleGenAI } from "@google/genai";
import { ActivityType, Coordinates } from '../types';

if (!process.env.API_KEY) {
  console.error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const activityToEmoji: { [key in ActivityType]: string } = {
  [ActivityType.ROUTINE_CHECKPOINT]: '🛡️',
  [ActivityType.SPEED_TRAP]: '⚡️',
  [ActivityType.TRAFFIC_STOP]: '🚗',
  [ActivityType.HEAVY_PRESENCE]: '🚨',
  [ActivityType.OTHER]: '🤔'
};

export const generateReportSummary = async (activity: ActivityType, note: string | null): Promise<string> => {
  try {
    const emoji = activityToEmoji[activity];
    const noteText = note ? `The user added this note: \"${note}\".` : "The user did not add a note.";
    const prompt = `A user reported police activity in Manipal of type "${activity}". ${noteText} Create a concise, neutral, one-sentence summary for a public feed. Do not mention the location, user, or note. Start the summary with the emoji ${emoji}. For example: "${emoji} Police presence reported for a routine check."`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text.trim();
  } catch (error) {
    console.error("Error generating summary with Gemini:", error);
    // Fallback summary
    return `${activityToEmoji[activity]} Police activity (${activity}) reported. ${note || ''}`;
  }
};

export const reverseGeocode = async (coords: Coordinates): Promise<string> => {
  try {
    const prompt = `Based on the coordinates latitude: ${coords.latitude} and longitude: ${coords.longitude}, describe this precise location in Manipal, India in a short, human-readable format. Be very specific. Mention a nearby landmark, building, shop, or street intersection. For example, 'Outside Dollops, near Tiger Circle' or 'At the corner by the main temple'.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text.trim();
  } catch (error) {
    console.error("Error during reverse geocoding with Gemini:", error);
    return `Lat: ${coords.latitude.toFixed(4)}, Lon: ${coords.longitude.toFixed(4)}`;
  }
};