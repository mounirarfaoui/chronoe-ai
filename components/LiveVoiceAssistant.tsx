
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { Mic, MicOff, X, Zap, Cpu, Waves } from 'lucide-react';

// Decoding and Encoding helpers as per instructions
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

interface LiveVoiceAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
}

export const LiveVoiceAssistant: React.FC<LiveVoiceAssistantProps> = ({ isOpen, onClose, userName }) => {
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const sessionRef = useRef<any>(null);
  const audioContextsRef = useRef<{ input?: AudioContext; output?: AudioContext }>({});
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (!isOpen) {
      stopSession();
    }
  }, [isOpen]);

  const startSession = async () => {
    setIsConnecting(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      
      const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextsRef.current = { input: inputAudioContext, output: outputAudioContext };

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            console.log('Voice session connected');
            setIsActive(true);
            setIsConnecting(false);

            const source = inputAudioContext.createMediaStreamSource(stream);
            const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };

            source.connect(scriptProcessor);
            scriptProcessor.connect(inputAudioContext.destination);
          },
          onmessage: async (message) => {
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio && audioContextsRef.current.output) {
              const ctx = audioContextsRef.current.output;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              
              const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(ctx.destination);
              
              source.addEventListener('ended', () => {
                sourcesRef.current.delete(source);
              });

              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => console.error('Voice Error:', e),
          onclose: () => setIsActive(false),
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } },
          },
          systemInstruction: `You are Chronos AI, a high-tech daily architect assistant. 
          The user's name is ${userName}. Speak with a calm, helpful, and futuristic tone. 
          Help them organize their day, provide productivity tips, or just chat. 
          Keep responses concise and efficient. Mention current segments like Sunrise, Morning, etc. if relevant.`
        }
      });

      sessionRef.current = sessionPromise;
    } catch (err) {
      console.error('Failed to start session', err);
      setIsConnecting(false);
    }
  };

  const stopSession = () => {
    if (sessionRef.current) {
      sessionRef.current.then((s: any) => s.close());
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (audioContextsRef.current.input) audioContextsRef.current.input.close();
    if (audioContextsRef.current.output) audioContextsRef.current.output.close();
    
    setIsActive(false);
    setIsConnecting(false);
    nextStartTimeRef.current = 0;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/90 backdrop-blur-2xl">
      <div className="glass-panel w-full max-w-lg rounded-[3rem] border-cyan-500/20 shadow-[0_0_80px_rgba(6,182,212,0.15)] flex flex-col items-center p-12 relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent"></div>
        
        <button 
          onClick={() => { stopSession(); onClose(); }}
          className="absolute top-8 right-8 w-12 h-12 flex items-center justify-center rounded-full hover:bg-white/5 text-slate-500 transition-all"
        >
          <X size={24} />
        </button>

        <div className="mb-12 text-center">
          <div className="flex items-center justify-center gap-3 text-[10px] font-black text-cyan-400 uppercase tracking-[0.4em] mb-4">
            <Cpu size={14} className="neon-pulse" />
            Neural Voice Uplink
          </div>
          <h2 className="text-3xl font-black text-white italic uppercase tracking-tight">
            Chronos <span className="text-cyan-400">Core</span>
          </h2>
        </div>

        {/* Futuristic Voice Visualizer */}
        <div className="relative w-48 h-48 mb-16 flex items-center justify-center">
          <div className={`absolute inset-0 rounded-full border-2 border-cyan-500/20 ${isActive ? 'animate-ping opacity-20' : ''}`}></div>
          <div className={`absolute inset-4 rounded-full border border-fuchsia-500/20 ${isActive ? 'animate-pulse' : ''}`}></div>
          
          <div className={`w-32 h-32 rounded-full glass-panel border-cyan-500/40 flex items-center justify-center shadow-[0_0_40px_rgba(6,182,212,0.2)] transition-all duration-700 ${isActive ? 'scale-110 shadow-[0_0_60px_rgba(6,182,212,0.4)]' : ''}`}>
             {isActive ? (
               <Waves size={48} className="text-cyan-400 animate-pulse" />
             ) : (
               <Zap size={48} className="text-slate-700" />
             )}
          </div>

          {/* Orbiting particles */}
          {isActive && (
            <>
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 bg-cyan-400 rounded-full blur-[2px] animate-[spin_3s_linear_infinite]" style={{ transformOrigin: '0 96px' }}></div>
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-fuchsia-400 rounded-full blur-[2px] animate-[spin_5s_linear_infinite_reverse]" style={{ transformOrigin: '0 96px' }}></div>
            </>
          )}
        </div>

        <div className="w-full space-y-8">
          <div className="text-center h-8">
            <p className="mono text-xs text-slate-400 uppercase tracking-widest font-bold">
              {isConnecting ? "Establishing neural link..." : isActive ? "System online. Listening..." : "Uplink Standby"}
            </p>
          </div>

          <button 
            onClick={isActive ? stopSession : startSession}
            disabled={isConnecting}
            className={`w-full py-6 rounded-[2rem] font-black uppercase tracking-[0.2em] text-xs transition-all flex items-center justify-center gap-4 active:scale-95 ${
              isActive 
                ? 'bg-rose-500/10 border border-rose-500/30 text-rose-500 hover:bg-rose-500 hover:text-white' 
                : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400 shadow-[0_0_30px_rgba(6,182,212,0.3)]'
            }`}
          >
            {isConnecting ? (
              <div className="w-5 h-5 border-2 border-slate-950/30 border-t-slate-950 rounded-full animate-spin"></div>
            ) : isActive ? (
              <>
                <MicOff size={20} />
                Disconnect Link
              </>
            ) : (
              <>
                <Mic size={20} />
                Initialize Uplink
              </>
            )}
          </button>

          <p className="text-center text-[10px] text-slate-600 font-bold uppercase tracking-[0.2em] max-w-xs mx-auto">
            Real-time audio sync powered by Gemini 2.5 Native Core. Direct neural interaction enabled.
          </p>
        </div>
      </div>
    </div>
  );
};
