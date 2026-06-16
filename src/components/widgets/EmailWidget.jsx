import Card from '../Card';
import { mockNotifications } from '../../utils/mockData';

function EmailWidget({ items, googleError, githubError, loading, dragProps }) {
  const displayItems = items || mockNotifications;

  const showGoogleAuthError = googleError === 'unauthorized';
  const showGithubAuthError = githubError === 'unauthorized';
  const hasErrors = showGoogleAuthError || showGithubAuthError;

  return (
    <Card
      id="card-email"
      title="✉️ Notifications & Mail"
      subtitle={loading ? 'Updating...' : ''}
      dragProps={dragProps}
    >
      {hasErrors && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '8px' }}>
          {showGoogleAuthError && (
            <div className="widget-auth-error">
              <div className="widget-auth-error-title">⚠️ Google Auth Expired</div>
              <div className="widget-auth-error-desc">Gmail access denied. Please enter a valid Google Token in Settings.</div>
            </div>
          )}
          {showGithubAuthError && (
            <div className="widget-auth-error">
              <div className="widget-auth-error-title">⚠️ GitHub Token Rejected</div>
              <div className="widget-auth-error-desc">GitHub access denied. Please check your GitHub PAT in Settings.</div>
            </div>
          )}
        </div>
      )}

      {(!hasErrors || displayItems.length > 0) && (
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
      )}
    </Card>
  );
}

export default EmailWidget;
