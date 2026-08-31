import React, { useState, useEffect } from 'react';
import { ClipboardList, Play, Pause, RotateCcw, StickyNote, Plus, Check } from 'lucide-react';

export default function ProductivityHub() {
  const [activeSubTab, setActiveSubTab] = useState('todo');

  // Todo states
  const [todos, setTodos] = useState([]);
  const [todoInput, setTodoInput] = useState('');
  const [todoPriority, setTodoPriority] = useState('medium');

  // Sticky state
  const [noteContent, setNoteContent] = useState('Workspace Sticky note. Type anything to hold local details...');

  // Pomodoro states
  const [timeLeft, setTimeLeft] = useState(1500); // 25 min default
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerIntervalId, setTimerIntervalId] = useState(null);

  // Fetch todos on mount
  const fetchTodos = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/todo');
      const data = await response.json();
      setTodos(data);
    } catch (e) {
      console.warn("Todo endpoint offline", e);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!todoInput.trim()) return;
    try {
      const response = await fetch('http://localhost:8000/api/todo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: todoInput, priority: todoPriority })
      });
      if (response.ok) {
        setTodoInput('');
        fetchTodos();
      }
    } catch (e) {
      console.warn("Failed to save todo:", e);
    }
  };

  const handleToggleTodo = async (id) => {
    try {
      const response = await fetch(`http://localhost:8000/api/todo/toggle/${id}`, {
        method: 'POST'
      });
      if (response.ok) {
        fetchTodos();
      }
    } catch (e) {
      console.warn("Failed to toggle todo:", e);
    }
  };

  // Pomodoro timer logic
  useEffect(() => {
    if (timerRunning) {
      const id = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setTimerRunning(false);
            clearInterval(id);
            alert("Focus session complete! Time to rest.");
            return 1500;
          }
          return prev - 1;
        });
      }, 1000);
      setTimerIntervalId(id);
      return () => clearInterval(id);
    } else {
      if (timerIntervalId) {
        clearInterval(timerIntervalId);
      }
    }
  }, [timerRunning]);

  const handleTimerReset = () => {
    setTimerRunning(false);
    setTimeLeft(1500);
  };

  const formatTime = (seconds) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="glass-panel p-6 flex flex-col gap-4 h-full">
      <div className="flex justify-between items-center border-b border-jarvis-cyan/35 pb-2">
        <h2 className="tracking-widest text-sm flex items-center gap-2">
          <ClipboardList size={16} /> PRODUCTIVITY HUB
        </h2>
        <div className="flex gap-2">
          {['todo', 'sticky', 'pomodoro'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveSubTab(tab)}
              className={`p-1.5 border text-xs font-mono rounded uppercase ${
                activeSubTab === tab ? 'border-jarvis-cyan bg-jarvis-cyan/15 text-jarvis-cyan' : 'border-jarvis-cyan/25 text-jarvis-cyan/60 hover:text-jarvis-cyan'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-1">
        {/* Todo List */}
        {activeSubTab === 'todo' && (
          <div className="flex flex-col gap-3 h-full">
            <form onSubmit={handleAddTodo} className="flex gap-2">
              <input
                type="text"
                placeholder="Enter task text..."
                value={todoInput}
                onChange={(e) => setTodoInput(e.target.value)}
                className="flex-1 bg-jarvis-dark border border-jarvis-cyan/30 px-3 py-1.5 text-xs text-jarvis-cyan outline-none focus:border-jarvis-cyan rounded font-mono"
              />
              <select
                value={todoPriority}
                onChange={(e) => setTodoPriority(e.target.value)}
                className="bg-jarvis-dark border border-jarvis-cyan/30 px-2 text-xs text-jarvis-cyan outline-none rounded font-mono"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
              <button type="submit" className="p-2 border border-jarvis-cyan bg-jarvis-cyan/15 text-jarvis-cyan hover:bg-jarvis-cyan/35 rounded font-mono">
                <Plus size={14}/>
              </button>
            </form>

            <div className="flex-1 flex flex-col gap-2 overflow-y-auto max-h-[220px]">
              {todos.length === 0 ? (
                <p className="text-xs font-mono text-jarvis-cyan/35 text-center mt-6">Task board currently clear.</p>
              ) : (
                todos.map(todo => (
                  <div 
                    key={todo.id} 
                    onClick={() => handleToggleTodo(todo.id)}
                    className={`p-2 border rounded font-mono text-xs flex justify-between items-center cursor-pointer select-none transition-all ${
                      todo.done ? 'border-jarvis-cyan/10 bg-jarvis-cyan/5 opacity-50' : 'border-jarvis-cyan/25 bg-jarvis-dark hover:bg-jarvis-cyan/5'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <div className={`w-3.5 h-3.5 border border-jarvis-cyan flex items-center justify-center rounded ${todo.done ? 'bg-jarvis-cyan text-black' : ''}`}>
                        {todo.done && <Check size={10}/>}
                      </div>
                      <span className={`text-white truncate ${todo.done ? 'line-through text-jarvis-cyan/40' : ''}`}>{todo.text}</span>
                    </div>
                    <span className={`text-[9px] px-1 border font-bold uppercase ${
                      todo.priority === 'high' ? 'border-red-500/50 text-red-400' : todo.priority === 'low' ? 'border-jarvis-cyan/30 text-jarvis-cyan/60' : 'border-orange-500/40 text-orange-400'
                    }`}>
                      {todo.priority}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Sticky Note */}
        {activeSubTab === 'sticky' && (
          <div className="flex flex-col gap-2 h-full">
            <textarea
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              rows={8}
              className="flex-1 bg-yellow-500/5 border border-yellow-500/30 p-3 text-xs text-yellow-400 outline-none focus:border-yellow-400 rounded font-mono resize-none leading-relaxed"
            />
          </div>
        )}

        {/* Pomodoro Timer */}
        {activeSubTab === 'pomodoro' && (
          <div className="flex flex-col items-center justify-center gap-6 py-4">
            <div className="text-4xl font-mono tracking-widest text-white shadow-[0_0_20px_rgba(0,245,255,0.15)] px-6 py-4 border border-jarvis-cyan/20 rounded-full bg-jarvis-dark">
              {formatTime(timeLeft)}
            </div>
            <div className="flex gap-4">
              <button 
                onClick={() => setTimerRunning(!timerRunning)}
                className={`flex items-center gap-1.5 px-6 py-2 border rounded font-mono text-xs uppercase transition-all ${
                  timerRunning ? 'border-orange-500 bg-orange-500/15 text-orange-400' : 'border-jarvis-cyan bg-jarvis-cyan/20 text-jarvis-cyan hover:bg-jarvis-cyan/40'
                }`}
              >
                {timerRunning ? <Pause size={14}/> : <Play size={14}/>}
                {timerRunning ? 'PAUSE' : 'START FOCUS'}
              </button>
              <button 
                onClick={handleTimerReset}
                className="flex items-center gap-1.5 px-4 py-2 border border-jarvis-cyan/30 bg-jarvis-cyan/5 hover:bg-jarvis-cyan/15 text-jarvis-cyan text-xs font-mono uppercase rounded"
              >
                <RotateCcw size={14}/>
                RESET
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
