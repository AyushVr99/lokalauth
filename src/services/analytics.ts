import AsyncStorage from '@react-native-async-storage/async-storage';

const EVENTS_KEY = '@lokal_auth_events';

interface LogEntry {
  event: string;
  data: Record<string, unknown>;
  timestamp: string;
}

async function getStoredEvents(): Promise<LogEntry[]> {
  try {
    const stored = await AsyncStorage.getItem(EVENTS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

async function saveEvents(events: LogEntry[]): Promise<void> {
  try {
    await AsyncStorage.setItem(EVENTS_KEY, JSON.stringify(events));
  } catch {
    // Analytics failure should not break app
  }
}

export async function logEvent(
  event: string,
  data: Record<string, unknown> = {}
): Promise<void> {
  const entry: LogEntry = {
    event,
    data,
    timestamp: new Date().toISOString(),
  };
  const events = await getStoredEvents();
  events.push(entry);
  await saveEvents(events);
}

export async function getEventLogs(): Promise<LogEntry[]> {
  return getStoredEvents();
}
