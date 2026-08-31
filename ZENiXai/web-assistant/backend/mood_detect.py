import speech_recognition as sr
from transformers import pipeline
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

sentiment_analyzer = None

def get_sentiment_analyzer():
    global sentiment_analyzer
    if sentiment_analyzer is None:
        try:
            logger.info("Loading sentiment-analysis pipeline...")
            from transformers import pipeline
            sentiment_analyzer = pipeline('sentiment-analysis')
            logger.info("Pipeline loaded successfully.")
        except Exception as e:
            logger.error(f"Failed to load pipeline: {e}")
            sentiment_analyzer = None
    return sentiment_analyzer

def detect_mood(audio_file):
    analyzer = get_sentiment_analyzer()
    if analyzer is None:
        return "Neutral (Simulated - Model loading)"

    recognizer = sr.Recognizer()

    try:
        # Audio file might be a FileStorage from Flask, so use .stream
        with sr.AudioFile(audio_file) as source:
            audio = recognizer.record(source)
    except Exception as e:
        logger.error(f"Error reading audio file: {e}")
        raise ValueError("Invalid or corrupted audio file format.")

    try:
        text = recognizer.recognize_google(audio)
    except sr.UnknownValueError:
        return "Could not understand audio"
    except sr.RequestError as e:
        logger.error(f"Speech Recognition service error: {e}")
        return f"Speech Recognition service error: {e}"
    except Exception as e:
        logger.error(f"Unexpected error during speech recognition: {e}")
        return "Internal error during speech recognition"

    if not text.strip():
        return "No speech detected"

    try:
        result = analyzer(text)[0]
        label = result['label'].lower()
        score = result['score']

        if label == 'positive' and score > 0.6:
            return "Happy"
        elif label == 'negative' and score > 0.6:
            return "Sad"
        else:
            return "Neutral"
    except Exception as e:
        logger.error(f"Error during sentiment analysis: {e}")
        raise RuntimeError("Sentiment analysis failed.")

