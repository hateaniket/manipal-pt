import { Report } from '../types';

// This is a free, anonymous JSON hosting service. 
// I've replaced the old, non-functional URL with a new one.
// You can create your own at npoint.io to have a private data store.
const API_ENDPOINT = 'https://api.npoint.io/e05b6302e1a3b548b29c';

// We'll keep a small cache in memory to avoid unnecessary re-renders if the data hasn't changed.
let lastKnownData = '';

// Function to get reports from the backend
export const getReports = async (): Promise<Report[]> => {
  try {
    const response = await fetch(API_ENDPOINT);
    if (!response.ok) {
      throw new Error(`Network response was not ok: ${response.statusText}`);
    }
    const textData = await response.text();
    
    // If data hasn't changed, return an empty array to signal no update is needed.
    // This prevents re-rendering the entire list on every poll.
    if(textData === lastKnownData && lastKnownData !== '') {
        return [];
    }
    lastKnownData = textData;
    
    // Handle the case where the backend bin is empty or not valid JSON
    let reports: Report[] = [];
    try {
        const parsedData = JSON.parse(textData || '[]');
        reports = Array.isArray(parsedData) ? parsedData : [];
    } catch (e) {
        // If parsing fails (e.g., empty response), initialize with an empty array
        console.error("Failed to parse backend data, starting fresh.", e);
        reports = [];
    }

    return reports;

  } catch (error) {
    console.error("Failed to retrieve reports from backend:", error);
    // In case of a network error, we don't want to wipe out existing reports on the UI.
    // Throw the error so the calling component can handle it gracefully.
    throw error;
  }
};

// Function to add a new report
export const addReport = async (newReport: Report): Promise<Report[]> => {
  try {
    // 1. Get the latest list of reports from the server (Read)
    const currentReportsResponse = await fetch(API_ENDPOINT);
    let currentReports: Report[] = [];
    if (currentReportsResponse.ok) {
        try {
            const parsedData = await currentReportsResponse.json();
            if (Array.isArray(parsedData)) {
                currentReports = parsedData;
            }
        } catch (e) {
            // The bin might be empty or malformed, start fresh.
            console.warn("Could not parse existing reports. Starting a new list.");
            currentReports = [];
        }
    } else {
         // If we can't fetch, we might be starting from an empty bin.
         // Let's not throw an error but start a new list.
        console.warn("Could not fetch existing reports. Starting a new list.");
    }


    // 2. Add the new report to the list (Modify)
    const updatedReports = [newReport, ...currentReports];
    const updatedDataString = JSON.stringify(updatedReports, null, 2);

    // 3. Send the entire updated list back to the server (Write)
    const postResponse = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: updatedDataString,
    });

    if (!postResponse.ok) {
      throw new Error(`Failed to post updated reports: ${postResponse.statusText}`);
    }
    
    // Update cache immediately on successful post
    lastKnownData = updatedDataString;

    return updatedReports;

  } catch (error) {
    console.error("Failed to add report to backend:", error);
    throw error; // Re-throw to be handled by the UI
  }
};
