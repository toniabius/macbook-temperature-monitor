import subprocess
import time

class MacBookStatusMonitor:
    def __init__(self):
        pass
        
    def get_temperature(self):
        """Get temperature readings from various sensors"""
        temps = {}
        
        # Method 1: Try istats first (most reliable)
        try:
            result = subprocess.run(['istats', 'cpu', 'temp'], capture_output=True, text=True)
            if result.returncode == 0:
                lines = result.stdout.split('\n')
                for line in lines:
                    if 'CPU temp:' in line and '°C' in line:
                        temp_str = line.split('°C')[0].split()[-1]
                        try:
                            temp_val = float(temp_str)
                            if temp_val > 0:  # Only use if we get a real reading
                                temps['CPU'] = temp_val
                        except ValueError:
                            pass
            
            # Also try to get battery temperature
            battery_result = subprocess.run(['istats', 'battery', 'temp'], capture_output=True, text=True)
            if battery_result.returncode == 0:
                lines = battery_result.stdout.split('\n')
                for line in lines:
                    if 'Battery temp:' in line and '°C' in line:
                        temp_str = line.split('°C')[0].split()[-1]
                        try:
                            temp_val = float(temp_str)
                            if temp_val > 0:  # Only use if we get a real reading
                                temps['Battery'] = temp_val
                        except ValueError:
                            pass
                            
        except FileNotFoundError:
            pass
        
        # Method 2: Try powermetrics with thermal data
        if not temps:
            try:
                result = subprocess.run(['sudo', 'powermetrics', '--samplers', 'cpu_power', '-n', '1'], 
                                      capture_output=True, text=True, timeout=10)
                if result.returncode == 0:
                    # Look for power consumption as a proxy for thermal activity
                    output_lines = result.stdout.split('\n')
                    for line in output_lines:
                        if 'CPU Power:' in line:
                            power_str = line.split('CPU Power:')[-1].strip().split()[0]
                            try:
                                power_mw = float(power_str)
                                # Rough estimation: higher power = higher temp
                                estimated_temp = 30 + (power_mw / 100)  # Very rough estimate
                                temps['CPU (estimated)'] = f"{estimated_temp:.1f}°C (from {power_mw}mW)"
                            except ValueError:
                                pass
            except (subprocess.TimeoutExpired, subprocess.CalledProcessError, FileNotFoundError):
                pass
        
        # Method 3: If still no data, provide helpful message
        if not temps:
            temps['Status'] = 'Temperature sensors not accessible'
            temps['Suggestion'] = 'Try: sudo istats enable all, or check sensor permissions'
                
        return temps
    
    def get_fan_speed(self):
        """Get fan speed information"""
        fan_info = {}
        try:
            # Try using istats for fan information
            result = subprocess.run(['istats', 'fan'], capture_output=True, text=True)
            if result.returncode == 0:
                lines = result.stdout.split('\n')
                for line in lines:
                    if 'Fan' in line and 'RPM' in line:
                        parts = line.split()
                        fan_num = parts[1]
                        rpm_idx = next(i for i, part in enumerate(parts) if 'RPM' in part)
                        rpm = parts[rpm_idx - 1]
                        try:
                            fan_info[f'Fan {fan_num}'] = int(rpm)
                        except ValueError:
                            pass
                            
        except FileNotFoundError:
            fan_info['Status'] = 'N/A (install istats: gem install iStats)'
                
        return fan_info
    
    def get_system_info(self):
        """Get additional system information"""
        info = {}
        try:
            # Get CPU usage
            result = subprocess.run(['top', '-l', '1', '-n', '0'], capture_output=True, text=True)
            if result.returncode == 0:
                lines = result.stdout.split('\n')
                for line in lines:
                    if 'CPU usage' in line:
                        info['CPU_Usage'] = line.split('CPU usage:')[-1].strip()
                        break
        except:
            pass
                    
        try:
            # Get memory usage
            result = subprocess.run(['vm_stat'], capture_output=True, text=True)
            if result.returncode == 0:
                lines = result.stdout.split('\n')
                page_size = 4096  # Default page size in bytes
                
                # Parse vm_stat output
                for line in lines:
                    if 'page size of' in line:
                        page_size = int(line.split()[-2])
                        break
                
                memory_info = {}
                for line in lines:
                    if 'Pages free:' in line:
                        free_pages = int(line.split()[-1].replace('.', ''))
                        memory_info['Free'] = f"{(free_pages * page_size) / (1024**3):.1f} GB"
                    elif 'Pages active:' in line:
                        active_pages = int(line.split()[-1].replace('.', ''))
                        memory_info['Active'] = f"{(active_pages * page_size) / (1024**3):.1f} GB"
                    elif 'Pages inactive:' in line:
                        inactive_pages = int(line.split()[-1].replace('.', ''))
                        memory_info['Inactive'] = f"{(inactive_pages * page_size) / (1024**3):.1f} GB"
                    elif 'Pages wired down:' in line:
                        wired_pages = int(line.split()[-1].replace('.', ''))
                        memory_info['Wired'] = f"{(wired_pages * page_size) / (1024**3):.1f} GB"
                
                if memory_info:
                    info['Memory'] = memory_info
        except:
            pass
            
        return info
    
    def monitor(self, interval=5, duration=None):
        """Monitor system status continuously"""
        start_time = time.time()
        
        print("MacBook Status Monitor")
        print("=" * 50)
        print("Press Ctrl+C to stop monitoring")
        print()
        
        try:
            while True:
                current_time = time.strftime("%Y-%m-%d %H:%M:%S")
                print(f"\n[{current_time}]")
                print("-" * 30)
                
                # Get temperature data
                temps = self.get_temperature()
                print("🌡️  TEMPERATURE:")
                if temps:
                    for sensor, temp in temps.items():
                        if isinstance(temp, (int, float)):
                            print(f"   {sensor}: {temp:.1f}°C")
                        else:
                            print(f"   {sensor}: {temp}")
                else:
                    print("   No temperature data available")
                
                # Get fan data
                fans = self.get_fan_speed()
                print("\n🌀 FAN SPEED:")
                if fans:
                    for fan, speed in fans.items():
                        if isinstance(speed, int):
                            print(f"   {fan}: {speed} RPM")
                        else:
                            print(f"   {fan}: {speed}")
                else:
                    print("   No fan data available")
                
                # Get system info
                sys_info = self.get_system_info()
                if sys_info:
                    print("\n💻 SYSTEM INFO:")
                    for key, value in sys_info.items():
                        if key == 'Memory' and isinstance(value, dict):
                            print(f"   {key}:")
                            for mem_type, mem_value in value.items():
                                print(f"     {mem_type}: {mem_value}")
                        else:
                            print(f"   {key}: {value}")
                
                # Check if duration limit reached
                if duration and (time.time() - start_time) >= duration:
                    break
                
                # Wait for next update
                time.sleep(interval)
                
        except KeyboardInterrupt:
            print("\n\nMonitoring stopped by user.")
        except Exception as e:
            print(f"\nError during monitoring: {e}")

