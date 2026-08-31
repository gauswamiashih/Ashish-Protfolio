import pyttsx3
import logging

logger = logging.getLogger(__name__)

# Initialize voice engine globally
try:
    engine = pyttsx3.init()
    engine.setProperty('rate', 150)
    engine.setProperty('volume', 1.0)
    # Set default voice if available
    voices = engine.getProperty('voices')
    if voices:
        engine.setProperty('voice', voices[0].id)
except Exception as e:
    logger.error(f"Failed to initialize pyttsx3 engine: {e}")
    engine = None

def synthesize_speech(text: str):
    if not engine:
        logger.warning("TTS Engine not available.")
        return False
    try:
        engine.say(text)
        engine.runAndWait()
        return True
    except Exception as e:
        logger.error(f"Error during speech synthesis: {e}")
        return False
