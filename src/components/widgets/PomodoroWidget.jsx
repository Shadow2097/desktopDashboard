import Card from '../Card';

function PomodoroWidget({ seconds, active, onStartStop, onReset, dragProps }) {
  const formatTime = () => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m < 10 ? '0' + m : m}:${s < 10 ? '0' + s : s}`;
  };

  return (
    <Card id="card-pomo" title="⏱️ Pomodoro" dragProps={dragProps}>
      <div className="pomo-display">{formatTime()}</div>
      <div className="pomo-controls">
        <button className="pomo-btn" onClick={onStartStop}>
          {active ? 'Pause' : 'Start'}
        </button>
        <button className="pomo-btn" onClick={onReset}>
          Reset
        </button>
      </div>
    </Card>
  );
}

export default PomodoroWidget;
