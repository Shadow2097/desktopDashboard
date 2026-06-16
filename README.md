# Desktop Dashboard

A high-fidelity, local productivity dashboard built with **React**, **Electron**, and **Vite**. It features a glassmorphic design system, hot-swappable themes, customizable layout arrangements, secure credential storage, and native drag-and-drop widget reordering.

---

## ✨ Features

- **🎨 High-Fidelity Glassmorphic Themes**: Hot-swappable visual systems styled in pure Vanilla CSS:
  - *Frosted Obsidian* (Default Dark)
  - *Nordic Forest* (Calming Green/Woodland)
  - *Cyberpunk Neon* (Vibrant Pink/Purple)
  - *Aurora Borealis* (Cosmic Emerald/Violet)
- **🎛️ Dynamic Layout Modes**:
  - *Modular Grid*: Clean, responsive three-column grid layout.
  - *Focus Split*: Divides widgets into a high-priority "Focus Zone" and secondary "Feed Zone".
  - *Canvas Mode*: Minimalist layout displaying only the clock, with a hidden widget drawer that slides up from the bottom of the screen.
- **↕️ Drag-and-Drop Widget Rearrangement**:
  - Rearrange widget layouts on the fly in any layout mode.
  - Uses native HTML5 Drag-and-Drop API to remain extremely lightweight.
  - Includes a dedicated drag handle (`⋮⋮`) to ensure card interactions (e.g. typing in text fields, clicking buttons) do not trigger accidental drag actions.
  - Swapped widget positions are saved automatically to `localStorage` and restored on application startup.
- **🔒 OS-Level Credential Security**:
  - Sensitive API tokens (GitHub, Gmail/Calendar OAuth, OpenWeatherMap) are encrypted at the OS level using Chromium/Electron's `safeStorage` (e.g. Windows DPAPI) before saving to the local disk.
  - Input fields in the Settings panel mask credentials by default, with toggleable eye (`👁️` / `🙈`) buttons to show/hide plaintext entries.
- **📦 Six Modular Widgets**:
  - **📅 Calendar Appointments**: Lists today's events from Google Calendar (via OAuth2 token) or falls back to static display.
  - **💻 System Resources**: Polls operating system metrics (CPU load and RAM usage in GB/%) every 3 seconds using Node's `systeminformation` library.
  - **📝 Project To-Do List**: Interactive task manager to add tasks, toggle completion states, and delete entries.
  - **🌤️ Weather**: Fetches real-time weather forecasts (temperature, sky condition, city) using OpenWeatherMap API, falling back to a mock data set with custom location settings when offline or token-free.
  - **⏱️ Pomodoro Timer**: Standard 25-minute timer with play, pause, and reset controls.
  - **✉️ Notifications & Mail**: Integrates unread messages from Gmail (OAuth2) and open pull requests/issues from GitHub (Personal Access Token).

---

## 🛠️ Architecture & Tech Stack

- **Runtime Wrapper**: [Electron](https://www.electronjs.org/) (Main & Preload script bridge)
- **Frontend library**: [React 19](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Styling**: Vanilla CSS utilizing CSS Custom Variables for high-performance theme swapping and blur filters.
- **Dependencies**:
  - `systeminformation` (System metric queries)
  - `concurrently` (Concurrent Vite + Electron runner)
  - `cross-env` (Cross-platform environment variables configuration)

---

## 🚀 Getting Started

### Prerequisites

Ensure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/desktop-dashboard.git
   cd desktop-dashboard
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

### Running the App

#### Development Mode (HMR Enabled)

To start the Vite development server and launch the Electron application wrapper simultaneously:
```bash
npm run dev
```

#### Production Mode (Built Assets)

1. Compile the frontend production bundle:
   ```bash
   npm run build
   ```

2. Launch Electron, loading the compiled static assets (`dist/index.html`):
   ```bash
   npm run electron
   ```

---

## 🔒 Configuration & Integrations

Click on the **⚙️ Settings** button in the dashboard customizer header to configure:
1. **Visibility**: Turn widgets on or off on the main screen.
2. **Weather Location**: Configure the location name for the weather widget.
3. **API Credentials**:
   - **OpenWeatherMap API Key**: Request a free key from [OpenWeatherMap](https://openweathermap.org/).
   - **GitHub Access Token**: Generate a Personal Access Token (PAT) under GitHub developer settings with `repo` or `notifications` read scope.
   - **Google OAuth Access Token**: Obtain a Google Access Token (for Gmail and Calendar scopes) via OAuth flow.

---

## 📄 License

This project is licensed under the Apache License 2.0. See the [LICENSE](LICENSE) file for details.
