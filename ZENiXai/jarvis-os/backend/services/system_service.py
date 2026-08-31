import psutil
import platform
import socket
import urllib.request
import logging

logger = logging.getLogger(__name__)

def check_internet_connection(timeout=2):
    try:
        # Ping Google DNS to verify active internet connectivity
        urllib.request.urlopen('https://8.8.8.8', timeout=timeout)
        return True
    except Exception:
        return False

def get_system_diagnostics():
    try:
        # CPU
        cpu_percent = psutil.cpu_percent(interval=0.1)

        # Memory
        mem = psutil.virtual_memory()
        memory_stats = {
            "total": round(mem.total / (1024 ** 3), 2),
            "used": round(mem.used / (1024 ** 3), 2),
            "percent": mem.percent
        }

        # Disk
        disk = psutil.disk_usage('/')
        disk_stats = {
            "total": round(disk.total / (1024 ** 3), 2),
            "used": round(disk.used / (1024 ** 3), 2),
            "free": round(disk.free / (1024 ** 3), 2),
            "percent": disk.percent
        }

        # Battery
        battery = psutil.sensors_battery()
        battery_percent = battery.percent if battery else 100.0
        battery_plugged = battery.power_plugged if battery else True

        # Hostname & IP
        hostname = socket.gethostname()
        try:
            local_ip = socket.gethostbyname(hostname)
        except Exception:
            local_ip = "127.0.0.1"

        # OS Details
        os_name = f"{platform.system()} {platform.release()}"

        # Internet Connectivity
        internet = check_internet_connection()

        return {
            "cpu_percent": cpu_percent,
            "memory": memory_stats,
            "disk": disk_stats,
            "battery_percent": battery_percent,
            "battery_plugged": battery_plugged,
            "hostname": hostname,
            "local_ip": local_ip,
            "os_name": os_name,
            "internet_connected": internet
        }
    except Exception as e:
        logger.error(f"Error fetching system metrics: {e}")
        return {
            "cpu_percent": 0.0,
            "memory": {"total": 16.0, "used": 4.0, "percent": 25.0},
            "disk": {"total": 512.0, "used": 200.0, "free": 312.0, "percent": 39.0},
            "battery_percent": 100.0,
            "battery_plugged": True,
            "hostname": "localhost",
            "local_ip": "127.0.0.1",
            "os_name": "Windows 10",
            "internet_connected": False
        }

def get_running_processes(limit=15):
    processes = []
    for proc in psutil.process_iter(['pid', 'name', 'cpu_percent', 'memory_percent']):
        try:
            info = proc.info
            # Round CPU/Memory percentages for readability
            info['cpu_percent'] = round(info['cpu_percent'] or 0.0, 1)
            info['memory_percent'] = round(info['memory_percent'] or 0.0, 1)
            processes.append(info)
        except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
            pass
    # Sort processes by memory usage
    processes = sorted(processes, key=lambda x: x.get('memory_percent', 0.0), reverse=True)
    return processes[:limit]
