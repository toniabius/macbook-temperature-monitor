# MacBook Status Monitor (TypeScript)

A TypeScript-based system monitoring tool for MacBook that provides real-time temperature readings and fan speed monitoring with modern async/await patterns and type safety.

## Features

- 🌡️ **Temperature Monitoring**: CPU and battery temperature readings
- 🌀 **Fan Speed Monitoring**: Fan RPM readings (see limitations below)
- 📊 **System Info**: CPU usage and memory statistics
- 🔄 **Continuous Monitoring**: Real-time updates with customizable intervals
- 📱 **Modern Interface**: Clean, easy-to-read output with TypeScript type safety
- ⚡ **Async/Await**: Modern JavaScript patterns for better performance
- 🔒 **Type Safety**: Full TypeScript interfaces and error checking

## Prerequisites

### Required Tools

#### 1. Node.js
```bash
# Using Homebrew (recommended)
brew install node

# Or download from https://nodejs.org
```

#### 2. iStats
```bash
sudo gem install iStats
```

#### 3. Xcode Command Line Tools (if not already installed)
```bash
xcode-select --install
```

### System Requirements

- macOS (tested on macOS 10.14+)
- Node.js 16.0.0 or higher
- TypeScript (installed via npm)

## Installation

1. Install Node.js (if not already installed):
```bash
# Using Homebrew
brew install node

# Or download from https://nodejs.org
```

2. Install project dependencies:
```bash
npm install
```

3. Install iStats:
```bash
sudo gem install iStats
```

## Usage

### Development Mode (Recommended)

Run directly with ts-node:
```bash
npm run dev
```

### Production Mode

Build and run the compiled JavaScript:
```bash
npm run build
npm start
```

### Watch Mode

Automatically recompile on file changes:
```bash
npm run watch
```

### Menu Options

When you run the application, you'll see two main options:

#### 1. Start Monitoring (Option 1)
- Continuous real-time monitoring
- Updates every 5 seconds by default
- Press `Ctrl+C` to stop
- Concurrent data fetching for better performance

#### 2. Single Reading (Option 2)
- Get one-time snapshot of system status
- Useful for quick checks or scripting
- All data fetched concurrently

## TypeScript Benefits

### Type Safety
- **Interfaces**: `TemperatureData`, `FanData`, `SystemInfo`, `MemoryInfo`
- **Compile-time checking**: Catch errors before runtime
- **IDE support**: Full autocomplete and IntelliSense

### Modern JavaScript
- **Async/await**: Clean asynchronous code
- **Promise.all()**: Concurrent data fetching
- **ES2020 features**: Modern syntax and features

### Better Error Handling
- **Typed errors**: Know what can go wrong
- **Graceful degradation**: Continues working even if some sensors fail
- **Timeout handling**: Prevents hanging on system calls

## Project Structure

```
macbook-temperature-monitor-ts/
├── main.ts           # Main TypeScript source
├── package.json      # Node.js dependencies and scripts
├── tsconfig.json     # TypeScript configuration
├── dist/            # Compiled JavaScript (after build)
└── README.md        # This file
```

## Scripts

- `npm run dev` - Run in development mode with ts-node
- `npm run build` - Compile TypeScript to JavaScript
- `npm start` - Run compiled JavaScript
- `npm run watch` - Watch for changes and recompile

## Permissions

### Sudo Access (For Accurate Temperature)

The application uses `sudo powermetrics` for the most accurate temperature readings based on actual CPU power consumption.

#### Option 1: Enter Password When Prompted (Default)
- You'll be asked for your password when the application runs
- Most secure option

#### Option 2: Configure Passwordless Sudo (Recommended)
To avoid password prompts, configure sudo to allow powermetrics without a password:

```bash
# Edit sudoers file safely
sudo visudo

# Add this line (replace 'yourusername' with your actual username):
yourusername ALL=(ALL) NOPASSWD: /usr/bin/powermetrics
```

After this setup, the application will run without password prompts while maintaining security.

### Security Note

The application uses `sudo` only for reading CPU power metrics. The sudoers configuration above only allows passwordless access to the powermetrics command, keeping your system secure.

## Troubleshooting

### Common Issues

#### "No temperature data available"
- Install iStats: `sudo gem install iStats`
- Ensure Xcode Command Line Tools are installed: `xcode-select --install`
- The application will estimate temperature from CPU usage if direct sensors aren't available

#### "No fan data available"
- Install iStats: `sudo gem install iStats`
- Verify you're running on a supported MacBook model

#### Node.js/npm Issues
```bash
# Update Node.js
brew upgrade node

# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

#### TypeScript Compilation Errors
```bash
# Check TypeScript version
npx tsc --version

# Clean build
rm -rf dist
npm run build
```

### Compatibility

#### Supported Models
- MacBook Pro (2012+)
- MacBook Air (2013+)
- iMac (with temperature sensors)

#### Tested macOS Versions
- macOS Mojave (10.14)
- macOS Catalina (10.15)
- macOS Big Sur (11.0)
- macOS Monterey (12.0+)

#### Node.js Versions
- Node.js 16.x (LTS)
- Node.js 18.x (LTS)
- Node.js 20.x (Current)

## Important Notes

ℹ️ **Information**

- **Read-Only Monitoring**: This tool only reads system information and does not modify any hardware settings
- **Safe Operation**: No risk to your system as the application only monitors temperatures and fan speeds
- **System Integrity**: Your MacBook's automatic thermal management remains fully in control
- **Type Safety**: TypeScript ensures data integrity and catches errors at compile time

⚠️ **Fan Speed Limitations**

- **Fan readings may not be real-time**: Modern MacBooks (especially M-series) often don't expose accurate real-time fan speeds
- **Cached values**: The displayed RPM may be cached data from when the fan was last active, not current speed
- **Silent operation**: Your fan may actually be OFF (0 RPM) even if the tool shows a speed reading
- **Temperature is more reliable**: Use CPU temperature and power consumption as better indicators of thermal activity

## Sample Output

```
MacBook Status Monitor
==================================================
Press Ctrl+C to stop monitoring

[8/17/2025, 4:35:32 PM]
------------------------------
🌡️  TEMPERATURE:
   CPU (estimated): 42.1°C (from 1211.0mW)

🌀 FAN SPEED:
   Fan 0: 2504 RPM

💻 SYSTEM INFO:
   CPU_Usage: 12.5% user, 5.2% sys, 82.3% idle
   Memory:
     Free: 2.1 GB
     Active: 4.3 GB
     Inactive: 1.8 GB
     Wired: 3.2 GB
```

## Development

### Adding New Features

1. **Define interfaces** for new data types
2. **Add async methods** to the `MacBookStatusMonitor` class
3. **Update display logic** in `displayStatus()`
4. **Add error handling** with proper TypeScript types

### Example: Adding GPU Temperature

```typescript
interface TemperatureData {
  [key: string]: number | string;
  GPU?: number; // Add GPU temperature
}

async getGPUTemperature(): Promise<number | null> {
  try {
    const { stdout } = await execAsync('istats gpu temp');
    // Parse GPU temperature...
    return temperature;
  } catch (error) {
    return null;
  }
}
```

## Contributing

Feel free to submit issues, feature requests, or pull requests to improve the tool.

## License

This project is open source. Use at your own risk and ensure you understand the implications of hardware monitoring.

---

**Disclaimer**: This tool is read-only and only monitors system information. It does not modify any hardware settings or interfere with your MacBook's operation.