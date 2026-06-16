import { useState, useEffect } from 'react';
import { loadInitialState } from '../utils/localStorage';

export function useCredentials() {
  const [credentials, setCredentials] = useState(() =>
    loadInitialState('dashboard_credentials', {
      weatherCity: 'New York, USA',
      weatherApiKey: '',
      githubToken: '',
      googleToken: '',
      googleRefreshToken: '',
      googleClientId: '',
      googleClientSecret: ''
    })
  );
  const [isDecrypted, setIsDecrypted] = useState(false);
  const [encryptionAvailable, setEncryptionAvailable] = useState(true);

  // Decrypt saved credentials on mount
  useEffect(() => {
    const decryptSavedCredentials = async () => {
      const savedCreds = loadInitialState('dashboard_credentials', {
        weatherCity: 'New York, USA',
        weatherApiKey: '',
        githubToken: '',
        googleToken: '',
        googleRefreshToken: '',
        googleClientId: '',
        googleClientSecret: ''
      });

      if (window.electronAPI) {
        try {
          const testRes = await window.electronAPI.encryptToken('test');
          setEncryptionAvailable(testRes.encrypted);

          const decrypted = { ...savedCreds };
          if (decrypted.weatherApiKey) {
            const res = await window.electronAPI.decryptToken(decrypted.weatherApiKey);
            decrypted.weatherApiKey = res.value;
          }
          if (decrypted.githubToken) {
            const res = await window.electronAPI.decryptToken(decrypted.githubToken);
            decrypted.githubToken = res.value;
          }
          if (decrypted.googleToken) {
            const res = await window.electronAPI.decryptToken(decrypted.googleToken);
            decrypted.googleToken = res.value;
          }
          if (decrypted.googleRefreshToken) {
            const res = await window.electronAPI.decryptToken(decrypted.googleRefreshToken);
            decrypted.googleRefreshToken = res.value;
          }
          if (decrypted.googleClientId) {
            const res = await window.electronAPI.decryptToken(decrypted.googleClientId);
            decrypted.googleClientId = res.value;
          }
          if (decrypted.googleClientSecret) {
            const res = await window.electronAPI.decryptToken(decrypted.googleClientSecret);
            decrypted.googleClientSecret = res.value;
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
            const res = await window.electronAPI.encryptToken(encrypted.weatherApiKey);
            encrypted.weatherApiKey = res.value;
          }
          if (encrypted.githubToken) {
            const res = await window.electronAPI.encryptToken(encrypted.githubToken);
            encrypted.githubToken = res.value;
          }
          if (encrypted.googleToken) {
            const res = await window.electronAPI.encryptToken(encrypted.googleToken);
            encrypted.googleToken = res.value;
          }
          if (encrypted.googleRefreshToken) {
            const res = await window.electronAPI.encryptToken(encrypted.googleRefreshToken);
            encrypted.googleRefreshToken = res.value;
          }
          if (encrypted.googleClientId) {
            const res = await window.electronAPI.encryptToken(encrypted.googleClientId);
            encrypted.googleClientId = res.value;
          }
          if (encrypted.googleClientSecret) {
            const res = await window.electronAPI.encryptToken(encrypted.googleClientSecret);
            encrypted.googleClientSecret = res.value;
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

  return { credentials, setCredentials, isDecrypted, encryptionAvailable };
}
