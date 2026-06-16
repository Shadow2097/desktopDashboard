import { useState, useEffect } from 'react';
import { loadInitialState } from '../utils/localStorage';

export function useCredentials() {
  const [credentials, setCredentials] = useState(() =>
    loadInitialState('dashboard_credentials', {
      weatherCity: 'New York, USA',
      weatherApiKey: '',
      githubToken: '',
      googleToken: ''
    })
  );
  const [isDecrypted, setIsDecrypted] = useState(false);

  // Decrypt saved credentials on mount
  useEffect(() => {
    const decryptSavedCredentials = async () => {
      const savedCreds = loadInitialState('dashboard_credentials', {
        weatherCity: 'New York, USA',
        weatherApiKey: '',
        githubToken: '',
        googleToken: ''
      });

      if (window.electronAPI) {
        try {
          const decrypted = { ...savedCreds };
          if (decrypted.weatherApiKey) {
            decrypted.weatherApiKey = await window.electronAPI.decryptToken(decrypted.weatherApiKey);
          }
          if (decrypted.githubToken) {
            decrypted.githubToken = await window.electronAPI.decryptToken(decrypted.githubToken);
          }
          if (decrypted.googleToken) {
            decrypted.googleToken = await window.electronAPI.decryptToken(decrypted.googleToken);
          }
          setCredentials(decrypted);
        } catch (e) {
          console.error('Failed to decrypt loaded credentials:', e);
        }
      } else {
        setCredentials(savedCreds);
      }
      setIsDecrypted(true);
    };

    decryptSavedCredentials();
  }, []);

  // Save credentials in encrypted format in localStorage
  useEffect(() => {
    if (!isDecrypted) return;

    const saveCredentials = async () => {
      if (window.electronAPI) {
        try {
          const encrypted = { ...credentials };
          if (encrypted.weatherApiKey) {
            encrypted.weatherApiKey = await window.electronAPI.encryptToken(encrypted.weatherApiKey);
          }
          if (encrypted.githubToken) {
            encrypted.githubToken = await window.electronAPI.encryptToken(encrypted.githubToken);
          }
          if (encrypted.googleToken) {
            encrypted.googleToken = await window.electronAPI.encryptToken(encrypted.googleToken);
          }
          localStorage.setItem('dashboard_credentials', JSON.stringify(encrypted));
        } catch (e) {
          console.error('Failed to encrypt credentials for saving:', e);
        }
      } else {
        localStorage.setItem('dashboard_credentials', JSON.stringify(credentials));
      }
    };

    saveCredentials();
  }, [credentials, isDecrypted]);

  return { credentials, setCredentials, isDecrypted };
}
