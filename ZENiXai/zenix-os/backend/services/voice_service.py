import pyttsx3
import speech_recognition as sr
import logging

logger = logging.getLogger(__name__)

# Initialize local speech engine
try:
    engine = pyttsx3.init()
    engine.setProperty('rate', 150)
    engine.setProperty('volume', 1.0)
except Exception as e:
    logger.error(f"TTS Engine initialization failed: {e}")
    engine = None

def tts_speak(text: str):
    if not engine:
        logger.warning("TTS Service offline.")
        return False
    try:
        engine.say(text)
        engine.runAndWait()
        return True
    except Exception as e:
        logger.error(f"TTS execution failed: {e}")
        return False

def transcribe_audio_file(file_path: str) -> str:
    r = sr.Recognizer()
    try:
        with sr.AudioFile(file_path) as source:
            audio_data = r.record(source)
            text = r.recognize_google(audio_data)
            return text
    except sr.UnknownValueError:
        return "Speech unrecognizable."
    except sr.RequestError as e:
        return f"Speech recognition API error: {e}"
    except Exception as e:
        return f"Transcription error: {str(e)}"
