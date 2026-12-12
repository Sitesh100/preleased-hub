'use client';

import type { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { persistor, store } from '@/src/redux/store';

// No PersistGate here: it renders nothing on the server, which left every public page empty for crawlers.
// Public pages only call open endpoints, and Navbar etc. re-render when the token rehydrates.
export default function Providers({ children }: { children: ReactNode }) {
  return <Provider store={store}>{children}</Provider>;
}

// Dashboards fire authenticated queries on mount, so they wait until the token is rehydrated.
export function RehydrationGate({ children }: { children: ReactNode }) {
  return <PersistGate persistor={persistor}>{children}</PersistGate>;
}
