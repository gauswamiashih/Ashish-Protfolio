import sys
import os
sys.path.append(os.path.abspath(os.path.dirname(__file__)))

import tkinter as tk
import numpy as np
import pyttsx3
import random
from listener import listen_command
from mood_predictor import mood_reply

def speak_response(text):
    engine = pyttsx3.init()
    engine.say(text)
    engine.runAndWait()

root = tk.Tk()
root.title("ZENiX Assistant")
root.geometry("500x600")
root.configure(bg="#4169E1")
def predict_mood_from_features(features):
    # Simulate mood prediction without model
    moods = ["happy", "confused", "neutral"]
    return moods[features[0] % 3]  # Just a mock logic
def start_voice():
    command = listen_command()
    response_label.config(text=f"You said: {command}")
    speak_response(command)

    dummy_features = np.array([10, 1.0, 210])  # अभी के लिए simulated
    mood = predict_mood_from_features(dummy_features)
    reply = mood_reply(mood)

    response_label.config(text=f"You said: {command}\nMood: {mood}\nZENiX: {reply}")
    speak_response(reply)

logo = tk.Label(root, text="ZENiX 🤖", font=("Orbitron", 28), fg="#39FF14", bg="#4169E1")
logo.pack(pady=20)

mic_btn = tk.Button(root, text="🎙️ Speak", command=start_voice,
                    bg="#39FF14", fg="black", font=("Arial", 16))
mic_btn.pack(pady=30)

response_label = tk.Label(root, text="", font=("Arial", 12), bg="#4169E1", fg="white", wraplength=400)
response_label.pack()

root.mainloop()