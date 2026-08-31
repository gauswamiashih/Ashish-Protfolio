import time
import asyncio
from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from concurrent.futures import ThreadPoolExecutor

from models.schemas import (
    CommandRequest, AutomationResponse, AppLaunchRequest, FolderLaunchRequest,
    SearchRequest, TextAutomationRequest, MouseAutomationRequest,
    MediaControlRequest, SpeakRequest, SystemStatsResponse
)
from services import system_service, automation_service, voice_service

app = FastAPI(title="JarvisOS Core Automation API", version="2.0")

# Enable CORS for all local environments
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Standard thread pool executor to prevent pyautogui/blocking operations from freezing FastAPI loop
executor = ThreadPoolExecutor(max_workers=5)

async def run_blocking_task(func, *args):
    loop = asyncio.get_running_loop()
    return await loop.run_in_executor(executor, func, *args)

@app.get("/api/system/stats", response_model=SystemStatsResponse)
async def get_system_stats():
    # Retrieve actual hardware statistics asynchronously
    stats = await run_blocking_task(system_service.get_system_diagnostics)
    return stats

@app.get("/api/system/processes")
async def get_system_processes(limit: int = 15):
    # Retrieve actual running processes list
    processes = await run_blocking_task(system_service.get_running_processes, limit)
    return processes

@app.post("/api/automate/app", response_model=AutomationResponse)
async def api_launch_app(req: AppLaunchRequest):
    start_time = time.time()
    try:
        msg = await run_blocking_task(automation_service.launch_app, req.app_id)
        execution_time = (time.time() - start_time) * 1000
        return AutomationResponse(
            status="success",
            action="LAUNCH_APP",
            message=msg,
            execution_time_ms=round(execution_time, 2)
        )
    except Exception as e:
        execution_time = (time.time() - start_time) * 1000
        return AutomationResponse(
            status="error",
            action="LAUNCH_APP",
            message="Application launch failed",
            execution_time_ms=round(execution_time, 2),
            error=str(e)
        )

@app.post("/api/automate/power", response_model=AutomationResponse)
async def api_power_control(req: CommandRequest):
    start_time = time.time()
    try:
        msg = await run_blocking_task(automation_service.control_power, req.command)
        execution_time = (time.time() - start_time) * 1000
        return AutomationResponse(
            status="success",
            action="POWER_CONTROL",
            message=msg,
            execution_time_ms=round(execution_time, 2)
        )
    except Exception as e:
        execution_time = (time.time() - start_time) * 1000
        return AutomationResponse(
            status="error",
            action="POWER_CONTROL",
            message="Power action failed",
            execution_time_ms=round(execution_time, 2),
            error=str(e)
        )

@app.post("/api/automate/folder", response_model=AutomationResponse)
async def api_open_folder(req: FolderLaunchRequest):
    start_time = time.time()
    try:
        msg = await run_blocking_task(automation_service.open_special_folder, req.folder_id)
        execution_time = (time.time() - start_time) * 1000
        return AutomationResponse(
            status="success",
            action="OPEN_FOLDER",
            message=msg,
            execution_time_ms=round(execution_time, 2)
        )
    except Exception as e:
        execution_time = (time.time() - start_time) * 1000
        return AutomationResponse(
            status="error",
            action="OPEN_FOLDER",
            message="Folder navigation failed",
            execution_time_ms=round(execution_time, 2),
            error=str(e)
        )

@app.post("/api/automate/search", response_model=AutomationResponse)
async def api_web_search(req: SearchRequest):
    start_time = time.time()
    try:
        msg = await run_blocking_task(automation_service.web_search, req.target, req.query)
        execution_time = (time.time() - start_time) * 1000
        return AutomationResponse(
            status="success",
            action="WEB_SEARCH",
            message=msg,
            execution_time_ms=round(execution_time, 2)
        )
    except Exception as e:
        execution_time = (time.time() - start_time) * 1000
        return AutomationResponse(
            status="error",
            action="WEB_SEARCH",
            message="Web search failed",
            execution_time_ms=round(execution_time, 2),
            error=str(e)
        )

@app.post("/api/automate/text", response_model=AutomationResponse)
async def api_automate_text(req: TextAutomationRequest):
    start_time = time.time()
    try:
        msg = await run_blocking_task(automation_service.automate_text, req.action, req.text, req.keys)
        execution_time = (time.time() - start_time) * 1000
        return AutomationResponse(
            status="success",
            action="TEXT_KEYBOARD",
            message=msg,
            execution_time_ms=round(execution_time, 2)
        )
    except Exception as e:
        execution_time = (time.time() - start_time) * 1000
        return AutomationResponse(
            status="error",
            action="TEXT_KEYBOARD",
            message="Text automation failed",
            execution_time_ms=round(execution_time, 2),
            error=str(e)
        )

@app.post("/api/automate/mouse", response_model=AutomationResponse)
async def api_automate_mouse(req: MouseAutomationRequest):
    start_time = time.time()
    try:
        msg = await run_blocking_task(automation_service.automate_mouse, req.action, req.x, req.y, req.amount)
        execution_time = (time.time() - start_time) * 1000
        return AutomationResponse(
            status="success",
            action="MOUSE_AUTOMATION",
            message=msg,
            execution_time_ms=round(execution_time, 2)
        )
    except Exception as e:
        execution_time = (time.time() - start_time) * 1000
        return AutomationResponse(
            status="error",
            action="MOUSE_AUTOMATION",
            message="Mouse automation failed",
            execution_time_ms=round(execution_time, 2),
            error=str(e)
        )

