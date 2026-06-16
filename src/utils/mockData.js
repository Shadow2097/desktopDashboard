export const mockCalendarEvents = [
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

export const mockNotifications = [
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

export const mockWeatherData = {
  temp: '72°F',
  description: 'Partly Cloudy',
  city: 'New York, USA',
  icon: '🌤️'
};

export const mockSystemMetrics = {
  cpuLoad: 12,
  memUsedPercent: 45,
  memUsedGB: '7.2',
  memTotalGB: '16.0'
};

export const mockTodos = [
  { id: 1, text: 'Write dashboard project objectives', completed: true },
  { id: 2, text: 'Create mockup layout templates', completed: false },
  { id: 3, text: 'Setup local Electron app template', completed: false }
];
