from transformers import pipeline
import speech_recognition as sr
import json

classifier = pipeline("sentiment-analysis",
                      model="distilbert/distilbert-base-uncased-finetuned-sst-2-english")

print("=== Mood detection started ===")

r = sr.Recognizer()
with sr.Microphone() as source:
    print("Listening...")
    r.adjust_for_ambient_noise(source)
    audio = r.listen(source, phrase_time_limit=5)

try:
    text = r.recognize_google(audio)
    print("You said:", text)
except:
    text = ""
    print("Could not recognize")

if text:
    result = classifier(text)[0]
    mood = result['label']
else:
    mood = "neutral"

print(f"Mood detected: {mood}")

with open("mood_result.txt", "w") as f:
    json.dump({"mood": mood, "text": text}, f)
