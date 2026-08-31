import os
import subprocess
import webbrowser
import pyautogui
import ctypes
import logging
import threading
import time
from typing import List, Dict, Any

logger = logging.getLogger(__name__)

# Basic safety configurations
pyautogui.FAILSAFE = False

def get_screen_resolution() -> Dict[str, int]:
    w, h = pyautogui.size()
    return {"width": w, "height": h}

def launch_application(app_name: str) -> str:
    app_name = app_name.lower().strip()
    
    app_shortcuts = {
        "chrome": "chrome.exe",
        "edge": "msedge.exe",
        "notepad": "notepad.exe",
        "calculator": "calc.exe",
        "paint": "mspaint.exe",
        "cmd": "cmd.exe",
        "powershell": "powershell.exe",
        "task_manager": "taskmgr.exe",
        "control_panel": "control.exe",
        "settings": "start ms-settings:",
        "file_explorer": "explorer.exe",
        "camera": "start microsoft.windows.camera:",
    }
    
    if app_name in app_shortcuts:
        exec_cmd = app_shortcuts[app_name]
        try:
            if exec_cmd.startswith("start "):
                subprocess.Popen(exec_cmd, shell=True)
            else:
                subprocess.Popen(exec_cmd)
            return f"Successfully launched {app_name.upper()}"
        except Exception as e:
            # Fallback to shell execution
            subprocess.Popen(exec_cmd, shell=True)
            return f"Launched {app_name.upper()} (Shell fallback)"
    elif app_name == "vs_code" or app_name == "code":
        try:
            subprocess.Popen("code", shell=True)
            return "Successfully launched VS Code"
        except Exception as e:
            raise ValueError(f"Failed to launch VS Code: {e}")
    else:
        # Generic run payload
        try:
            subprocess.Popen(app_name, shell=True)
            return f"Executed raw process: {app_name}"
        except Exception as e:
            raise ValueError(f"Application launch failed: {e}")

def modify_brightness(level: int) -> str:
    """Adjusts display brightness on Windows using WMI (WbemScripting)."""
    try:
        import wmi
        c = wmi.WMI(namespace="wmi")
        methods = c.WmiMonitorBrightnessMethods()[0]
        methods.WmiSetBrightness(level, 0)
        return f"Adjusted brightness level to {level}%"
    except Exception as e:
        # Fallback using PowerShell WmiMonitorBrightnessMethods
        ps_command = f"(Get-WmiObject -Namespace root/WMI -Class WmiMonitorBrightnessMethods).WmiSetBrightness(0, {level})"
        try:
            subprocess.Popen(["powershell", "-Command", ps_command])
            return f"Adjusted screen brightness level to {level}%"
        except Exception as ex:
            raise RuntimeError(f"Failed to adjust screen brightness: {ex}")

def control_media(action: str) -> str:
    action = action.lower().strip()
    
    media_keys_map = {
        "volume_up": "volumeup",
        "volume_down": "volumedown",
        "mute": "volumemute",
        "play_pause": "playpause",
        "next": "nexttrack",
        "prev": "prevtrack"
    }
    
    if action in media_keys_map:
        pyautogui.press(media_keys_map[action])
        return f"Executed system media shortcut: {action.upper()}"
    else:
        raise ValueError(f"Unsupported media control action: {action}")

def control_power_state(action: str) -> str:
    action = action.lower().strip()
    
    if action == "lock":
        ctypes.windll.user32.LockWorkStation()
        return "Workstation locked."
    elif action == "sleep":
        subprocess.Popen(["rundll32.exe", "powrprof.dll,SetSuspendState", "0,1,0"])
        return "Entering System Sleep State"
    elif action == "hibernate":
        subprocess.Popen(["rundll32.exe", "powrprof.dll,SetSuspendState", "1,1,0"])
        return "Entering System Hibernate State"
    elif action == "shutdown":
        os.system("shutdown /s /t 10")
        return "Initiating PC shutdown in 10 seconds."
    elif action == "restart":
        os.system("shutdown /r /t 10")
        return "Initiating PC restart in 10 seconds."
    elif action == "empty_recycle_bin":
        flags = 0x00000001 | 0x00000002 | 0x00000004
        ctypes.windll.shell32.SHEmptyRecycleBinW(None, None, flags)
        return "Successfully emptied Recycle Bin."
    else:
        raise ValueError(f"Unknown power operation: {action}")

def open_folder(folder_name: str) -> str:
    folder_name = folder_name.lower().strip()
    user_profile = os.path.expanduser("~")
    
    path_map = {
        "downloads": os.path.join(user_profile, "Downloads"),
        "documents": os.path.join(user_profile, "Documents"),
        "desktop": os.path.join(user_profile, "Desktop"),
        "music": os.path.join(user_profile, "Music"),
        "videos": os.path.join(user_profile, "Videos"),
        "pictures": os.path.join(user_profile, "Pictures"),
    }
    
    if folder_name in path_map:
        target_path = path_map[folder_name]
        if os.path.exists(target_path):
            os.startfile(target_path)
            return f"Opened {folder_name.upper()} directory"
        else:
            raise FileNotFoundError(f"Path not found: {target_path}")
    else:
        # Custom directory path
        if os.path.exists(folder_name):
            os.startfile(folder_name)
            return f"Opened directory: {folder_name}"
        else:
            raise FileNotFoundError(f"Directory path not found: {folder_name}")

def capture_screenshot() -> str:
    desktop = os.path.join(os.path.expanduser("~"), "Desktop")
    save_path = os.path.join(desktop, "zenix_capture.png")
    screenshot = pyautogui.screenshot()
    screenshot.save(save_path)
    return f"Screenshot saved to Desktop: {save_path}"

