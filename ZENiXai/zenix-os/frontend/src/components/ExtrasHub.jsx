import React, { useState } from 'react';
import { Eye, Languages, QrCode, Scan } from 'lucide-react';

export default function ExtrasHub() {
  const [activeSubTab, setActiveSubTab] = useState('ocr');

  // Screen OCR states
  const [ocrText, setOcrText] = useState('');
  const [ocrLoading, setOcrLoading] = useState(false);

  // Translation states
  const [transText, setTransText] = useState('Hello, my friend. Welcome to ZENiX AI operating system.');
  const [transLang, setTransLang] = useState('es');
  const [translatedText, setTranslatedText] = useState('');
  const [transLoading, setTransLoading] = useState(false);

  // QR Code states
  const [qrData, setQrData] = useState('https://github.com/gauswamiashih/gauswami');
  const [qrFilename, setQrFilename] = useState('zenix_github_qr.png');
  const [qrOutput, setQrOutput] = useState('');
  const [qrLoading, setQrLoading] = useState(false);

  const handlePerformOcr = async () => {
    setOcrLoading(true);
    setOcrText("Grabbing active screen frame and processing OCR scanner...");
    try {
      const response = await fetch('http://localhost:8000/api/extra/ocr', {
        method: 'POST'
      });
      const data = await response.json();
      if (data.status === 'success') {
        setOcrText(data.message);
      } else {
        setOcrText(`OCR parsing failed: ${data.error}`);
      }
    } catch (e) {
      setOcrText("OCR Service offline.");
    }
    setOcrLoading(false);
  };

  const handleTranslate = async () => {
    setTransLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/extra/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: transText, target_lang: transLang })
      });
      const data = await response.json();
      setTranslatedText(data.translated);
    } catch (e) {
      setTranslatedText("Translation request failed.");
    }
    setTransLoading(false);
  };

  const handleGenerateQr = async () => {
    setQrLoading(true);
    setQrOutput("Generating QR document...");
    try {
      const response = await fetch('http://localhost:8000/api/extra/qr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: qrData, filename: qrFilename })
      });
      const data = await response.json();
      setQrOutput(data.message || data.error);
    } catch (e) {
      setQrOutput("QR generator service failed.");
    }
    setQrLoading(false);
  };

  return (
    <div className="glass-panel p-6 flex flex-col gap-4 h-full">
      <div className="flex justify-between items-center border-b border-jarvis-cyan/35 pb-2">
        <h2 className="tracking-widest text-sm flex items-center gap-2">
          <Scan size={16} /> EXTENDED UTILITIES
        </h2>
        <div className="flex gap-2">
          {['ocr', 'translate', 'qrcode'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveSubTab(tab)}
              className={`p-1.5 border text-xs font-mono rounded uppercase ${
                activeSubTab === tab ? 'border-jarvis-cyan bg-jarvis-cyan/15 text-jarvis-cyan' : 'border-jarvis-cyan/25 text-jarvis-cyan/60 hover:text-jarvis-cyan'
              }`}
            >
              {tab === 'ocr' ? 'Screen OCR' : tab === 'translate' ? 'Translator' : 'QR Maker'}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-1">
        {/* Screen OCR Scanner */}
        {activeSubTab === 'ocr' && (
          <div className="flex flex-col gap-4 h-full">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-mono text-jarvis-cyan/60">SCAN TEXT FROM CURRENT DESKTOP SCREEN</span>
              <button
                onClick={handlePerformOcr}
                disabled={ocrLoading}
                className="px-5 py-2 border border-jarvis-cyan bg-jarvis-cyan/15 hover:bg-jarvis-cyan/35 text-xs font-mono uppercase rounded transition-all"
              >
                {ocrLoading ? 'SCANNING SCREEN...' : 'CAPTURE & OCR'}
              </button>
            </div>
            <textarea
              readOnly
              value={ocrText}
              placeholder="OCR extracted text output will appear here..."
              rows={8}
              className="flex-1 bg-black/60 border border-jarvis-cyan/20 p-3 text-xs text-white outline-none rounded font-mono resize-none leading-relaxed"
            />
          </div>
        )}

        {/* Translation Console */}
        {activeSubTab === 'translate' && (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-jarvis-cyan/60">SOURCE PHRASE (ENGLISH)</label>
              <textarea
                value={transText}
                onChange={(e) => setTransText(e.target.value)}
                rows={3}
                className="bg-jarvis-dark border border-jarvis-cyan/30 p-2.5 text-xs text-white outline-none focus:border-jarvis-cyan rounded font-mono resize-none"
              />
            </div>

            <div className="flex justify-between items-center">
              <label className="text-[10px] font-mono text-jarvis-cyan/60">TARGET TRANSLATE LANGUAGE</label>
              <select
                value={transLang}
                onChange={(e) => setTransLang(e.target.value)}
                className="bg-jarvis-dark border border-jarvis-cyan/30 px-2 py-1 text-xs text-jarvis-cyan outline-none rounded font-mono"
              >
                <option value="es">Spanish (es)</option>
                <option value="fr">French (fr)</option>
                <option value="de">German (de)</option>
                <option value="it">Italian (it)</option>
                <option value="hi">Hindi (hi)</option>
              </select>
            </div>

            <button
              onClick={handleTranslate}
              disabled={transLoading}
              className="py-2.5 border border-jarvis-cyan bg-jarvis-cyan/20 hover:bg-jarvis-cyan/35 text-xs font-mono uppercase font-bold transition-all"
            >
              {transLoading ? 'TRANSLATING...' : 'TRANSLATE PHRASE'}
            </button>

            {translatedText && (
              <div className="mt-2 flex flex-col gap-1 border-t border-jarvis-cyan/15 pt-2">
                <span className="text-[10px] font-mono text-jarvis-cyan/60">TRANSLATION RESULT:</span>
                <p className="text-xs font-mono text-green-400 leading-relaxed bg-black/40 p-2.5 border border-jarvis-cyan/10 rounded">{translatedText}</p>
              </div>
            )}
          </div>
        )}

        {/* QR Code Maker */}
        {activeSubTab === 'qrcode' && (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-jarvis-cyan/60">DATA OR URL LINK</label>
              <input
                type="text"
                value={qrData}
                onChange={(e) => setQrData(e.target.value)}
                className="bg-jarvis-dark border border-jarvis-cyan/30 px-3 py-2 text-xs text-jarvis-cyan outline-none focus:border-jarvis-cyan rounded font-mono"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-jarvis-cyan/60">DESKTOP EXPORT FILENAME</label>
              <input
                type="text"
                value={qrFilename}
                onChange={(e) => setQrFilename(e.target.value)}
                className="bg-jarvis-dark border border-jarvis-cyan/30 px-3 py-2 text-xs text-jarvis-cyan outline-none focus:border-jarvis-cyan rounded font-mono"
              />
            </div>
            <button
              onClick={handleGenerateQr}
              disabled={qrLoading}
              className="py-2.5 border border-jarvis-cyan bg-jarvis-cyan/20 hover:bg-jarvis-cyan/35 text-xs font-mono uppercase font-bold transition-all"
            >
              {qrLoading ? 'CREATING QR...' : 'GENERATE QR IMAGE'}
            </button>
            {qrOutput && (
              <p className="text-xs font-mono text-green-400 mt-1 break-words">{qrOutput}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
