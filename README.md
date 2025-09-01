# MacBook Status Monitor

A system monitoring tool for MacBook that provides real-time temperature readings, fan speed monitoring, and system information. Available in both Python and TypeScript versions.

## 🚀 Quick Start

Choose your preferred version:

### 🐍 Python Version (Simple & Fast)
```bash
cd macbook-temperature-monitor-py
sudo gem install iStats
python3 main.py
```

### 📘 TypeScript Version (Modern & Type-Safe)
```bash
cd macbook-temperature-monitor-ts
npm install
sudo gem install iStats
npm run dev
```

## 📁 Project Structure

```
├── macbook-temperature-monitor-py/    # Python implementation
│   ├── main.py                        # Python script
│   └── README.md                      # Python-specific docs
├── macbook-temperature-monitor-ts/    # TypeScript implementation
│   ├── main.ts                        # TypeScript source
│   ├── package.json                   # Node.js dependencies
│   ├── tsconfig.json                  # TypeScript config
│   └── README.md                      # TypeScript-specific docs
└── README.md                          # This file
```

## ✨ Features

- 🌡️ **Temperature Monitoring**: CPU and battery temperature readings
- 🌀 **Fan Speed Monitoring**: Fan RPM readings
- 📊 **System Info**: CPU usage and detailed memory statistics
- 🔄 **Continuous Monitoring**: Real-time updates
- 📱 **Clean Interface**: Easy-to-read output with emojis

## 🔄 Version Comparison

| Feature | Python | TypeScript |
|---------|--------|------------|
| **Setup Complexity** | ⭐ Simple | ⭐⭐ Moderate |
| **Dependencies** | Python 3 + iStats | Node.js + npm + iStats |
| **Type Safety** | ❌ | ✅ Full TypeScript |
| **Performance** | ⭐⭐ Good | ⭐⭐⭐ Better (async) |
| **Error Handling** | ⭐⭐ Basic | ⭐⭐⭐ Advanced |
| **IDE Support** | ⭐⭐ Good | ⭐⭐⭐ Excellent |
| **Maintenance** | ⭐⭐⭐ Easy | ⭐⭐ Moderate |

## 🎯 Which Version to Choose?

### Choose Python if:
- ✅ You want the simplest setup
- ✅ You prefer Python syntax
- ✅ You don't need type safety
- ✅ You want minimal dependencies

### Choose TypeScript if:
- ✅ You want modern async/await patterns
- ✅ You prefer type safety and IDE support
- ✅ You're building on this for larger projects
- ✅ You want better error handling

## 📋 Prerequisites

Both versions require:
- **macOS** (10.14+)
- **iStats**: `sudo gem install iStats`

Additional for TypeScript:
- **Node.js** (16.0+): `brew install node`

## 🔧 Installation & Usage

### Python Version
```bash
cd macbook-temperature-monitor-py
sudo gem install iStats
python3 main.py
```

### TypeScript Version
```bash
cd macbook-temperature-monitor-ts
npm install
sudo gem install iStats
npm run dev
```

## 📊 Sample Output

Both versions produce identical output:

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

## ⚠️ Important Notes

### Fan Speed Limitations
- **Modern MacBooks** (especially M-series) may not expose real-time fan speeds
- **Displayed RPM** may be cached data, not current speed
- **Silent operation** is normal - your fan may actually be OFF even if showing RPM
- **Temperature readings** are more reliable indicators

### Safety
- **Read-only monitoring** - no hardware modifications
- **Safe operation** - no risk to your system
- **Automatic thermal management** remains in full control

## 🤝 Contributing

Feel free to submit issues, feature requests, or pull requests for either version.

## 📄 License

Open source - use at your own risk.

---

**Choose the version that best fits your needs and enjoy monitoring your MacBook! 🚀**