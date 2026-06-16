import Card from '../Card';

function CalendarWidget({ layout, events, dragProps }) {
  const displayEvents = events || [
    {
      time: '14:00',
      title: 'Database Schema Review',
      desc: 'Discussing indexes for read-heavy operations',
      color: 'var(--accent-color)'
    },
    {
      time: '15:30',
      title: 'Sync with frontend devs',
      desc: 'Reviewing dashboard design proposal mockup',
      color: 'var(--text-secondary)'
    }
  ];

  return (
    <Card
      id="card-calendar"
      title="📅 Calendar Appointments"
      subtitle="Today"
      className={layout === 'grid' ? 'span-2' : ''}
      dragProps={dragProps}
    >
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
    </Card>
  );
}

export default CalendarWidget;
