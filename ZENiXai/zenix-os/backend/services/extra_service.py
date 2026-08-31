import os
import requests
import qrcode
import urllib.parse
import logging
from PIL import ImageGrab

logger = logging.getLogger(__name__)

def generate_qr_code(data: str, filename: str = "zenix_qr.png") -> str:
    try:
        desktop = os.path.join(os.path.expanduser("~"), "Desktop")
        save_path = os.path.join(desktop, filename)
        
        qr = qrcode.QRCode(version=1, box_size=10, border=4)
        qr.add_data(data)
        qr.make(fit=True)
        
        img = qr.make_image(fill_color="black", back_color="white")
        img.save(save_path)
        return f"QR code generated and saved to Desktop: {save_path}"
    except Exception as e:
        logger.error(f"QR Generation failed: {e}")
        return f"QR Generation error: {e}"

def translate_text(text: str, source_lang: str = "en", target_lang: str = "es") -> str:
    try:
        query = urllib.parse.quote(text)
        url = f"https://api.mymemory.translated.net/get?q={query}&langpair={source_lang}|{target_lang}"
        res = requests.get(url, timeout=5)
        res.raise_for_status()
        data = res.json()
        translated = data.get("responseData", {}).get("translatedText")
        if translated:
            return translated
        return f"Translation error: {data.get('responseDetails')}"
    except Exception as e:
        logger.error(f"MyMemory translation request failed: {e}")
        return f"Translation API error: {e}"

def perform_screen_ocr() -> str:
    try:
        # Capture current screen boundaries
        screenshot = ImageGrab.grab()
        temp_dir = os.path.join(os.path.expanduser("~"), "AppData", "Local", "Temp")
        os.makedirs(temp_dir, exist_ok=True)
        temp_path = os.path.join(temp_dir, "zenix_ocr.png")
        screenshot.save(temp_path)
        
        # Dispatch to OCR.space REST API using default testing key
        url = "https://api.ocr.space/parse/image"
        with open(temp_path, "rb") as f:
            files = {"file": f}
            payload = {"apikey": "helloworld", "language": "eng"}
            res = requests.post(url, files=files, data=payload, timeout=12)
            
        res.raise_for_status()
        data = res.json()
        
        # Clean up temp file
        try:
            os.remove(temp_path)
        except Exception:
            pass
            
        if data.get("OCRExitCode") == 1:
            results = data.get("ParsedResults", [])
            if results:
                parsed_text = results[0].get("ParsedText", "").strip()
                if parsed_text:
                    return parsed_text
                return "Screen OCR captured, but no alphanumeric characters detected."
            return "No readable characters found in the capture frame."
        else:
            errors = data.get("ErrorMessage")
            return f"OCR Engine returned error: {errors}"
    except Exception as e:
        logger.error(f"OCR execution failed: {e}")
        return f"Screen OCR failure: {e}"
