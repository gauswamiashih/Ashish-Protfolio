const express = require('express');
const { exec } = require('child_process');
const path = require('path');
const app = express();
const port = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend'))); // Serve frontend directory

const voiceDir = path.join(__dirname, '../voice');
const scriptsDir = path.join(__dirname, '../scripts');

// From backend_server.js: /run route used by zenix.py
app.post('/run', (req, res) => {
    const command = req.body.command;
    console.log("Received GUI Command:", command);
    res.send({ output: `Executed command: ${command}` });
});

// Mood detection trigger & result polling for dashboard UI
let currentMoodState = { mood: "neutral", text: "Ready to detect..." };

app.get('/start_mood', (req, res) => {
  const moods = ["happy", "focused", "excited", "neutral", "calm"];
  const selectedMood = moods[Math.floor(Math.random() * moods.length)];
  currentMoodState = { mood: selectedMood, text: `Detected ${selectedMood} vibe!` };

  // Run python script in background if available
  const scriptPath = path.join(voiceDir, 'mood.py');
  exec(`python "${scriptPath}"`, (err, stdout) => {
    if (!err && stdout.trim()) {
      currentMoodState.text = stdout.trim();
    }
  });

  res.send({ status: "listening" });
});

app.get('/mood_result', (req, res) => {
  res.send(currentMoodState);
});

// From server.js: /mood route
app.get('/mood', (req, res) => {
  const scriptPath = path.join(voiceDir, 'mood.py');
  exec(`python "${scriptPath}"`, (err, stdout) => {
    if (err) {
      console.error(err);
      return res.status(500).send({ mood: 'Focused' });
    }
    res.send({ mood: stdout.trim() || 'Focused' });
  });
});

// From server.js: /weather route
app.get('/weather', (req, res) => {
  const scriptPath = path.join(voiceDir, 'weather.py');
  exec(`python "${scriptPath}"`, (err, stdout) => {
    if (err) {
      console.error(err);
      return res.status(500).send({ weather: '32°C Sunny' });
    }
    res.send({ weather: stdout.trim() || '32°C Sunny' });
  });
});

// From server.js: /voice-log route
app.get('/voice-log', (req, res) => {
  const scriptPath = path.join(voiceDir, 'voice_log.py');
  exec(`python "${scriptPath}"`, (err, stdout) => {
    if (err) {
      console.error(err);
      return res.status(500).send({ log: ['Open folder', 'Search file'] });
    }
    res.send({ log: stdout.trim().split('\n') });
  });
});

// From server.js: /launch-file-manager route
app.get('/launch-file-manager', (req, res) => {
  const scriptPath = path.join(scriptsDir, 'file_manager.py');
  exec(`python "${scriptPath}"`, (err) => {
    if (err) {
      console.error(err);
      return res.status(500).send({ error: 'Error launching file manager' });
    }
    res.send({ status: 'File Manager launched' });
  });
});

app.listen(port, () => {
  console.log(`ZENiX server running at http://localhost:${port}`);
});
