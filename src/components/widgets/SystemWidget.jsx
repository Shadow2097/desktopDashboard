import Card from '../Card';

function SystemWidget({ metrics, dragProps }) {
  return (
    <Card id="card-system" title="💻 System Resources" subtitle="Real-time" dragProps={dragProps}>
      <div>
        <div className="metric-row">
          <span className="metric-bar-label">CPU Usage</span>
          <span className="metric-bar-value">{metrics.cpuLoad}%</span>
        </div>
        <div className="metric-bar-bg">
          <div className="metric-bar-fill" style={{ width: `${metrics.cpuLoad}%` }}></div>
        </div>
      </div>
      <div>
        <div className="metric-row">
          <span className="metric-bar-label">Memory (RAM)</span>
          <span className="metric-bar-value">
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
