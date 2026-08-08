import React, { useState, useRef } from 'react';
import { Sparkles, Mic, MicOff, Copy, Check, Wand2, RefreshCw, X } from 'lucide-react';
import { Button } from './ui/button';

interface AIPromptStudioProps {
  isOpen: boolean;
  onClose: () => void;
  onCopy: (text: string) => void;
}

export const AIPromptStudio: React.FC<AIPromptStudioProps> = ({
  isOpen,
  onClose,
  onCopy,
}) => {
  const [topic, setTopic] = useState('');
  const [style, setStyle] = useState('Hyperrealistic Cinematic');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Audio Recording state
  const [isRecording, setIsRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    try {
      setLoading(true);
      const response = await fetch('/api/gemini/generate-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, style, mediaType }),
      });
      const data = await response.json();
      if (data.prompt) {
        setGeneratedPrompt(data.prompt);
      }
    } catch (e) {
      console.error('Failed to generate prompt:', e);
    } finally {
      setLoading(false);
    }
  };

  // Start Mic Recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = reader.result as string;
          sendAudioForTranscription(base64Audio);
        };

        // Stop all audio tracks
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Microphone access error:', err);
      alert('Mikrofon ruxsati zarur (Microphone permission required)');
    }
  };

  // Stop Mic Recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // Send audio base64 to server endpoint using gemini-3.5-flash model
  const sendAudioForTranscription = async (base64Audio: string) => {
    try {
      setTranscribing(true);
      const response = await fetch('/api/gemini/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64: base64Audio,
          mimeType: 'audio/webm',
        }),
      });
      const data = await response.json();
      if (data.transcription) {
        setGeneratedPrompt(data.transcription);
        setTopic(data.transcription);
      }
    } catch (e) {
      console.error('Transcription error:', e);
    } finally {
      setTranscribing(false);
    }
  };

  const handleCopy = () => {
    onCopy(generatedPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#443832]/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-[#5A473F] text-[#E7E1D3] rounded-[28px] border border-[#8A7468]/50 shadow-2xl overflow-hidden p-6 sm:p-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#8A7468]/30">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-full bg-[#C9A24B]/20 text-[#C9A24B] gold-glow">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-lg sm:text-xl text-[#E7E1D3]">
                AI Prompt & Speech Studio
              </h2>
              <p className="text-xs text-[#E7E1D3]/70">
                Gemini AI bilan ovozli yoki matnli professional prompt yarating
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#E7E1D3]/15 text-[#E7E1D3] transition-colors cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form Body */}
        <div className="mt-6 flex flex-col gap-5">
          {/* Audio Mic Transcriber Section */}
          <div className="p-4 rounded-2xl bg-[#443832]/60 border border-[#8A7468]/40 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={isRecording ? stopRecording : startRecording}
                className={`p-3.5 rounded-full font-bold transition-all duration-300 cursor-pointer shadow-lg ${
                  isRecording
                    ? 'bg-[#B36B4A] text-white animate-pulse shadow-[0_0_20px_rgba(179,107,74,0.6)]'
                    : 'bg-[#C9A24B] text-[#443832] hover:bg-[#E6C36E] gold-glow'
                }`}
              >
                {isRecording ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
              </button>
              <div>
                <p className="text-sm font-bold text-[#E7E1D3]">
                  {isRecording
                    ? 'Ovoz yozilmoqda... (Recording mic)'
                    : transcribing
                    ? 'Gemini Transcribing Audio...'
                    : 'Ovoz bilan prompt yaratish (Voice Transcribe)'}
                </p>
                <p className="text-xs text-[#E7E1D3]/60">
                  Mikrofon orqali g'oyangizni gapiring, Gemini uni mukammal promptga aylantiradi.
                </p>
              </div>
            </div>
          </div>

          {/* Topic & Style inputs */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-[#E7E1D3]">Mavzu yoki Fikr (Topic idea)</label>
            <input
              type="text"
              placeholder="Masalan: Qorong'u o'rmondagi sehrli chiroqli uy..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full h-11 px-4 rounded-2xl bg-[#443832]/80 border border-[#8A7468]/50 text-sm text-[#E7E1D3] focus:outline-none focus:border-[#E7E1D3]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-[#E7E1D3]">Stil (Style)</label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="h-11 px-3 rounded-2xl bg-[#443832]/80 border border-[#8A7468]/50 text-xs text-[#E7E1D3] focus:outline-none focus:border-[#E7E1D3]"
              >
                <option value="Hyperrealistic Cinematic">Hyperrealistic Cinematic</option>
                <option value="Studio Ghibli Anime">Studio Ghibli Anime</option>
                <option value="3D Isometric Octane Render">3D Isometric Octane</option>
                <option value="Cyberpunk Neon Sci-Fi">Cyberpunk Neon</option>
                <option value="Vintage 35mm Film">Vintage 35mm Film</option>
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-[#E7E1D3]">Media Turi</label>
              <div className="flex rounded-2xl bg-[#443832]/80 p-1 border border-[#8A7468]/50">
                <button
                  type="button"
                  onClick={() => setMediaType('image')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                    mediaType === 'image'
                      ? 'bg-[#E7E1D3] text-[#443832]'
                      : 'text-[#E7E1D3]/70 hover:text-white'
                  }`}
                >
                  Rasm
                </button>
                <button
                  type="button"
                  onClick={() => setMediaType('video')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                    mediaType === 'video'
                      ? 'bg-[#E7E1D3] text-[#443832]'
                      : 'text-[#E7E1D3]/70 hover:text-white'
                  }`}
                >
                  Video
                </button>
              </div>
            </div>
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading || !topic.trim()}
            variant="gold"
            size="lg"
            className="w-full font-bold text-sm flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span>AI Prompt Generatsiya bo'lmoqda...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-5 h-5" />
                <span>Gemini AI Prompt Yaratish</span>
              </>
            )}
          </Button>

          {/* Result Box */}
          {generatedPrompt && (
            <div className="mt-4 p-4 rounded-2xl bg-[#443832] border border-[#C9A24B]/40 flex flex-col gap-3 gold-glow">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#C9A24B]">
                  Natija (Generated Prompt)
                </span>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1 px-3 py-1 rounded-full bg-[#E7E1D3] text-[#443832] text-xs font-bold hover:bg-white transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? '✓ Nusxalandi' : 'Copy'}</span>
                </button>
              </div>
              <p className="font-mono text-xs leading-relaxed text-[#E7E1D3] select-all">
                {generatedPrompt}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
