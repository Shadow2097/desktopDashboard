import { useState, useEffect } from 'react';

export function useGoogleData(googleToken, isDecrypted) {
  const [calendarEvents, setCalendarEvents] = useState(null);
  const [gmailEmails, setGmailEmails] = useState(null);

  useEffect(() => {
    if (!isDecrypted) return;
    const fetchGoogleData = async () => {
      if (!googleToken) {
        setCalendarEvents(null);
        setGmailEmails(null);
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
          setCalendarEvents([]);
        }
      } catch (err) {
        console.error('Google Calendar error:', err);
        setCalendarEvents([]);
      }

      // Fetch Gmail Unread messages
      try {
        const resMail = await fetch(
          'https://gmail.googleapis.com/gmail/v1/users/me/messages?q=is:unread&maxResults=3',
          {
            headers: { Authorization: `Bearer ${googleToken}` }
          }
        );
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
        } else {
          console.error('Gmail fetch failed:', resMail.status);
          setGmailEmails([]);
        }
      } catch (err) {
        console.error('Gmail API error:', err);
        setGmailEmails([]);
      }
    };

    fetchGoogleData();
    const interval = setInterval(fetchGoogleData, 10 * 60 * 1000); // 10 mins
    return () => clearInterval(interval);
  }, [googleToken, isDecrypted]);

  return { calendarEvents, gmailEmails };
}
