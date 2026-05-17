# Foresty

Foresty is an engaging, mission-driven mobile app that turns gameplay into real-world environmental action. With a focus on reforestation, Foresty empowers users to combat climate change simply by playing games — earning points that translate into real trees planted globally. It’s an innovative fusion of fun, education, and impact, designed for a generation that wants their digital time to mean something.


## Getting Started

### Install Dependencies
```bash
bun install
```

### Development
```bash
bun run dev
```

### Build
```bash
bun run build
```

### Preview
```bash
bun run preview
```

### Tauri Commands
```bash
# Start Tauri in development mode (Desktop)
bun tauri dev

# Build Tauri application
bun tauri build

# Android Development (with Android Studio)
bun tauri android dev

# Android Development (wireless - see setup below)
$env:TAURI_DEV_HOST="<your-ip>"; bun tauri android dev
```

## Android USB Development Setup

### USB Debugging (Traditional Method)
```bash
# Connect device via USB and enable USB debugging
bun tauri android dev
```

**Pros:**
- Simple setup, just plug and play
- Stable connection
- No network configuration needed

**Cons:**
- Requires USB cable always connected
- Android Studio opens automatically (heavy)
- Limited mobility during development

### Hot Reload Information

**Yes, wireless debugging supports hot reload!** Here's how it works:

#### How Hot Reload Works with Wireless ADB
1. **Development Server**: Your Vite dev server runs on your computer at `http://localhost:1420`
2. **Network Access**: When you set `TAURI_DEV_HOST`, the server becomes accessible from your device over WiFi
3. **Live Updates**: Changes to your SvelteKit frontend are automatically detected and pushed to the device
4. **WebView Refresh**: The Tauri webview on your device automatically reloads when files change

#### Hot Reload Features Available
- ✅ **Svelte component changes** - Instant UI updates
- ✅ **CSS changes** - Style updates without full rebuild
- ✅ **JavaScript/TypeScript changes** - Logic updates
- ⚠️ **Rust backend changes** - Requires full app rebuild (slower)

#### Optimizing Hot Reload Performance
```bash
# For frontend-only changes (fastest)
# Edit .svelte, .css, .js, .ts files

# For Rust backend changes (slower)
# Edit files in src-tauri/ directory
# This triggers a full Rust compilation
```

## Android Wireless Development Setup

### Prerequisites
- Android device with Developer Options enabled
- USB cable (for initial setup only)
- Same WiFi network for both computer and device

### Step 1: Install ADB (if not already installed)
```bash
# Download and extract Android Platform Tools
curl -o platform-tools.zip https://dl.google.com/android/repository/platform-tools-latest-windows.zip
Expand-Archive -Path platform-tools.zip -DestinationPath .

# Test installation
.\platform-tools\adb.exe devices
```

### Step 2: Initial USB Setup (one-time only)
1. Connect Android device to computer via USB
2. Enable USB debugging on device (Settings > Developer Options > USB Debugging)
3. Verify device connection:
```bash
.\platform-tools\adb.exe devices
```

### Step 3: Enable Wireless ADB
```bash
# Enable TCP mode on device
.\platform-tools\adb.exe tcpip 5555

# Get device IP address (or check in device Settings > About > Status)
.\platform-tools\adb.exe shell ip route get 8.8.8.8

# Connect wirelessly (replace with your device IP)
.\platform-tools\adb.exe connect 192.168.1.11:5555

# Verify wireless connection
.\platform-tools\adb.exe devices
```

### Step 4: Run Tauri App Wirelessly
1. Unplug USB cable (device should stay connected via WiFi)
2. Set environment variable with your computer's IP:
```powershell
$env:TAURI_DEV_HOST="<your-computer-ip>"
```
3. Run the development server:
```bash
bun tauri android dev
```

### Common ADB Commands
```bash
# List connected devices
.\platform-tools\adb.exe devices

# Disconnect wireless device
.\platform-tools\adb.exe disconnect <device-ip>:5555

# Restart ADB server
.\platform-tools\adb.exe kill-server
.\platform-tools\adb.exe start-server

# Install APK manually
.\platform-tools\adb.exe install app-debug.apk

# View device logs
.\platform-tools\adb.exe logcat
```

### Debugging Tips
- Use Chrome DevTools: Navigate to `chrome://inspect` for webview debugging
- Ensure both devices are on same WiFi network
- If connection fails, restart ADB server with `adb kill-server`
- For persistent setup, add platform-tools to system PATH

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Svelte](https://marketplace.visualstudio.com/items?itemName=svelte.svelte-vscode) + [Tauri](https://marketplace.visualstudio.com/items?itemName=tauri-apps.tauri-vscode) + [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer).