@app.post("/api/automate/media", response_model=AutomationResponse)
async def api_control_media(req: MediaControlRequest):
    start_time = time.time()
    try:
        msg = await run_blocking_task(automation_service.control_media, req.action)
        execution_time = (time.time() - start_time) * 1000
        return AutomationResponse(
            status="success",
            action="MEDIA_CONTROL",
            message=msg,
            execution_time_ms=round(execution_time, 2)
        )
    except Exception as e:
        execution_time = (time.time() - start_time) * 1000
        return AutomationResponse(
            status="error",
            action="MEDIA_CONTROL",
            message="Media key trigger failed",
            execution_time_ms=round(execution_time, 2),
            error=str(e)
        )

@app.post("/api/automate/screenshot", response_model=AutomationResponse)
async def api_take_screenshot():
    start_time = time.time()
    try:
        msg = await run_blocking_task(automation_service.take_screenshot)
        execution_time = (time.time() - start_time) * 1000
        return AutomationResponse(
            status="success",
            action="SCREENSHOT",
            message=msg,
            execution_time_ms=round(execution_time, 2)
        )
    except Exception as e:
        execution_time = (time.time() - start_time) * 1000
        return AutomationResponse(
            status="error",
            action="SCREENSHOT",
            message="Screenshot capture failed",
            execution_time_ms=round(execution_time, 2),
            error=str(e)
        )

@app.post("/api/voice/speak")
async def api_voice_speak(req: SpeakRequest, background_tasks: BackgroundTasks):
    background_tasks.add_task(voice_service.synthesize_speech, req.text)
    return {"status": "processing", "message": f"Speaking: '{req.text}'"}

@app.post("/api/command", response_model=AutomationResponse)
async def handle_nlp_command(req: CommandRequest, background_tasks: BackgroundTasks):
    start_time = time.time()
    cmd = req.command.lower().strip()
    
    action = "UNKNOWN"
    msg = ""
    err = None
    data = None
    
    try:
        # Check Chrome
        if "open chrome" in cmd or "open browser" in cmd:
            action = "LAUNCH_APP"
            msg = await run_blocking_task(automation_service.launch_app, "chrome")
        # Check Notepad
        elif "open notepad" in cmd:
            action = "LAUNCH_APP"
            msg = await run_blocking_task(automation_service.launch_app, "notepad")
        # Check Calc
        elif "open calculator" in cmd or "calculator" in cmd:
            action = "LAUNCH_APP"
            msg = await run_blocking_task(automation_service.launch_app, "calculator")
        # Check Paint
        elif "open paint" in cmd or "paint" in cmd:
            action = "LAUNCH_APP"
            msg = await run_blocking_task(automation_service.launch_app, "paint")
        # Check File Explorer
        elif "open file explorer" in cmd or "open files" in cmd:
            action = "LAUNCH_APP"
            msg = await run_blocking_task(automation_service.launch_app, "file_explorer")
        # Check Screenshot
        elif "take screenshot" in cmd or "screenshot" in cmd:
            action = "SCREENSHOT"
            msg = await run_blocking_task(automation_service.take_screenshot)
        # Check Lock
        elif "lock pc" in cmd or "lock computer" in cmd:
            action = "POWER_CONTROL"
            msg = await run_blocking_task(automation_service.control_power, "lock")
        # Check Sleep
        elif "sleep" in cmd:
            action = "POWER_CONTROL"
            msg = await run_blocking_task(automation_service.control_power, "sleep")
        # Check Volumes
        elif "volume up" in cmd:
            action = "MEDIA_CONTROL"
            msg = await run_blocking_task(automation_service.control_media, "volume_up")
        elif "volume down" in cmd:
            action = "MEDIA_CONTROL"
            msg = await run_blocking_task(automation_service.control_media, "volume_down")
        elif "mute" in cmd:
            action = "MEDIA_CONTROL"
            msg = await run_blocking_task(automation_service.control_media, "mute")
        # Google search parser
        elif "search google for" in cmd or "search google" in cmd:
            action = "WEB_SEARCH"
            query = cmd.split("google")[-1].replace("for", "").strip()
            msg = await run_blocking_task(automation_service.web_search, "google", query)
        # YouTube search parser
        elif "search youtube for" in cmd or "search youtube" in cmd:
            action = "WEB_SEARCH"
            query = cmd.split("youtube")[-1].replace("for", "").strip()
            msg = await run_blocking_task(automation_service.web_search, "youtube", query)
        # Type parser
        elif "type " in cmd:
            action = "TEXT_KEYBOARD"
            to_type = cmd.split("type")[-1].strip()
            msg = await run_blocking_task(automation_service.automate_text, "type", to_type, None)
        else:
            action = "NLP_FALLBACK"
            # Fallback to search query
            msg = await run_blocking_task(automation_service.web_search, "google", cmd)
            
        # Synthesize audio feedback in background
        background_tasks.add_task(voice_service.synthesize_speech, msg)
        
        execution_time = (time.time() - start_time) * 1000
        return AutomationResponse(
            status="success",
            action=action,
            message=msg,
            execution_time_ms=round(execution_time, 2),
            data=data
        )
    except Exception as e:
        execution_time = (time.time() - start_time) * 1000
        return AutomationResponse(
            status="error",
            action=action,
            message="NLP command execution failed",
            execution_time_ms=round(execution_time, 2),
            error=str(e)
        )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