# Usage example
if __name__ == "__main__":
    monitor = MacBookStatusMonitor()
    
    print("MacBook Status Monitor")
    print("1. Start monitoring")
    print("2. Single reading")
    
    choice = input("Enter choice (1-2): ").strip()
    
    if choice == '1':
        # Run continuous monitoring (update every 5 seconds)
        monitor.monitor(interval=5)
    elif choice == '2':
        # Single reading
        current_time = time.strftime("%Y-%m-%d %H:%M:%S")
        print(f"\n[{current_time}]")
        print("-" * 30)
        
        # Get temperature data
        temps = monitor.get_temperature()
        print("🌡️  TEMPERATURE:")
        if temps:
            for sensor, temp in temps.items():
                if isinstance(temp, (int, float)):
                    print(f"   {sensor}: {temp:.1f}°C")
                else:
                    print(f"   {sensor}: {temp}")
        else:
            print("   No temperature data available")
        
        # Get fan data
        fans = monitor.get_fan_speed()
        print("\n🌀 FAN SPEED:")
        if fans:
            for fan, speed in fans.items():
                if isinstance(speed, int):
                    print(f"   {fan}: {speed} RPM")
                else:
                    print(f"   {fan}: {speed}")
        else:
            print("   No fan data available")
        
        # Get system info
        sys_info = monitor.get_system_info()
        if sys_info:
            print("\n💻 SYSTEM INFO:")
            for key, value in sys_info.items():
                if key == 'Memory' and isinstance(value, dict):
                    print(f"   {key}:")
                    for mem_type, mem_value in value.items():
                        print(f"     {mem_type}: {mem_value}")
                else:
                    print(f"   {key}: {value}")
    else:
        print("Invalid choice")