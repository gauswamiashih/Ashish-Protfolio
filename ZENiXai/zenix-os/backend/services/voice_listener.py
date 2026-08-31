import threading
import logging
import requests
import time
import speech_recognition as sr

logger = logging.getLogger(__name__)

class WakeWordListener:
    def __init__(self):
        self.recognizer = sr.Recognizer()
        # Calibrate microphone setup
        try:
            self.microphone = sr.Microphone()
        except Exception as e:
            logger.warning(f"No microphone detected on host: {e}")
            self.microphone = None
            
        self.recognizer.dynamic_energy_threshold = True
        self.recognizer.energy_threshold = 300
        
        self.listener_thread = None
        self._stop_event = threading.Event()
        self.is_active = False

    def start(self) -> str:
        if self.microphone is None:
            return "Continuous listener failed: No microphone available."
            
        if self.is_active:
            return "Wake-word listener is already running."
        
        self._stop_event.clear()
        self.is_active = True
        self.listener_thread = threading.Thread(target=self._listening_loop, daemon=True)
        self.listener_thread.start()
        logger.info("Continuous wake-word background thread spawned.")
        return "Wake-word continuous listener active."

    def stop(self) -> str:
        if not self.is_active:
            return "Wake-word listener is already offline."
        
        self._stop_event.set()
        self.is_active = False
        if self.listener_thread:
            self.listener_thread.join(timeout=1.5)
        logger.info("Continuous wake-word background thread terminated.")
        return "Wake-word continuous listener stopped."

    def _listening_loop(self):
        # Initial ambient noise calibration
        try:
            with self.microphone as source:
                self.recognizer.adjust_for_ambient_noise(source, duration=1.0)
        except Exception as e:
            logger.error(f"Ambient noise calibration failed: {e}")
            self.is_active = False
            return

        while not self._stop_event.is_set():
            try:
                # Read audio block from microphone
                with self.microphone as source:
                    audio = self.recognizer.listen(source, timeout=2.0, phrase_time_limit=4.0)
                
                # Google Web STT API
                text = self.recognizer.recognize_google(audio).lower().strip()
                logger.info(f"Continuous audio phrase: '{text}'")
                
                wake_words = ["hey zenix", "hello zenix", "zenix"]
                triggered = False
                command_text = ""
                
                for word in wake_words:
                    if text.startswith(word):
                        triggered = True
                        command_text = text[len(word):].strip()
                        break
                
                if triggered:
                    logger.info(f"WAKE WORD DEPLOYED. Command payload: '{command_text}'")
                    if command_text:
                        self._dispatch_command(command_text)
                    else:
                        self._dispatch_command("hello")
                        
            except sr.WaitTimeoutError:
                continue
            except sr.UnknownValueError:
                continue
            except Exception as e:
                logger.error(f"Voice listener exception details: {e}")
                time.sleep(1.0)

    def _dispatch_command(self, cmd_text: str):
        try:
            payload = {"command": cmd_text}
            res = requests.post("http://127.0.0.1:8000/api/command", json=payload, timeout=8)
            if res.status_code == 200:
                logger.info(f"Wake word directive successfully executed: '{cmd_text}'")
        except Exception as e:
            logger.error(f"Failed to post continuous command to FastAPI core: {e}")

# Singleton instance
listener_instance = WakeWordListener()
