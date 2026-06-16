import { useState, useEffect, useRef } from 'react';

export function useGoogleData(googleToken, googleRefreshToken, googleClientId, googleClientSecret, isDecrypted) {
  const [calendarEvents, setCalendarEvents] = useState(null);
  const [gmailEmails, setGmailEmails] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const activeTokenRef = useRef(googleToken);
  const tokenExpiryRef = useRef(0);

  // Sync token ref when parent googleToken prop changes
  useEffect(() => {
    activeTokenRef.current = googleToken;
    tokenExpiryRef.current = googleToken ? Date.now() + 3500 * 1000 : 0;
  }, [googleToken]);

  useEffect(() => {
    if (!isDecrypted) return;

    setError(null);
    setLoading(!!googleToken || !!googleRefreshToken);

    let isSubscribed = true;
    let intervalId = null;

    const getOrRefreshToken = async () => {
      const now = Date.now();
      
      // If we have a valid token that has more than 30s left
      if (activeTokenRef.current && tokenExpiryRef.current > now + 30000) {
        return activeTokenRef.current;
      }

      // If missing/expired and we have refresh details, call the token endpoint
      if (googleRefreshToken && googleClientId && googleClientSecret) {
        try {
          console.log('Refreshing Google OAuth access token...');
          const res = await fetch('https://oauth2.googleapis.com/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
              client_id: googleClientId,
              client_secret: googleClientSecret,
              refresh_token: googleRefreshToken,
              grant_type: 'refresh_token'
            })
          });

          if (res.ok) {
            const data = await res.json();
            const freshToken = data.access_token;
            const expiresIn = data.expires_in || 3600;

            activeTokenRef.current = freshToken;
            tokenExpiryRef.current = Date.now() + expiresIn * 1000;
            console.log('Google OAuth token refreshed successfully.');
            return freshToken;
          } else {
            const errorText = await res.text();
            console.error('Failed to refresh Google OAuth token:', res.status, errorText);
          }
        } catch (err) {
          console.error('Error refreshing Google OAuth token:', err);
        }
      }

      return activeTokenRef.current;
    };

    const fetchGoogleData = async () => {
      const token = await getOrRefreshToken();

      if (!token) {
        if (isSubscribed) {
          setCalendarEvents(null);
          setGmailEmails(null);
          setError('missing_token');
          setLoading(false);
        }
        return;
      }

      // Fetch Google Calendar Today's Events
      try {
        const timeMin = new Date().toISOString();
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);
        const timeMax = todayEnd.toISOString();

        const resCal = await fetch(
          `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${timeMin}&timeMax=${timeMax}&singleEvents=true&orderBy=startTime`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        if (!isSubscribed) return;

        if (resCal.status === 401 || resCal.status === 403) {
          setError('unauthorized');
          setLoading(false);
          setCalendarEvents([]);
          setGmailEmails([]);
          if (intervalId) {
            clearInterval(intervalId);
            intervalId = null;
          }
          return;
        }

        if (resCal.ok) {
          const data = await resCal.json();
          const events = data.items.map((item) => {
            const startStr = item.start.dateTime || item.start.date;
            const start = new Date(startStr);
            const time = start.toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: false
            });
            return {
              time,
              title: item.summary,
              desc: item.description || 'No description',
              color: 'var(--accent-color)'
            };
          });
          setCalendarEvents(events);
        } else {
          console.error('Google Calendar fetch failed:', resCal.status);
          setError('failed');
          setCalendarEvents([]);
        }
      } catch (err) {
        console.error('Google Calendar error:', err);
        if (isSubscribed) {
          setError('error');
          setCalendarEvents([]);
        }
      }

      // Fetch Gmail Unread messages
      try {
        const resMail = await fetch(
          'https://gmail.googleapis.com/gmail/v1/users/me/messages?q=is:unread&maxResults=3',
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        if (!isSubscribed) return;

        if (resMail.status === 401 || resMail.status === 403) {
          setError('unauthorized');
          setLoading(false);
          setGmailEmails([]);
          if (intervalId) {
            clearInterval(intervalId);
            intervalId = null;
          }
          return;
        }

        if (resMail.ok) {
          const data = await resMail.json();
          if (data.messages && data.messages.length > 0) {
            const detailsPromises = data.messages.map(async (msg) => {
              const resMsg = await fetch(
                `https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}`,
                {
                  headers: { Authorization: `Bearer ${token}` }
                }
              );
              if (resMsg.ok) {
                const msgData = await resMsg.json();
                const subjectHeader = msgData.payload.headers.find(
                  (h) => h.name.toLowerCase() === 'subject'
                );
                const fromHeader = msgData.payload.headers.find(
                  (h) => h.name.toLowerCase() === 'from'
                );
                return {
                  title: subjectHeader ? subjectHeader.value : 'No Subject',
                  sender: fromHeader ? fromHeader.value.split('<')[0].trim() : 'Unknown',
                  type: 'email'
                };
              }
              return null;
            });
            const emailItems = (await Promise.all(detailsPromises)).filter(Boolean);
            setGmailEmails(emailItems);
          } else {
            setGmailEmails([]);
          }
          setError(null);
        } else {
          console.error('Gmail fetch failed:', resMail.status);
          setError('failed');
          setGmailEmails([]);
        }
      } catch (err) {
        console.error('Gmail API error:', err);
        if (isSubscribed) {
          setError('error');
          setGmailEmails([]);
        }
      } finally {
        if (isSubscribed) {
          setLoading(false);
        }
      }
    };

    fetchGoogleData();

    if (googleToken || googleRefreshToken) {
      intervalId = setInterval(fetchGoogleData, 10 * 60 * 1000); // 10 mins
    }

    return () => {
      isSubscribed = false;
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [googleToken, googleRefreshToken, googleClientId, googleClientSecret, isDecrypted]);

  return { calendarEvents, gmailEmails, error, loading };
}
