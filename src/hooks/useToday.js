'use client';

import { useSyncExternalStore } from 'react';

/** Today's date in Nigeria (YYYY-MM-DD). */
function todayInLagos() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos' }).format(new Date());
}

const noopSubscribe = () => () => {};

/**
 * Today's date, read on the device. On the server it is null, so pages never show
 * "days left" frozen at build time; the browser fills it in straight after loading.
 */
export function useToday() {
  return useSyncExternalStore(noopSubscribe, todayInLagos, () => null);
}
