from pydantic import BaseModel, Field
from typing import Dict, Any, List, Optional

class CommandRequest(BaseModel):
    command: str = Field(..., description="The natural language or preset system command")

class AutomationResponse(BaseModel):
    status: str = Field(..., description="Result status: success or error")
    action: str = Field(..., description="Action category executed")
    message: str = Field(..., description="Detailed response message describing execution result")
    execution_time_ms: float = Field(..., description="Time taken to execute the automation command in milliseconds")
    data: Optional[Dict[str, Any]] = Field(None, description="Optional payload returned by the command execution")
    error: Optional[str] = Field(None, description="Optional error description in case of failure")

class AppLaunchRequest(BaseModel):
    app_id: str = Field(..., description="Unique identifier for the system app to launch")

class FolderLaunchRequest(BaseModel):
    folder_id: str = Field(..., description="Unique identifier for the special folder to open")

class SearchRequest(BaseModel):
    target: str = Field(..., description="Search engine/site: google, youtube, chatgpt, github")
    query: str = Field(..., description="Query search term")

class TextAutomationRequest(BaseModel):
    action: str = Field(..., description="Text action: type, key_press, hotkey")
    text: Optional[str] = Field(None, description="Text string to type")
    keys: Optional[List[str]] = Field(None, description="Key combinations (e.g. ['ctrl', 'a'])")

class MouseAutomationRequest(BaseModel):
    action: str = Field(..., description="Mouse action: click, double_click, right_click, move, scroll")
    x: Optional[int] = Field(None, description="X coordinate parameter")
    y: Optional[int] = Field(None, description="Y coordinate parameter")
    amount: Optional[int] = Field(None, description="Scroll amount parameter")

class MediaControlRequest(BaseModel):
    action: str = Field(..., description="Media key: volume_up, volume_down, mute, play_pause, next, prev")

class SpeakRequest(BaseModel):
    text: str = Field(..., description="Text payload to generate TTS audio for")

class MemoryRequest(BaseModel):
    key: str = Field(..., description="Memory key identifier")
    value: str = Field(..., description="Fact value to remember")
    category: Optional[str] = Field("general", description="Memory classification category")

class TodoRequest(BaseModel):
    text: str = Field(..., description="Productivity task content")
    priority: Optional[str] = Field("medium", description="Priority level: high, medium, low")
    due_date: Optional[str] = Field(None, description="Due date string")

class CodeExecutionRequest(BaseModel):
    language: str = Field(..., description="Target execution script runner: python, javascript")
    code: str = Field(..., description="Raw script source content")

class FileCryptRequest(BaseModel):
    file_path: str = Field(..., description="Absolute path of the target document")
    passphrase: str = Field(..., description="Cipher key phrase")
    decrypt: Optional[bool] = Field(False, description="Flag indicating decryption instead of encryption")

class FileAnalysisRequest(BaseModel):
    folder_path: str = Field(..., description="Folder directory path to query")

class PlaywrightRequest(BaseModel):
    url: str = Field(..., description="Web URL to query")
    screenshot: Optional[bool] = Field(False, description="Whether to capture page screenshot")

class ChatMessage(BaseModel):
    role: str = Field(..., description="Message author role: user, assistant")
    content: str = Field(..., description="Message string")

class AiChatRequest(BaseModel):
    messages: List[ChatMessage] = Field(..., description="Conversation history payload")
    provider: Optional[str] = Field("gemini", description="Selected model provider: gemini, openai, ollama")
    system_prompt: Optional[str] = Field(None, description="Custom system personality context")

class MemoryStats(BaseModel):
    total: float
    used: float
    percent: float

class DiskStats(BaseModel):
    total: float
    used: float
    free: float
    percent: float

class SystemStatsResponse(BaseModel):
    cpu_percent: float
    memory: MemoryStats
    disk: DiskStats
    battery_percent: Optional[float]
    battery_plugged: Optional[bool]
    hostname: str
    local_ip: str
    os_name: str
    internet_connected: bool

class WindowManageRequest(BaseModel):
    window_title: str = Field(..., description="Target process window name or partial title matching query")
    action: str = Field(..., description="Action: minimize, maximize, restore, close, focus, move, resize")
    x: Optional[int] = Field(None, description="Coordinate X position")
    y: Optional[int] = Field(None, description="Coordinate Y position")
    width: Optional[int] = Field(None, description="Target window width dimension")
    height: Optional[int] = Field(None, description="Target window height dimension")

class PdfMergeRequest(BaseModel):
    pdf_paths: List[str] = Field(..., description="List of absolute file paths to PDF documents")
    output_filename: Optional[str] = Field("merged.pdf", description="Output filename for merged document")

class PdfSplitRequest(BaseModel):
    pdf_path: str = Field(..., description="Absolute path to input PDF file")
    pages_list: List[List[int]] = Field(..., description="List of pairs defining start and end page indices: e.g. [[0, 2], [3, 5]]")

class TranslateRequest(BaseModel):
    text: str = Field(..., description="Text source string to translate")
    source_lang: Optional[str] = Field("en", description="Source language abbreviation")
    target_lang: Optional[str] = Field("es", description="Target language abbreviation")

class QrRequest(BaseModel):
    data: str = Field(..., description="Text or link data to encode in QR code")
    filename: Optional[str] = Field("zenix_qr.png", description="Target filename on Desktop")
