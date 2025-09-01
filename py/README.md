# MacBook Status Monitor (Python)

A Python-based system monitoring tool for MacBook that provides real-time temperature readings and fan speed monitoring.

## Features

- 🌡️ **Temperature Monitoring**: CPU and battery temperature readings
- 🌀 **Fan Speed Monitoring**: Fan RPM readings (see limitations below)
- 📊 **System Info**: CPU usage and memory statistics
- 🔄 **Continuous Monitoring**: Real-time updates with customizable intervals
- 📱 **Simple Interface**: Clean, easy-to-read output

## Prerequisites

### Required Tools

#### 1. iStats
```bash
# Install using system Ruby
sudo gem install iStats
```

#### 2. Xcode Command Line Tools (if not already installed)
```bash
# Provides basic system commands (top, vm_stat)
xcode-select --install
```

### System Requirements

- macOS (tested on macOS 10.14+)
- Python 3.6+

## Quick Start

```bash
sudo gem install iStats
python3 main.py
```

## Usage

### Basic Usage

```bash
python3 main.py
```

### Menu Options

When you run the script, you'll see two main options:

#### 1. Start Monitoring (Option 1)
- Continuous real-time monitoring
- Updates every 5 seconds by default
- Press `Ctrl+C` to stop

#### 2. Single Reading (Option 2)
- Get one-time snapshot of system status
- Useful for quick checks or scripting

### Advanced Usage

#### Custom Monitoring Interval
Modify the monitoring interval in the script:
```python
monitor.monitor(interval=10)  # Update every 10 seconds
```

#### Duration-Limited Monitoring
```python
monitor.monitor(interval=5, duration=300)  # Monitor for 5 minutes
```

## Permissions

### Sudo Access (For Accurate Temperature)

The script uses `sudo powermetrics` for the most accurate temperature readings based on actual CPU power consumption.

#### Option 1: Enter Password When Prompted (Default)
- You'll be asked for your password when the script runs
- Most secure option

#### Option 2: Configure Passwordless Sudo (Recommended)
To avoid password prompts, configure sudo to allow powermetrics without a password:

```bash
# Edit sudoers file safely
sudo visudo

# Add this line (replace 'yourusername' with your actual username):
yourusername ALL=(ALL) NOPASSWD: /usr/bin/powermetrics
```

After this setup, the script will run without password prompts while maintaining security.

### Security Note

The script uses `sudo` only for reading CPU power metrics. The sudoers configuration above only allows passwordless access to the powermetrics command, keeping your system secure.

## Troubleshooting

### Common Issues

#### "No temperature data available"
- Install iStats: `sudo gem install iStats` (or use Homebrew Ruby)
- Ensure Xcode Command Line Tools are installed: `xcode-select --install`
- The script will estimate temperature from CPU usage if direct sensors aren't available
- This is normal behavior and provides useful thermal activity indication

#### "No fan data available"
- Install iStats: `sudo gem install iStats` (or use Homebrew Ruby)
- Verify you're running on a supported MacBook model

#### Permission Denied Errors
- Run specific fan control commands with `sudo`
- Ensure your user account has administrator privileges

#### Ruby/Gem Permission Issues
```bash
# Problem: "You don't have write permissions for the /Library/Ruby/Gems/2.6.0 directory"
# Solution: Use sudo
sudo gem install iStats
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

## Important Notes

ℹ️ **Information**

- **Read-Only Monitoring**: This tool only reads system information and does not modify any hardware settings
- **Safe Operation**: No risk to your system as the script only monitors temperatures and fan speeds
- **System Integrity**: Your MacBook's automatic thermal management remains fully in control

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

[2025-08-17 16:35:32]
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

## Contributing

Feel free to submit issues, feature requests, or pull requests to improve the tool.

## License

This project is open source. Use at your own risk and ensure you understand the implications of hardware control.

---

**Disclaimer**: This tool is read-only and only monitors system information. It does not modify any hardware settings or interfere with your MacBook's operation.