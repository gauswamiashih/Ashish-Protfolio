import time
import asyncio
from fastapi import FastAPI, Depends, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from concurrent.futures import ThreadPoolExecutor
from typing import List

from db.connection import get_db, engine, Base
from db import models as db_models
from models import schemas
from services import (
    ai_service, voice_service, file_service,
    automation_service, security_service, dev_service, web_service, system_service,
    voice_listener, extra_service
)

# Initialize database schema tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="ZENiX AI Operating System API", version="3.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

executor = ThreadPoolExecutor(max_workers=10)

async def run_in_thread(func, *args):
    loop = asyncio.get_running_loop()
    return await loop.run_in_executor(executor, func, *args)

@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": "ZENiX AI Operating System API Core",
        "version": "3.0",
        "api_docs": "/docs"
    }

# Helper function to write to database audit records
def log_audit_record(db: Session, action: str, message: str, execution_time: float, status: str = "success", error: str = None):
    try:
        record = db_models.AuditRecord(
            action=action,
            message=message,
            execution_time_ms=round(execution_time, 2),
            status=status,
            error=error
        )
        db.add(record)
        db.commit()
    except Exception as e:
        print("Failed to save audit record:", e)

# ----------------- TELEMETRY -----------------

@app.get("/api/system/stats", response_model=schemas.SystemStatsResponse)
async def get_system_stats():
    return await run_in_thread(system_service.get_system_diagnostics)

@app.get("/api/system/processes")
async def get_system_processes(limit: int = 15):
    return await run_in_thread(system_service.get_running_processes, limit)

# ----------------- AI CHAT -----------------

@app.post("/api/ai/chat", response_model=schemas.AutomationResponse)
async def api_ai_chat(req: schemas.AiChatRequest, db: Session = Depends(get_db)):
    start_time = time.time()
    try:
        # Convert Pydantic schemas to native Dicts
        messages_dict = [{"role": msg.role, "content": msg.content} for msg in req.messages]
        reply = await run_in_thread(ai_service.chat_complete, messages_dict, req.provider, req.system_prompt)
        
        # Save messages to database logs
        user_msg = messages_dict[-1]["content"] if messages_dict else ""
        db.add(db_models.MessageLog(role="user", content=user_msg))
        db.add(db_models.MessageLog(role="assistant", content=reply))
        db.commit()
        
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "AI_CHAT", f"User: '{user_msg[:30]}' -> AI: '{reply[:30]}'", elapsed)
        return schemas.AutomationResponse(
            status="success",
            action="AI_CHAT",
            message=reply,
            execution_time_ms=elapsed
        )
    except Exception as e:
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "AI_CHAT", "AI chat completion failed", elapsed, "error", str(e))
        return schemas.AutomationResponse(
            status="error",
            action="AI_CHAT",
            message="AI execution failed.",
            execution_time_ms=elapsed,
            error=str(e)
        )

# ----------------- VOICE -----------------

@app.post("/api/voice/speak")
async def api_voice_speak(req: schemas.SpeakRequest, background_tasks: BackgroundTasks):
    background_tasks.add_task(voice_service.tts_speak, req.text)
    return {"status": "processing", "message": f"Synthesizing: '{req.text}'"}

# ----------------- FILE SYSTEM -----------------

@app.post("/api/files/analysis")
async def api_file_analysis(req: schemas.FileAnalysisRequest):
    return await run_in_thread(file_service.get_directory_size_distribution, req.folder_path)

@app.post("/api/files/duplicates")
async def api_file_duplicates(req: schemas.FileAnalysisRequest):
    return await run_in_thread(file_service.find_duplicate_files, req.folder_path)

@app.post("/api/files/convert")
async def api_file_convert(image_path: str, target_format: str):
    msg = await run_in_thread(file_service.convert_image_format, image_path, target_format)
    return {"status": "success", "message": msg}

# ----------------- OS AUTOMATION -----------------

