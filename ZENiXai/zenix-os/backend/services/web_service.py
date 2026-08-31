import webbrowser
import logging
from typing import Dict, Any

logger = logging.getLogger(__name__)

# Lazy load playwright to prevent startup issues
playwright_available = False
try:
    from playwright.sync_api import sync_playwright
    playwright_available = True
except ImportError:
    logger.warning("Playwright is not installed. Scraper fallback to requests/webbrowser active.")

def run_playwright_capture(url: str, output_image_path: str = None) -> Dict[str, Any]:
    """Launches Playwright session, takes screenshots or returns page text contents."""
    if not playwright_available:
        # Fallback using default browser
        webbrowser.open(url)
        return {
            "status": "fallback",
            "message": "Playwright unavailable. Opened URL in default system browser instead."
        }
        
    try:
        with sync_playwright() as p:
            # Launch headless Chromium
            browser = p.chromium.launch(headless=True)
            page = browser.new_page()
            page.set_viewport_size({"width": 1280, "height": 800})
            
            page.goto(url, timeout=15000)
            page.wait_for_timeout(2000) # Give extra rendering time
            
            title = page.title()
            text_content = page.locator("body").inner_text()
            
            if output_image_path:
                page.screenshot(path=output_image_path, full_page=False)
                
            browser.close()
            
            return {
                "status": "success",
                "title": title,
                "text_snippet": text_content[:1000],
                "screenshot_saved": output_image_path is not None
            }
    except Exception as e:
        logger.error(f"Playwright automation action failed: {e}")
        webbrowser.open(url)
        return {
            "status": "fallback",
            "error": str(e),
            "message": "Playwright error. Opened URL in system browser."
        }
