import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), 'scripts')))

import tkinter as tk
from speak import speak
from mood_detect import detect_mood
from utils import get_weather, tell_joke, run_system_command
import requests

def send_to_backend(command):
    try:
        res = requests.post("http://localhost:3000/run", json={"command": command})
        return res.json().get("output", "No response")
    except:
        return "Backend not reachable"

def handle_command():
    cmd = entry.get().lower()
    mood = detect_mood()
    
    if "weather" in cmd:
        output = get_weather()
    elif "joke" in cmd:
        output = tell_joke()
    elif "shutdown" in cmd or "restart" in cmd:
        output = run_system_command(cmd)
    else:
        output = send_to_backend(cmd)
    
    response.config(text=f"Mood: {mood}\nOutput: {output}")
    speak(f"Your mood is {mood}. {output}")

root = tk.Tk()
root.title("ZENiX Assistant")
root.geometry("600x400")
root.configure(bg="#0f0f0f")

tk.Label(root, text="ZENiX", font=("Audiowide", 32), fg="#00f7ff", bg="#0f0f0f").pack(pady=20)
entry = tk.Entry(root, font=("Segoe UI", 14), width=30)
entry.pack(pady=10)
response = tk.Label(root, text="", font=("Segoe UI", 12), fg="#f5f5f5", bg="#0f0f0f")
response.pack(pady=10)
tk.Button(root, text="Run", command=handle_command, bg="#00f7ff", fg="#000").pack(pady=10)

root.mainloop()