@app.post("/api/automate/app", response_model=schemas.AutomationResponse)
async def api_automate_app(req: schemas.AppLaunchRequest, db: Session = Depends(get_db)):
    start_time = time.time()
    try:
        msg = await run_in_thread(automation_service.launch_application, req.app_id)
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "LAUNCH_APP", msg, elapsed)
        return schemas.AutomationResponse(status="success", action="LAUNCH_APP", message=msg, execution_time_ms=elapsed)
    except Exception as e:
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "LAUNCH_APP", "App launch failed", elapsed, "error", str(e))
        return schemas.AutomationResponse(status="error", action="LAUNCH_APP", message="Launch failed", execution_time_ms=elapsed, error=str(e))

@app.post("/api/automate/power", response_model=schemas.AutomationResponse)
async def api_automate_power(req: schemas.CommandRequest, db: Session = Depends(get_db)):
    start_time = time.time()
    try:
        msg = await run_in_thread(automation_service.control_power_state, req.command)
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "POWER_CONTROL", msg, elapsed)
        return schemas.AutomationResponse(status="success", action="POWER_CONTROL", message=msg, execution_time_ms=elapsed)
    except Exception as e:
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "POWER_CONTROL", "Power control failed", elapsed, "error", str(e))
        return schemas.AutomationResponse(status="error", action="POWER_CONTROL", message="Power action failed", execution_time_ms=elapsed, error=str(e))

@app.post("/api/automate/folder", response_model=schemas.AutomationResponse)
async def api_automate_folder(req: schemas.FolderLaunchRequest, db: Session = Depends(get_db)):
    start_time = time.time()
    try:
        msg = await run_in_thread(automation_service.open_folder, req.folder_id)
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "OPEN_FOLDER", msg, elapsed)
        return schemas.AutomationResponse(status="success", action="OPEN_FOLDER", message=msg, execution_time_ms=elapsed)
    except Exception as e:
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "OPEN_FOLDER", "Folder navigation failed", elapsed, "error", str(e))
        return schemas.AutomationResponse(status="error", action="OPEN_FOLDER", message="Open folder failed", execution_time_ms=elapsed, error=str(e))

@app.post("/api/automate/screenshot", response_model=schemas.AutomationResponse)
async def api_automate_screenshot(db: Session = Depends(get_db)):
    start_time = time.time()
    try:
        msg = await run_in_thread(automation_service.capture_screenshot)
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "SCREENSHOT", msg, elapsed)
        return schemas.AutomationResponse(status="success", action="SCREENSHOT", message=msg, execution_time_ms=elapsed)
    except Exception as e:
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "SCREENSHOT", "Capture failed", elapsed, "error", str(e))
        return schemas.AutomationResponse(status="error", action="SCREENSHOT", message="Screenshot failed", execution_time_ms=elapsed, error=str(e))

@app.post("/api/automate/text", response_model=schemas.AutomationResponse)
async def api_automate_text(req: schemas.TextAutomationRequest, db: Session = Depends(get_db)):
    start_time = time.time()
    try:
        if req.action == "type":
            msg = await run_in_thread(automation_service.type_text, req.text)
            automation_service.record_macro_action("type", {"text": req.text})
        else:
            msg = await run_in_thread(automation_service.trigger_key_combination, req.keys)
            automation_service.record_macro_action("press", {"key": "+".join(req.keys)})
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "TEXT_AUTOMATION", msg, elapsed)
        return schemas.AutomationResponse(status="success", action="TEXT_AUTOMATION", message=msg, execution_time_ms=elapsed)
    except Exception as e:
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "TEXT_AUTOMATION", "Text/Keyboard execution failed", elapsed, "error", str(e))
        return schemas.AutomationResponse(status="error", action="TEXT_AUTOMATION", message="Automation action failed", execution_time_ms=elapsed, error=str(e))

