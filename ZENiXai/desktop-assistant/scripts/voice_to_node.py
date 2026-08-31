import speech_recognition as sr
import requests

def listen_and_send():
    recognizer = sr.Recognizer()
    with sr.Microphone() as source:
        print("🎙️ Speak your command...")
        recognizer.adjust_for_ambient_noise(source)
        audio = recognizer.listen(source)

    try:
        command = recognizer.recognize_google(audio)
        print("🗣️ You said:", command)

        intent = detect_intent(command)
        payload = {
            "command": command,
            "intent": intent
        }

        response = requests.post("http://localhost:3000/run", json=payload, timeout=5)
        print("📡 Server response:", response.text)

    except sr.UnknownValueError:
        print("❌ Could not understand audio.")
    except sr.RequestError as e:
        print("❌ Speech recognition error:", e)
    except Exception as e:
        print("❌ General error:", e)

def detect_intent(command):
    command = command.lower()
    if "open" in command:
        return "open_app"
    elif "play" in command or "music" in command:
        return "media_control"
    elif "weather" in command:
        return "get_weather"
    elif "time" in command:
        return "get_time"
    else:
        return "unknown"

if __name__ == "__main__":
    listen_and_send()