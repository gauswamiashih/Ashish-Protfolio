import os
import subprocess
import webbrowser
import time
import pyautogui
import ctypes
import logging
from typing import List

logger = logging.getLogger(__name__)

# Basic safety checks
pyautogui.FAILSAFE = False  # Avoid locking up client sessions unnecessarily

def launch_app(app_id: str) -> str:
    app_id = app_id.lower().strip()
    
    apps_map = {
        "chrome": r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        "chrome_alt": r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
        "edge": r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        "notepad": "notepad.exe",
        "calculator": "calc.exe",
        "paint": "mspaint.exe",
        "cmd": "cmd.exe",
        "powershell": "powershell.exe",
        "task_manager": "taskmgr.exe",
        "control_panel": "control.exe",
        "settings": "start ms-settings:",
        "camera": "start microsoft.windows.camera:",
        "vs_code": r"code",  # Executed via PATH
    }
    
    if app_id in apps_map:
        command = apps_map[app_id]
        if command.startswith("start "):
            subprocess.Popen(command, shell=True)
        else:
            try:
                subprocess.Popen(command)
            except FileNotFoundError:
                # Fallback to shell execution for PATH shortcuts
                subprocess.Popen(command, shell=True)
        return f"Launched {app_id.upper()} successfully."
        
    elif app_id == "firefox":
        # Fallback search path for Firefox
        firefox_paths = [
            r"C:\Program Files\Mozilla Firefox\firefox.exe",
            r"C:\Program Files (x86)\Mozilla Firefox\firefox.exe"
        ]
        for path in firefox_paths:
            if os.path.exists(path):
                subprocess.Popen(path)
                return "Launched Firefox successfully."
        webbrowser.open("https://google.com")
        return "Firefox not found. Opened default browser instead."
        
    elif app_id == "file_explorer":
        os.system("explorer.exe")
        return "Opened File Explorer."
        
    else:
        # Generic launch fallback
        try:
            subprocess.Popen(app_id, shell=True)
            return f"Attempted to launch command: {app_id}"
        except Exception as e:
            raise ValueError(f"Application launch failed: {str(e)}")

def control_power(action: str) -> str:
    action = action.lower().strip()
    
    if action == "lock":
        ctypes.windll.user32.LockWorkStation()
        return "Locked workstation."
        
    elif action == "sleep":
        # Set suspend state (Sleep)
        # rundll32.exe powrprof.dll,SetSuspendState 0,1,0
        subprocess.Popen(["rundll32.exe", "powrprof.dll,SetSuspendState", "0,1,0"])
        return "Entering system sleep state."
        
    elif action == "shutdown":
        os.system("shutdown /s /t 10")
        return "System shutting down in 10 seconds."
        
    elif action == "restart":
        os.system("shutdown /r /t 10")
        return "System restarting in 10 seconds."
        
    elif action == "empty_recycle_bin":
        # Windows API call to empty recycle bin silently
        # SHERB_NOCONFIRMATION = 0x00000001
        # SHERB_NOPROGRESSUI = 0x00000002
        # SHERB_NOSOUND = 0x00000004
        flags = 0x00000001 | 0x00000002 | 0x00000004
        ctypes.windll.shell32.SHEmptyRecycleBinW(None, None, flags)
        return "Emptied Recycle Bin."
        
    else:
        raise ValueError(f"Unknown power operation: {action}")

def open_special_folder(folder_id: str) -> str:
    folder_id = folder_id.lower().strip()
    user_profile = os.path.expanduser("~")
    
    folders_map = {
        "downloads": os.path.join(user_profile, "Downloads"),
        "documents": os.path.join(user_profile, "Documents"),
        "desktop": os.path.join(user_profile, "Desktop"),
        "music": os.path.join(user_profile, "Music"),
        "videos": os.path.join(user_profile, "Videos"),
        "pictures": os.path.join(user_profile, "Pictures"),
    }
    
    if folder_id in folders_map:
        folder_path = folders_map[folder_id]
        if os.path.exists(folder_path):
            os.startfile(folder_path)
            return f"Opened {folder_id.upper()} directory."
        else:
            raise FileNotFoundError(f"Folder path not found: {folder_path}")
    else:
        # Treat as custom directory
        if os.path.exists(folder_id):
            os.startfile(folder_id)
            return f"Opened custom directory: {folder_id}"
        else:
            raise FileNotFoundError(f"Directory path not found: {folder_id}")

def take_screenshot() -> str:
    desktop_dir = os.path.join(os.path.expanduser("~"), "Desktop")
    save_path = os.path.join(desktop_dir, "zenix_screenshot.png")
    
    # Minimize browser/app slightly or capture directly
    screenshot = pyautogui.screenshot()
    screenshot.save(save_path)
    return f"Screenshot captured and saved to Desktop: {save_path}"

