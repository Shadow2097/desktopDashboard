import Card from '../Card';

function EmailWidget({ items, dragProps }) {
  const displayItems = items || [
    {
      title: 'GCP alert: API usage billing statement',
      sender: 'GCP Billing Services',
      type: 'email'
    },
    {
      title: 'Pull request #42 approved & merged',
      sender: 'GitHub Notifications',
      type: 'github'
    }
  ];

  return (
    <Card id="card-email" title="✉️ Notifications & Mail" dragProps={dragProps}>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {displayItems.map((item, idx) => (
          <div className="email-item" key={idx}>
            <div
              className="email-subject"
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <span>{item.type === 'github' ? '🐙' : '✉️'}</span>
              <span>{item.title}</span>
            </div>
            <div className="email-sender">{item.sender}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default EmailWidget;
