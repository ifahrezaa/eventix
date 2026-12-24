import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { EVENTS } from '../data/events';
import { getJSON, setJSON } from '../services/storage';

const KEY = 'gigtix.events.v1';
const EventsContext = createContext(null);

export function EventsProvider({ children }) {
  const [events, setEvents] = useState(EVENTS);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    getJSON(KEY, null).then((saved) => { if (Array.isArray(saved)) setEvents(saved); }).catch(() => {}).finally(() => setLoading(false));
  }, []);
  const persist = useCallback(async (next) => { await setJSON(KEY, next); setEvents(next); }, []);
  const value = useMemo(() => ({
    events, loading,
    getEvent: (id) => events.find((event) => event.id === String(id)),
    saveEvent: async (event) => persist(events.some((item) => item.id === event.id) ? events.map((item) => item.id === event.id ? event : item) : [event, ...events]),
    deleteEvent: async (id) => persist(events.filter((event) => event.id !== id)),
  }), [events, loading, persist]);
  return <EventsContext.Provider value={value}>{children}</EventsContext.Provider>;
}

export const useEvents = () => useContext(EventsContext);