def web_search(target: str, query: str) -> str:
    target = target.lower().strip()
    query_encoded = urllib.parse.quote(query)
    
    if target == "google":
        webbrowser.open(f"https://www.google.com/search?q={query_encoded}")
        return f"Searched Google for: '{query}'"
    elif target == "youtube":
        webbrowser.open(f"https://www.youtube.com/results?search_query={query_encoded}")
        return f"Searched YouTube for: '{query}'"
    elif target == "chatgpt":
        webbrowser.open(f"https://chatgpt.com/?q={query_encoded}")
        return f"Submitted query to ChatGPT: '{query}'"
    elif target == "github":
        webbrowser.open(f"https://github.com/search?q={query_encoded}")
        return f"Searched GitHub for: '{query}'"
    elif target == "url":
        url = query.strip()
        if not url.startswith("http://") and not url.startswith("https://"):
            url = "https://" + url
        webbrowser.open(url)
        return f"Opened URL: {url}"
    else:
        raise ValueError(f"Unknown search target: {target}")

def automate_text(action: str, text: str = None, keys: List[str] = None) -> str:
    action = action.lower().strip()
    
    if action == "type":
        if not text:
            raise ValueError("Type text action requested but text parameter was empty.")
        pyautogui.write(text, interval=0.01)
        return f"Typed text: '{text}'"
        
    elif action == "key_press":
        if not keys:
            raise ValueError("Key press action requested but keys array was empty.")
        pyautogui.press(keys)
        return f"Pressed key(s): {', '.join(keys)}"
        
    elif action == "hotkey":
        if not keys or len(keys) < 2:
            raise ValueError("Hotkey combination action requires at least 2 keys.")
        pyautogui.hotkey(*keys)
        return f"Triggered key combination: {' + '.join(keys)}"
        
    elif action == "copy":
        pyautogui.hotkey('ctrl', 'c')
        return "Triggered Copy (Ctrl+C)."
        
    elif action == "paste":
        pyautogui.hotkey('ctrl', 'v')
        return "Triggered Paste (Ctrl+V)."
        
    elif action == "cut":
        pyautogui.hotkey('ctrl', 'x')
        return "Triggered Cut (Ctrl+X)."
        
    elif action == "select_all":
        pyautogui.hotkey('ctrl', 'a')
        return "Triggered Select All (Ctrl+A)."
        
    elif action == "undo":
        pyautogui.hotkey('ctrl', 'z')
        return "Triggered Undo (Ctrl+Z)."
        
    elif action == "redo":
        pyautogui.hotkey('ctrl', 'y')
        return "Triggered Redo (Ctrl+Y)."
        
    else:
        raise ValueError(f"Unknown text automation action: {action}")

def automate_mouse(action: str, x: int = None, y: int = None, amount: int = None) -> str:
    action = action.lower().strip()
    
    if action == "move":
        if x is None or y is None:
            raise ValueError("Mouse move requires x and y coordinates.")
        # Ensure values stay within screen bounds safely
        screen_w, screen_h = pyautogui.size()
        target_x = max(0, min(x, screen_w - 1))
        target_y = max(0, min(y, screen_h - 1))
        pyautogui.moveTo(target_x, target_y, duration=0.25)
        return f"Moved cursor to coordinates: ({target_x}, {target_y})"
        
    elif action == "click":
        if x is not None and y is not None:
            pyautogui.click(x, y)
            return f"Clicked at ({x}, {y})"
        else:
            pyautogui.click()
            return "Clicked at current position"
            
    elif action == "double_click":
        if x is not None and y is not None:
            pyautogui.doubleClick(x, y)
            return f"Double-clicked at ({x}, {y})"
        else:
            pyautogui.doubleClick()
            return "Double-clicked at current position"
            
    elif action == "right_click":
        if x is not None and y is not None:
            pyautogui.rightClick(x, y)
            return f"Right-clicked at ({x}, {y})"
        else:
            pyautogui.rightClick()
            return "Right-clicked at current position"
            
    elif action == "scroll":
        if amount is None:
            amount = 100
        pyautogui.scroll(amount)
        return f"Scrolled mouse wheel by offset: {amount}"
        
    else:
        raise ValueError(f"Unknown mouse automation action: {action}")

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
        key = media_keys_map[action]
        pyautogui.press(key)
        return f"Pressed system media shortcut: {action.upper()}"
    else:
        raise ValueError(f"Unknown media action: {action}")
