import Card from '../Card';

function SystemWidget({ metrics, dragProps }) {
  return (
    <Card id="card-system" title="💻 System Resources" subtitle="Real-time" dragProps={dragProps}>
      <div>
        <div className="metric-row">
          <span style={{ fontSize: '0.9rem' }}>CPU Usage</span>
          <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{metrics.cpuLoad}%</span>
        </div>
        <div className="metric-bar-bg">
          <div className="metric-bar-fill" style={{ width: `${metrics.cpuLoad}%` }}></div>
        </div>
      </div>
      <div>
        <div className="metric-row">
          <span style={{ fontSize: '0.9rem' }}>Memory (RAM)</span>
          <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>
            {metrics.memUsedPercent}% ({metrics.memUsedGB} GB / {metrics.memTotalGB} GB)
          </span>
        </div>
        <div className="metric-bar-bg">
          <div className="metric-bar-fill" style={{ width: `${metrics.memUsedPercent}%` }}></div>
        </div>
      </div>
    </Card>
  );
}

export default SystemWidget;