def type_text(text: str) -> str:
    if not text:
        raise ValueError("Cannot type empty text")
    pyautogui.write(text, interval=0.01)
    return f"Typed text: '{text}'"

def trigger_key_combination(keys: List[str]) -> str:
    if not keys:
        raise ValueError("No keys specified")
    if len(keys) == 1:
        pyautogui.press(keys[0])
        return f"Pressed key: {keys[0]}"
    else:
        pyautogui.hotkey(*keys)
        return f"Triggered key shortcut: {' + '.join(keys)}"

def execute_mouse_action(action: str, x: int = None, y: int = None, amount: int = None) -> str:
    action = action.lower().strip()
    screen_w, screen_h = pyautogui.size()
    
    # Bound check coordinates
    if x is not None:
        x = max(0, min(x, screen_w - 1))
    if y is not None:
        y = max(0, min(y, screen_h - 1))
        
    if action == "move":
        if x is None or y is None:
            raise ValueError("Coordinates required for mouse move")
        pyautogui.moveTo(x, y, duration=0.2)
        return f"Moved cursor to ({x}, {y})"
    elif action == "click":
        if x is not None and y is not None:
            pyautogui.click(x, y)
            return f"Clicked at ({x}, {y})"
        else:
            pyautogui.click()
            return "Clicked mouse"
    elif action == "double_click":
        if x is not None and y is not None:
            pyautogui.doubleClick(x, y)
            return f"Double-clicked at ({x}, {y})"
        else:
            pyautogui.doubleClick()
            return "Double-clicked mouse"
    elif action == "right_click":
        if x is not None and y is not None:
            pyautogui.rightClick(x, y)
            return f"Right-clicked at ({x}, {y})"
        else:
            pyautogui.rightClick()
            return "Right-clicked mouse"
    elif action == "scroll":
        offset = amount if amount is not None else 100
        pyautogui.scroll(offset)
        return f"Scrolled mouse wheel by: {offset}"
    else:
        raise ValueError(f"Unsupported mouse action: {action}")

# ----------------- WINDOWS & MACROS V3.0 -----------------

import pygetwindow as gw
import urllib.parse
import webbrowser

# Thread-safe macro records
macro_events = []
is_recording_macro = False
macro_lock = threading.Lock()

def record_macro_action(event_type: str, details: dict):
    global is_recording_macro
    if not is_recording_macro:
        return
    with macro_lock:
        macro_events.append({
            "type": event_type,
            "details": details,
            "time": time.time()
        })

def start_macro_recording() -> str:
    global is_recording_macro, macro_events
    with macro_lock:
        macro_events = []
        is_recording_macro = True
    return "Macro recording active."

def stop_macro_recording() -> str:
    global is_recording_macro
    with macro_lock:
        is_recording_macro = False
    return f"Macro recording stopped. Saved {len(macro_events)} steps."

def play_macro() -> str:
    global macro_events
    if not macro_events:
        return "No macro actions recorded."
    
    # Run playback sequence in a separate block
    events = list(macro_events)
    start_time = events[0]["time"]
    for event in events:
        delay = event["time"] - start_time
        if delay > 0:
            time.sleep(min(delay, 2.0))
        start_time = event["time"]
        
        try:
            etype = event["type"]
            details = event["details"]
            if etype == "click":
                x = details.get("x")
                y = details.get("y")
                if x is not None and y is not None:
                    pyautogui.click(x, y)
                else:
                    pyautogui.click()
            elif etype == "type":
                pyautogui.write(details["text"])
            elif etype == "press":
                pyautogui.press(details["key"])
        except Exception:
            pass
    return f"Replayed macro sequence: {len(events)} steps executed."

def manage_window(window_title: str, action: str, x: int = None, y: int = None, width: int = None, height: int = None) -> str:
    action = action.lower().strip()
    wins = gw.getWindowsWithTitle(window_title)
    if not wins:
        # Fallback to active focused window
        win = gw.getActiveWindow()
        if not win:
            raise RuntimeError("No active process window detected.")
    else:
        win = wins[0]

    if action in ["focus", "switch"]:
        win.activate()
        return f"Focused active window: '{win.title}'"
    elif action == "minimize":
        win.minimize()
        return f"Minimized active window: '{win.title}'"
    elif action == "maximize":
        win.maximize()
        return f"Maximized active window: '{win.title}'"
    elif action == "restore":
        win.restore()
        return f"Restored active window: '{win.title}'"
    elif action == "close":
        win.close()
        return f"Closed active window: '{win.title}'"
    elif action == "move":
        if x is None or y is None:
            raise ValueError("Target coordinate X and Y values required.")
        win.moveTo(x, y)
        return f"Moved window '{win.title}' to coordinates ({x}, {y})"
    elif action == "resize":
        if width is None or height is None:
            raise ValueError("Target dimensions width and height required.")
        win.resizeTo(width, height)
        return f"Resized window '{win.title}' to dimensions ({width}x{height})"
    else:
        raise ValueError(f"Unknown window manager action: {action}")

def web_search(target: str, query: str) -> str:
    target = target.lower().strip()
    query_encoded = urllib.parse.quote(query)
    
    url_map = {
        "google": f"https://www.google.com/search?q={query_encoded}",
        "youtube": f"https://www.youtube.com/results?search_query={query_encoded}",
        "github": f"https://github.com/search?q={query_encoded}",
        "chatgpt": f"https://chatgpt.com/?q={query_encoded}",
        "gmail": f"https://mail.google.com/mail/u/0/#search/{query_encoded}"
    }
    
    url = url_map.get(target, f"https://www.google.com/search?q={query_encoded}")
    webbrowser.open(url)
    return f"Opened default browser and searched {target.upper()} for '{query}'"