@app.post("/api/automate/mouse", response_model=schemas.AutomationResponse)
async def api_automate_mouse(req: schemas.MouseAutomationRequest, db: Session = Depends(get_db)):
    start_time = time.time()
    try:
        msg = await run_in_thread(automation_service.execute_mouse_action, req.action, req.x, req.y, req.amount)
        if req.action in ["click", "double_click", "right_click"]:
            automation_service.record_macro_action("click", {"x": req.x, "y": req.y})
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "MOUSE_AUTOMATION", msg, elapsed)
        return schemas.AutomationResponse(status="success", action="MOUSE_AUTOMATION", message=msg, execution_time_ms=elapsed)
    except Exception as e:
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "MOUSE_AUTOMATION", "Mouse action failed", elapsed, "error", str(e))
        return schemas.AutomationResponse(status="error", action="MOUSE_AUTOMATION", message="Mouse execution failed", execution_time_ms=elapsed, error=str(e))

@app.post("/api/automate/media", response_model=schemas.AutomationResponse)
async def api_control_media(req: schemas.MediaControlRequest, db: Session = Depends(get_db)):
    start_time = time.time()
    try:
        msg = await run_in_thread(automation_service.control_media, req.action)
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "MEDIA_CONTROL", msg, elapsed)
        return schemas.AutomationResponse(status="success", action="MEDIA_CONTROL", message=msg, execution_time_ms=elapsed)
    except Exception as e:
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "MEDIA_CONTROL", "Media key trigger failed", elapsed, "error", str(e))
        return schemas.AutomationResponse(status="error", action="MEDIA_CONTROL", message="Media execution failed", execution_time_ms=elapsed, error=str(e))

@app.post("/api/automate/search", response_model=schemas.AutomationResponse)
async def api_web_search(req: schemas.SearchRequest, db: Session = Depends(get_db)):
    start_time = time.time()
    try:
        msg = await run_in_thread(automation_service.web_search, req.target, req.query)
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "WEB_SEARCH", msg, elapsed)
        return schemas.AutomationResponse(status="success", action="WEB_SEARCH", message=msg, execution_time_ms=elapsed)
    except Exception as e:
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "WEB_SEARCH", "Web search failed", elapsed, "error", str(e))
        return schemas.AutomationResponse(status="error", action="WEB_SEARCH", message="Web search execution failed", execution_time_ms=elapsed, error=str(e))

# ----------------- SECURITY CENTER -----------------

@app.post("/api/security/password")
def api_security_password(length: int = 16, specials: bool = True):
    pwd = security_service.generate_strong_password(length, specials)
    return {"password": pwd}

@app.post("/api/security/crypto")
def api_security_crypto(req: schemas.FileCryptRequest):
    msg = security_service.encrypt_decrypt_file_data(req.file_path, req.passphrase, req.decrypt)
    return {"status": "success", "message": msg}

@app.get("/api/security/scan")
async def api_security_scan(host: str = "127.0.0.1"):
    return await run_in_thread(security_service.scan_local_ports, host)

@app.get("/api/security/services")
async def api_security_services(limit: int = 20):
    return await run_in_thread(security_service.get_running_windows_services, limit)

@app.get("/api/security/defender")
async def api_security_defender():
    return await run_in_thread(security_service.check_defender_status)

# ----------------- DEVELOPER TOOLS -----------------

@app.post("/api/dev/run")
async def api_dev_run(req: schemas.CodeExecutionRequest):
    return await run_in_thread(dev_service.execute_sandboxed_code, req.language, req.code)

@app.post("/api/dev/format-json")
def api_dev_format_json(raw_json: str):
    return {"formatted": dev_service.format_json_string(raw_json)}

@app.post("/api/dev/base64")
def api_dev_base64(action: str, value: str):
    return {"result": dev_service.process_base64(action, value)}

@app.post("/api/dev/jwt")
def api_dev_jwt(token: str):
    return dev_service.parse_jwt_payload(token)

@app.get("/api/dev/docker")
async def api_dev_docker():
    return await run_in_thread(dev_service.get_docker_status)

# ----------------- WEB PLAYWRIGHT -----------------

@app.post("/api/web/capture")
async def api_web_capture(req: schemas.PlaywrightRequest):
    screenshot_name = "web_capture.png"
    desktop = os.path.join(os.path.expanduser("~"), "Desktop")
    out_path = os.path.join(desktop, screenshot_name) if req.screenshot else None
    return await run_in_thread(web_service.run_playwright_capture, req.url, out_path)

