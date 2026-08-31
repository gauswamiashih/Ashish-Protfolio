import speech_recognition as sr
import pyttsx3

try:
    engine = pyttsx3.init()
    engine.setProperty('rate', 160)
    engine.setProperty('volume', 1.0)
except Exception as e:
    engine = None

def speak(text):
    print("ZENiX:", text)
    if engine:
        try:
            engine.say(text)
            engine.runAndWait()
        except Exception as e:
            print("Speech synthesis error:", e)

def listen_command():
    r = sr.Recognizer()
    try:
        with sr.Microphone() as source:
            print("🎙️ ZENiX is listening...")
            r.adjust_for_ambient_noise(source, duration=0.5)
            audio = r.listen(source, timeout=5, phrase_time_limit=10)
        
        query = r.recognize_google(audio)
        print("🎧 You said:", query)
        speak("You said " + query)   
        return query
    except sr.UnknownValueError as e:
        print("Could not understand audio:", e)
        speak("Maaf kijiye, main samajh nahi paaya.")
        return ""
    except sr.RequestError as e:
        print("API Error or Network Issue:", e)
        speak("Network se connect nahi ho paaya.")
        return ""
    except Exception as e:
        print("Microphone or Listening Error:", e)
        return ""

# Test run
if __name__ == "__main__":
    listen_command()