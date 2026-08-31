import requests
import os
import random

def get_weather():
    # Dummy weather response
    return "Today's weather is sunny with 32°C."

def tell_joke():
    jokes = [
        "Why did the computer go to therapy? It had too many tabs open.",
        "I told my AI it was being too sarcastic. It said, 'Oh really?'",
        "Why don’t robots panic? They always keep their cool circuits."
    ]
    return random.choice(jokes)

def run_system_command(cmd):
    if "shutdown" in cmd:
        return "Shutdown command received. (Simulated)"
        # os.system("shutdown /s /t 1")  # Uncomment for real
    elif "restart" in cmd:
        return "Restart command received. (Simulated)"
        # os.system("shutdown /r /t 1")
    else:
        return "Unknown system command."