# ----------------- WINDOW & MACROS V3.0 -----------------

@app.post("/api/automate/window", response_model=schemas.AutomationResponse)
async def api_manage_window(req: schemas.WindowManageRequest, db: Session = Depends(get_db)):
    start_time = time.time()
    try:
        msg = await run_in_thread(automation_service.manage_window, req.window_title, req.action, req.x, req.y, req.width, req.height)
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "WINDOW_MANAGE", msg, elapsed)
        return schemas.AutomationResponse(status="success", action="WINDOW_MANAGE", message=msg, execution_time_ms=elapsed)
    except Exception as e:
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "WINDOW_MANAGE", "Window control failed", elapsed, "error", str(e))
        return schemas.AutomationResponse(status="error", action="WINDOW_MANAGE", message="Window action failed", execution_time_ms=elapsed, error=str(e))

@app.post("/api/automate/macro/start")
def api_macro_start():
    msg = automation_service.start_macro_recording()
    return {"status": "success", "message": msg}

@app.post("/api/automate/macro/stop")
def api_macro_stop():
    msg = automation_service.stop_macro_recording()
    return {"status": "success", "message": msg}

@app.post("/api/automate/macro/play", response_model=schemas.AutomationResponse)
async def api_macro_play(db: Session = Depends(get_db)):
    start_time = time.time()
    try:
        msg = await run_in_thread(automation_service.play_macro)
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "MACRO_PLAYBACK", msg, elapsed)
        return schemas.AutomationResponse(status="success", action="MACRO_PLAYBACK", message=msg, execution_time_ms=elapsed)
    except Exception as e:
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "MACRO_PLAYBACK", "Playback failed", elapsed, "error", str(e))
        return schemas.AutomationResponse(status="error", action="MACRO_PLAYBACK", message="Macro playback failed", execution_time_ms=elapsed, error=str(e))

# ----------------- PDF UTILITIES V3.0 -----------------

@app.post("/api/files/pdf-merge", response_model=schemas.AutomationResponse)
async def api_pdf_merge(req: schemas.PdfMergeRequest, db: Session = Depends(get_db)):
    start_time = time.time()
    try:
        msg = await run_in_thread(file_service.merge_pdfs, req.pdf_paths, req.output_filename)
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "PDF_MERGE", msg, elapsed)
        return schemas.AutomationResponse(status="success", action="PDF_MERGE", message=msg, execution_time_ms=elapsed)
    except Exception as e:
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "PDF_MERGE", "Merge failed", elapsed, "error", str(e))
        return schemas.AutomationResponse(status="error", action="PDF_MERGE", message="PDF merge failed", execution_time_ms=elapsed, error=str(e))

@app.post("/api/files/pdf-split", response_model=schemas.AutomationResponse)
async def api_pdf_split(req: schemas.PdfSplitRequest, db: Session = Depends(get_db)):
    start_time = time.time()
    try:
        msg = await run_in_thread(file_service.split_pdf, req.pdf_path, req.pages_list)
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "PDF_SPLIT", msg, elapsed)
        return schemas.AutomationResponse(status="success", action="PDF_SPLIT", message=msg, execution_time_ms=elapsed)
    except Exception as e:
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "PDF_SPLIT", "Split failed", elapsed, "error", str(e))
        return schemas.AutomationResponse(status="error", action="PDF_SPLIT", message="PDF split failed", execution_time_ms=elapsed, error=str(e))

# ----------------- VOICE LISTENER V3.0 -----------------

@app.post("/api/voice/listener/start")
def api_voice_listener_start():
    msg = voice_listener.listener_instance.start()
    return {"status": "success", "message": msg}

@app.post("/api/voice/listener/stop")
def api_voice_listener_stop():
    msg = voice_listener.listener_instance.stop()
    return {"status": "success", "message": msg}

@app.get("/api/voice/listener/status")
def api_voice_listener_status():
    return {"active": voice_listener.listener_instance.is_active}

# ----------------- EXTRA SERVICES V3.0 -----------------

