import { useState, useEffect } from 'react';

export function useGoogleData(googleToken, isDecrypted) {
  const [calendarEvents, setCalendarEvents] = useState(null);
  const [gmailEmails, setGmailEmails] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isDecrypted) return;

    setError(null);
    setLoading(!!googleToken);

    let isSubscribed = true;
    let intervalId = null;

    const fetchGoogleData = async () => {
      if (!googleToken) {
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
            headers: { Authorization: `Bearer ${googleToken}` }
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
            headers: { Authorization: `Bearer ${googleToken}` }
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
                  headers: { Authorization: `Bearer ${googleToken}` }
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

    if (googleToken) {
      intervalId = setInterval(fetchGoogleData, 10 * 60 * 1000); // 10 mins
    }

    return () => {
      isSubscribed = false;
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [googleToken, isDecrypted]);

  return { calendarEvents, gmailEmails, error, loading };
}
