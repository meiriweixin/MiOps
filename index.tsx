
import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { MsalProvider } from '@azure/msal-react';
import { PublicClientApplication } from '@azure/msal-browser';
import { msalConfig } from './auth/authConfig';
import { SessionTracker } from './components/SessionTracker';
import './index.css';
import App from './App';

/**
 * Root wrapper that initialises the MSAL PublicClientApplication
 * and provides it to the entire component tree via MsalProvider.
 */
const Root: React.FC = () => {
  const [msalInstance, setMsalInstance] =
    useState<PublicClientApplication | null>(null);

  useEffect(() => {
    const instance = new PublicClientApplication(msalConfig);
    setMsalInstance(instance);
  }, []);

  // Wait until MSAL is ready before rendering anything
  if (!msalInstance) return null;

  return (
    <MsalProvider instance={msalInstance}>
      <SessionTracker />
      <App />
    </MsalProvider>
  );
};

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);
