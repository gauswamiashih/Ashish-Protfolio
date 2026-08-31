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
