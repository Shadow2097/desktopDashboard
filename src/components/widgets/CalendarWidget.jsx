import Card from '../Card';
import { mockCalendarEvents } from '../../utils/mockData';

function CalendarWidget({ layout, events, error, loading, dragProps }) {
  const displayEvents = events || mockCalendarEvents;

  return (
    <Card
      id="card-calendar"
      title="📅 Calendar Appointments"
      subtitle={loading ? 'Updating...' : 'Today'}
      className={layout === 'grid' ? 'span-2' : ''}
      dragProps={dragProps}
    >
      {error === 'unauthorized' ? (
        <div className="widget-auth-error">
          <div className="widget-auth-error-title">⚠️ Invalid Google Token</div>
          <div className="widget-auth-error-desc">
            Google authentication has expired or is invalid. Open Settings and enter a valid Google OAuth Access Token to sync your calendar.
          </div>
        </div>
      ) : (
        <div className="calendar-widget-content">
          {displayEvents.map((evt, idx) => (
            <div className="calendar-event-item" key={idx}>
              <div
                className="calendar-event-time"
                style={evt.color ? { color: evt.color } : {}}
              >
                {evt.time}
              </div>
              <div>
                <div className="calendar-event-title">{evt.title}</div>
                <div className="calendar-event-desc">{evt.desc}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

export default CalendarWidget;
