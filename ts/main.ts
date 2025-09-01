import { exec } from 'child_process';
import { promisify } from 'util';
import * as readline from 'readline';

const execAsync = promisify(exec);

interface TemperatureData {
  [key: string]: number | string;
}

interface FanData {
  [key: string]: number | string;
}

interface MemoryInfo {
  [key: string]: string;
}

interface SystemInfo {
  CPU_Usage?: string;
  Memory?: MemoryInfo;
}

class MacBookStatusMonitor {
  constructor() {}

  async getTemperature(): Promise<TemperatureData> {
    const temps: TemperatureData = {};

    try {
      // Method 1: Try istats first
      const { stdout: cpuResult } = await execAsync('istats cpu temp');
      const cpuLines = cpuResult.split('\n');
      
      for (const line of cpuLines) {
        if (line.includes('CPU temp:') && line.includes('°C')) {
          const tempStr = line.split('°C')[0].split(' ').pop();
          if (tempStr) {
            const tempVal = parseFloat(tempStr);
            if (tempVal > 0) {
              temps['CPU'] = tempVal;
            }
          }
        }
      }

      // Try battery temperature
      try {
        const { stdout: batteryResult } = await execAsync('istats battery temp');
        const batteryLines = batteryResult.split('\n');
        
        for (const line of batteryLines) {
          if (line.includes('Battery temp:') && line.includes('°C')) {
            const tempStr = line.split('°C')[0].split(' ').pop();
            if (tempStr) {
              const tempVal = parseFloat(tempStr);
              if (tempVal > 0) {
                temps['Battery'] = tempVal;
              }
            }
          }
        }
      } catch (error) {
        // Battery temp not available, continue
      }
    } catch (error) {
      // istats not available, try powermetrics
    }

    // Method 2: Try powermetrics if no temperature data
    if (Object.keys(temps).length === 0) {
      try {
        const { stdout } = await execAsync('sudo powermetrics --samplers cpu_power -n 1', { timeout: 10000 });
        const lines = stdout.split('\n');
        
        for (const line of lines) {
          if (line.includes('CPU Power:')) {
            const powerStr = line.split('CPU Power:')[1].trim().split(' ')[0];
            const powerMw = parseFloat(powerStr);
            if (!isNaN(powerMw)) {
              const estimatedTemp = 30 + (powerMw / 100);
              temps['CPU (estimated)'] = `${estimatedTemp.toFixed(1)}°C (from ${powerMw}mW)`;
            }
          }
        }
      } catch (error) {
        // powermetrics failed
      }
    }

    // Method 3: If still no data
    if (Object.keys(temps).length === 0) {
      temps['Status'] = 'Temperature sensors not accessible';
      temps['Suggestion'] = 'Try: sudo istats enable all, or check sensor permissions';
    }

    return temps;
  }

  async getFanSpeed(): Promise<FanData> {
    const fanInfo: FanData = {};

    try {
      const { stdout } = await execAsync('istats fan');
      const lines = stdout.split('\n');
      
      for (const line of lines) {
        if (line.includes('Fan') && line.includes('RPM')) {
          const parts = line.split(' ').filter(part => part.length > 0);
          const fanNumIndex = parts.findIndex(part => part === 'Fan') + 1;
          const rpmIndex = parts.findIndex(part => part === 'RPM') - 1;
          
          if (fanNumIndex > 0 && rpmIndex >= 0) {
            const fanNum = parts[fanNumIndex];
            const rpm = parseInt(parts[rpmIndex]);
            if (!isNaN(rpm)) {
              fanInfo[`Fan ${fanNum}`] = rpm;
            }
          }
        }
      }
    } catch (error) {
      fanInfo['Status'] = 'N/A (install istats: gem install iStats)';
    }

    return fanInfo;
  }

