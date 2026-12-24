import React, { createContext, useContext, useMemo, useState } from 'react';

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const [event, setEvent] = useState(null);
  const [qty, setQty] = useState({});

  const value = useMemo(
    () => ({
      event,
      qty,
      start: (ev) => {
        setEvent(ev);
        setQty({});
      },
      setTierQty: (tierId, n) => setQty((q) => ({ ...q, [tierId]: n })),
      clear: () => {
        setEvent(null);
        setQty({});
      },
    }),
    [event, qty]
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export const useBooking = () => useContext(BookingContext);
