from sqlalchemy import Column, Integer, String, Boolean, Float, DateTime
from datetime import datetime
from .connection import Base

class MessageLog(Base):
    __tablename__ = "message_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    role = Column(String(50), nullable=False)
    content = Column(String, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)

class MemoryFact(Base):
    __tablename__ = "memory_facts"
    
    id = Column(Integer, primary_key=True, index=True)
    key = Column(String(255), unique=True, index=True, nullable=False)
    value = Column(String, nullable=False)
    category = Column(String(100), default="general")
    created_at = Column(DateTime, default=datetime.utcnow)

class TaskItem(Base):
    __tablename__ = "task_items"
    
    id = Column(Integer, primary_key=True, index=True)
    text = Column(String, nullable=False)
    done = Column(Boolean, default=False)
    priority = Column(String(50), default="medium")
    due_date = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class PluginState(Base):
    __tablename__ = "plugin_states"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), unique=True, index=True, nullable=False)
    enabled = Column(Boolean, default=False)
    path = Column(String, nullable=True)
    description = Column(String, nullable=True)

class AuditRecord(Base):
    __tablename__ = "audit_records"
    
    id = Column(Integer, primary_key=True, index=True)
    action = Column(String(255), nullable=False)
    message = Column(String, nullable=False)
    execution_time_ms = Column(Float, default=0.0)
    status = Column(String(50), default="success")
    error = Column(String, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
