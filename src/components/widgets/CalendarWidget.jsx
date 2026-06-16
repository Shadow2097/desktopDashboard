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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {displayEvents.map((evt, idx) => (
            <div
              style={{ display: 'flex', gap: '15px', alignItems: 'flex-start', padding: '6px 0' }}
              key={idx}
            >
              <div
                style={{
                  color: evt.color || 'var(--accent-color)',
                  fontWeight: 700,
                  fontSize: '0.9rem'
                }}
              >
                {evt.time}
              </div>
              <div>
                <div style={{ fontWeight: 500, fontSize: '0.95rem' }}>{evt.title}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{evt.desc}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

export default CalendarWidget;