@app.post("/api/extra/qr", response_model=schemas.AutomationResponse)
async def api_extra_qr(req: schemas.QrRequest, db: Session = Depends(get_db)):
    start_time = time.time()
    try:
        msg = await run_in_thread(extra_service.generate_qr_code, req.data, req.filename)
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "QR_GENERATE", msg, elapsed)
        return schemas.AutomationResponse(status="success", action="QR_GENERATE", message=msg, execution_time_ms=elapsed)
    except Exception as e:
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "QR_GENERATE", "QR failed", elapsed, "error", str(e))
        return schemas.AutomationResponse(status="error", action="QR_GENERATE", message="QR Generation failed", execution_time_ms=elapsed, error=str(e))

@app.post("/api/extra/translate")
def api_extra_translate(req: schemas.TranslateRequest):
    result = extra_service.translate_text(req.text, req.source_lang, req.target_lang)
    return {"translated": result}

@app.post("/api/extra/ocr", response_model=schemas.AutomationResponse)
async def api_extra_ocr(db: Session = Depends(get_db)):
    start_time = time.time()
    try:
        msg = await run_in_thread(extra_service.perform_screen_ocr)
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "SCREEN_OCR", msg, elapsed)
        return schemas.AutomationResponse(status="success", action="SCREEN_OCR", message=msg, execution_time_ms=elapsed)
    except Exception as e:
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "SCREEN_OCR", "OCR failed", elapsed, "error", str(e))
        return schemas.AutomationResponse(status="error", action="SCREEN_OCR", message="OCR execution failed", execution_time_ms=elapsed, error=str(e))

@app.get("/api/system/speedtest")
async def api_system_speedtest():
    return await run_in_thread(system_service.test_internet_speed)

# ----------------- PRODUCTIVITY & MEMORY -----------------

@app.get("/api/memory")
def get_memories(db: Session = Depends(get_db)):
    return db.query(db_models.MemoryFact).all()

@app.post("/api/memory")
def add_memory(req: schemas.MemoryRequest, db: Session = Depends(get_db)):
    fact = db_models.MemoryFact(key=req.key, value=req.value, category=req.category)
    db.merge(fact) # Merge updates existing keys if matching
    db.commit()
    return {"status": "success", "message": f"Saved fact: '{req.key}'"}

@app.get("/api/todo")
def get_todos(db: Session = Depends(get_db)):
    return db.query(db_models.TaskItem).all()

@app.post("/api/todo")
def add_todo(req: schemas.TodoRequest, db: Session = Depends(get_db)):
    todo = db_models.TaskItem(text=req.text, priority=req.priority, due_date=req.due_date)
    db.add(todo)
    db.commit()
    return {"status": "success", "todo_id": todo.id}

@app.post("/api/todo/toggle/{todo_id}")
def toggle_todo(todo_id: int, db: Session = Depends(get_db)):
    todo = db.query(db_models.TaskItem).filter_by(id=todo_id).first()
    if not todo:
        raise HTTPException(status_code=404, detail="Task not found")
    todo.done = not todo.done
    db.commit()
    return {"status": "success", "done": todo.done}

@app.get("/api/history")
def get_history(db: Session = Depends(get_db), limit: int = 15):
    return db.query(db_models.AuditRecord).order_by(db_models.AuditRecord.timestamp.desc()).limit(limit).all()

# ----------------- NLP COMMAND FALLBACK -----------------