  async getSystemInfo(): Promise<SystemInfo> {
    const info: SystemInfo = {};

    try {
      // Get CPU usage
      const { stdout: topResult } = await execAsync('top -l 1 -n 0');
      const topLines = topResult.split('\n');
      
      for (const line of topLines) {
        if (line.includes('CPU usage')) {
          info.CPU_Usage = line.split('CPU usage:')[1].trim();
          break;
        }
      }
    } catch (error) {
      // CPU usage not available
    }

    try {
      // Get memory usage
      const { stdout: vmResult } = await execAsync('vm_stat');
      const lines = vmResult.split('\n');
      let pageSize = 4096; // Default page size

      // Find page size
      for (const line of lines) {
        if (line.includes('page size of')) {
          const match = line.match(/page size of (\d+) bytes/);
          if (match) {
            pageSize = parseInt(match[1]);
          }
          break;
        }
      }

      const memoryInfo: MemoryInfo = {};
      
      for (const line of lines) {
        const cleanLine = line.replace(/\./g, '');
        
        if (line.includes('Pages free:')) {
          const freePages = parseInt(cleanLine.split(' ').pop() || '0');
          memoryInfo.Free = `${((freePages * pageSize) / (1024 ** 3)).toFixed(1)} GB`;
        } else if (line.includes('Pages active:')) {
          const activePages = parseInt(cleanLine.split(' ').pop() || '0');
          memoryInfo.Active = `${((activePages * pageSize) / (1024 ** 3)).toFixed(1)} GB`;
        } else if (line.includes('Pages inactive:')) {
          const inactivePages = parseInt(cleanLine.split(' ').pop() || '0');
          memoryInfo.Inactive = `${((inactivePages * pageSize) / (1024 ** 3)).toFixed(1)} GB`;
        } else if (line.includes('Pages wired down:')) {
          const wiredPages = parseInt(cleanLine.split(' ').pop() || '0');
          memoryInfo.Wired = `${((wiredPages * pageSize) / (1024 ** 3)).toFixed(1)} GB`;
        }
      }

      if (Object.keys(memoryInfo).length > 0) {
        info.Memory = memoryInfo;
      }
    } catch (error) {
      // Memory info not available
    }

    return info;
  }

  private displayStatus(temps: TemperatureData, fans: FanData, sysInfo: SystemInfo): void {
    const currentTime = new Date().toLocaleString();
    console.log(`\n[${currentTime}]`);
    console.log('-'.repeat(30));

    // Temperature
    console.log('🌡️  TEMPERATURE:');
    if (Object.keys(temps).length > 0) {
      for (const [sensor, temp] of Object.entries(temps)) {
        if (typeof temp === 'number') {
          console.log(`   ${sensor}: ${temp.toFixed(1)}°C`);
        } else {
          console.log(`   ${sensor}: ${temp}`);
        }
      }
    } else {
      console.log('   No temperature data available');
    }

    // Fan speed
    console.log('\n🌀 FAN SPEED:');
    if (Object.keys(fans).length > 0) {
      for (const [fan, speed] of Object.entries(fans)) {
        if (typeof speed === 'number') {
          console.log(`   ${fan}: ${speed} RPM`);
        } else {
          console.log(`   ${fan}: ${speed}`);
        }
      }
    } else {
      console.log('   No fan data available');
    }

    // System info
    if (Object.keys(sysInfo).length > 0) {
      console.log('\n💻 SYSTEM INFO:');
      for (const [key, value] of Object.entries(sysInfo)) {
        if (key === 'Memory' && typeof value === 'object') {
          console.log(`   ${key}:`);
          for (const [memType, memValue] of Object.entries(value)) {
            console.log(`     ${memType}: ${memValue}`);
          }
        } else {
          console.log(`   ${key}: ${value}`);
        }
      }
    }
  }

  async monitor(interval: number = 5, duration?: number): Promise<void> {
    const startTime = Date.now();
    
    console.log('MacBook Status Monitor');
    console.log('='.repeat(50));
    console.log('Press Ctrl+C to stop monitoring');
    console.log();

    const monitorLoop = async (): Promise<void> => {
      try {
        const [temps, fans, sysInfo] = await Promise.all([
          this.getTemperature(),
          this.getFanSpeed(),
          this.getSystemInfo()
        ]);

        this.displayStatus(temps, fans, sysInfo);

        // Check duration limit
        if (duration && (Date.now() - startTime) >= duration * 1000) {
          return;
        }

        // Schedule next update
        setTimeout(monitorLoop, interval * 1000);
      } catch (error) {
        console.error(`\nError during monitoring: ${error}`);
      }
    };

    // Handle Ctrl+C
    process.on('SIGINT', () => {
      console.log('\n\nMonitoring stopped by user.');
      process.exit(0);
    });

    await monitorLoop();
  }

  async singleReading(): Promise<void> {
    try {
      const [temps, fans, sysInfo] = await Promise.all([
        this.getTemperature(),
        this.getFanSpeed(),
        this.getSystemInfo()
      ]);

      this.displayStatus(temps, fans, sysInfo);
    } catch (error) {
      console.error(`Error getting system status: ${error}`);
    }
  }
}

// Main execution
async function main(): Promise<void> {
  const monitor = new MacBookStatusMonitor();
  
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  console.log('MacBook Status Monitor');
  console.log('1. Start monitoring');
  console.log('2. Single reading');

  rl.question('Enter choice (1-2): ', async (choice) => {
    rl.close();
    
    switch (choice.trim()) {
      case '1':
        await monitor.monitor(5);
        break;
      case '2':
        await monitor.singleReading();
        break;
      default:
        console.log('Invalid choice');
    }
  });
}

// Run if this file is executed directly
if (require.main === module) {
  main().catch(console.error);
}

export { MacBookStatusMonitor };