@app.post("/api/command", response_model=schemas.AutomationResponse)
async def handle_nlp_command(req: schemas.CommandRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    start_time = time.time()
    cmd = req.command.lower().strip()
    
    action = "NLP_FALLBACK"
    msg = ""
    error = None
    
    try:
        # Chrome launch
        if "open chrome" in cmd or "open browser" in cmd:
            action = "LAUNCH_APP"
            msg = await run_in_thread(automation_service.launch_application, "chrome")
        # Calc launch
        elif "open calculator" in cmd or "calculator" in cmd:
            action = "LAUNCH_APP"
            msg = await run_in_thread(automation_service.launch_application, "calculator")
        # Notepad launch
        elif "open notepad" in cmd:
            action = "LAUNCH_APP"
            msg = await run_in_thread(automation_service.launch_application, "notepad")
        # File explorer launch
        elif "open explorer" in cmd or "open files" in cmd:
            action = "LAUNCH_APP"
            msg = await run_in_thread(automation_service.launch_application, "file_explorer")
        # Paint launch
        elif "open paint" in cmd or "paint" in cmd:
            action = "LAUNCH_APP"
            msg = await run_in_thread(automation_service.launch_application, "paint")
        # VS Code launch
        elif "open vs code" in cmd or "vscode" in cmd:
            action = "LAUNCH_APP"
            msg = await run_in_thread(automation_service.launch_application, "vscode")
        # Command Prompt launch
        elif "open cmd" in cmd or "command prompt" in cmd:
            action = "LAUNCH_APP"
            msg = await run_in_thread(automation_service.launch_application, "cmd")
        # Task manager launch
        elif "open task manager" in cmd or "task manager" in cmd:
            action = "LAUNCH_APP"
            msg = await run_in_thread(automation_service.launch_application, "task_manager")
        # Special Folder Directories
        elif "open downloads" in cmd:
            action = "OPEN_FOLDER"
            msg = await run_in_thread(automation_service.open_folder, "downloads")
        elif "open documents" in cmd:
            action = "OPEN_FOLDER"
            msg = await run_in_thread(automation_service.open_folder, "documents")
        elif "open desktop" in cmd:
            action = "OPEN_FOLDER"
            msg = await run_in_thread(automation_service.open_folder, "desktop")
        # Screenshot
        elif "take screenshot" in cmd or "screenshot" in cmd:
            action = "SCREENSHOT"
            msg = await run_in_thread(automation_service.capture_screenshot)
        # Lock PC
        elif "lock pc" in cmd or "lock screen" in cmd:
            action = "POWER_CONTROL"
            msg = await run_in_thread(automation_service.control_power_state, "lock")
        # Sleep PC
        elif "sleep" in cmd:
            action = "POWER_CONTROL"
            msg = await run_in_thread(automation_service.control_power_state, "sleep")
        # Volume Up
        elif "volume up" in cmd:
            action = "MEDIA_CONTROL"
            msg = await run_in_thread(automation_service.control_media, "volume_up")
        elif "volume down" in cmd:
            action = "MEDIA_CONTROL"
            msg = await run_in_thread(automation_service.control_media, "volume_down")
        elif "mute" in cmd:
            action = "MEDIA_CONTROL"
            msg = await run_in_thread(automation_service.control_media, "mute")
        # Media tracks keys
        elif "play music" in cmd or "pause" in cmd:
            action = "MEDIA_CONTROL"
            msg = await run_in_thread(automation_service.control_media, "play_pause")
        elif "next song" in cmd or "skip track" in cmd:
            action = "MEDIA_CONTROL"
            msg = await run_in_thread(automation_service.control_media, "next")
        elif "prev" in cmd or "previous" in cmd:
            action = "MEDIA_CONTROL"
            msg = await run_in_thread(automation_service.control_media, "prev")
        # Live System stats & Telemetry
        elif "weather" in cmd or "temperature" in cmd:
            action = "INFO_SERVICES"
            data = await run_in_thread(system_service.get_weather)
            msg = f"Weather forecast for {data['location']}: Current temperature is {data['temperature']}°C with wind speeds of {data['windspeed']} km/h."
        elif "location" in cmd or "where am i" in cmd:
            action = "INFO_SERVICES"
            data = await run_in_thread(system_service.get_geolocation)
            msg = f"Geolocation resolved: {data['city']}, {data['region']}, {data['country']}."
        elif "battery" in cmd:
            action = "TELEMETRY"
            stats = await run_in_thread(system_service.get_system_diagnostics)
            plugged = "charging" if stats["battery_plugged"] else "unplugged"
            msg = f"Your battery is at {stats['battery_percent']}% and is currently {plugged}."
        elif "cpu" in cmd or "processor usage" in cmd:
            action = "TELEMETRY"
            stats = await run_in_thread(system_service.get_system_diagnostics)
            msg = f"Current CPU utilization is {stats['cpu_percent']}%."
        elif "ram" in cmd or "memory usage" in cmd:
            action = "TELEMETRY"
            stats = await run_in_thread(system_service.get_system_diagnostics)
            msg = f"System RAM utilization is {stats['memory']['percent']}% ({stats['memory']['used']} GB used of {stats['memory']['total']} GB)."
        elif "internet speed" in cmd or "speedtest" in cmd:
            action = "TELEMETRY"
            stats = await run_in_thread(system_service.test_internet_speed)
            msg = f"Network download speed test completed: {stats['download_mbps']} Mbps."
        elif "time" in cmd:
            action = "INFO_SERVICES"
            msg = f"The current system time is {time.strftime('%I:%M %p')}."
        elif "date" in cmd or "day" in cmd:
            action = "INFO_SERVICES"
            msg = f"Today is {time.strftime('%A, %B %d, %Y')}."
        # Window controls
        elif "minimize" in cmd or "maximize" in cmd or "close window" in cmd:
            action = "WINDOW_MANAGE"
            sub_action = "minimize" if "minimize" in cmd else ("maximize" if "maximize" in cmd else "close")
            words = cmd.split()
            title = words[-1] if len(words) > 1 else ""
            msg = await run_in_thread(automation_service.manage_window, title, sub_action)
        # Macro operations
        elif "start recording" in cmd or "record macro" in cmd:
            action = "MACRO_RECORD"
            msg = automation_service.start_macro_recording()
        elif "stop recording" in cmd or "stop macro" in cmd:
            action = "MACRO_RECORD"
            msg = automation_service.stop_macro_recording()
        elif "play macro" in cmd or "run macro" in cmd:
            action = "MACRO_PLAYBACK"
            msg = await run_in_thread(automation_service.play_macro)
        # Web Search
        elif cmd.startswith("search "):
            action = "WEB_SEARCH"
            parts = cmd[7:].split(" for ")
            target = "google"
            query = parts[0]
            if len(parts) > 1:
                target = parts[0].strip()
                query = parts[1].strip()
            msg = await run_in_thread(automation_service.web_search, target, query)
        # Screen OCR Read
        elif "read screen" in cmd or "scan screen" in cmd or "ocr" in cmd:
            action = "SCREEN_OCR"
            msg = await run_in_thread(extra_service.perform_screen_ocr)
        # Translate Language
        elif cmd.startswith("translate "):
            action = "TRANSLATE"
            parts = cmd[10:].split(" to ")
            text = parts[0].strip()
            target_lang = "es"
            if len(parts) > 1:
                target_lang = parts[1].strip()
                lang_map = {"spanish": "es", "french": "fr", "german": "de", "italian": "it", "hindi": "hi"}
                target_lang = lang_map.get(target_lang, target_lang[:2])
            msg = extra_service.translate_text(text, "en", target_lang)
        # System status queries
        elif "system status" in cmd or "how are you" in cmd:
            action = "TELEMETRY"
            stats = await run_in_thread(system_service.get_system_diagnostics)
            msg = f"CPU Load is {stats['cpu_percent']}%, and local Memory allocation is {stats['memory']['percent']}% usage."
        else:
            # Route unrecognized queries to generative AI chat completions
            action = "AI_ASSISTANT"
            messages = [{"role": "user", "content": req.command}]
            msg = await run_in_thread(ai_service.chat_complete, messages, "gemini", None)
            
        background_tasks.add_task(voice_service.tts_speak, msg)
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, action, msg, elapsed)
        
        return schemas.AutomationResponse(
            status="success",
            action=action,
            message=msg,
            execution_time_ms=elapsed
        )
    except Exception as e:
        elapsed = (time.time() - start_time) * 1000
        log_audit_record(db, "NLP_FALLBACK", "NLP command execution failed", elapsed, "error", str(e))
        return schemas.AutomationResponse(
            status="error",
            action=action,
            message="Natural language directive failed.",
            execution_time_ms=elapsed,
            error=str(e)
        )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
