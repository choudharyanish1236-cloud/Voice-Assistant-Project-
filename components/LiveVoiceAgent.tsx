
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Type, FunctionDeclaration } from '@google/genai';
import { Mic, MicOff, PhoneCall, Volume2, Info, Loader2, UserCheck, ShieldCheck } from 'lucide-react';
import { checkOrderStatus, verifyCustomer, getCustomerOrders } from '../services/orderService';

// Audio decoding and encoding helpers as per guidelines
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

const verifyCustomerTool: FunctionDeclaration = {
  name: 'verifyCustomer',
  parameters: {
    type: Type.OBJECT,
    description: 'Verifies a customer using their phone number. Call this at the start of every conversation.',
    properties: {
      phoneNumber: {
        type: Type.STRING,
        description: 'The phone number provided by the customer.',
      },
    },
    required: ['phoneNumber'],
  },
};

const getCustomerOrdersTool: FunctionDeclaration = {
  name: 'getCustomerOrders',
  parameters: {
    type: Type.OBJECT,
    description: 'Retrieves a list of all current and past orders for a verified customer using their phone number.',
    properties: {
      phoneNumber: {
        type: Type.STRING,
        description: 'The phone number associated with the verified customer.',
      },
    },
    required: ['phoneNumber'],
  },
};

const checkOrderStatusTool: FunctionDeclaration = {
  name: 'checkOrderStatus',
  parameters: {
    type: Type.OBJECT,
    description: 'Retrieves the detailed status of a specific pizza order. Use this after the customer is verified.',
    properties: {
      orderId: {
        type: Type.STRING,
        description: 'The numeric order ID.',
      },
    },
    required: ['orderId'],
  },
};

const LiveVoiceAgent: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [status, setStatus] = useState<string>('Ready to help');
  const [transcription, setTranscription] = useState<string[]>([]);
  const [isThinking, setIsThinking] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef(0);

  const toggleConnection = async () => {
    if (isActive) {
      if (sessionRef.current) sessionRef.current.close();
      setIsActive(false);
      setIsVerified(false);
      setStatus('Call ended');
      return;
    }

    try {
      setStatus('Connecting to Mario...');
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      }
      if (!outputAudioContextRef.current) {
        outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            setIsActive(true);
            setStatus('In progress...');
            
            const source = audioContextRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
              const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              
              sessionPromise.then((session) => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(audioContextRef.current!.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.outputTranscription) {
              setTranscription(prev => [...prev.slice(-3), `Mario: ${message.serverContent!.outputTranscription!.text}`]);
            } else if (message.serverContent?.inputTranscription) {
              setTranscription(prev => [...prev.slice(-3), `You: ${message.serverContent!.inputTranscription!.text}`]);
            }

            if (message.toolCall) {
              setIsThinking(true);
              for (const fc of message.toolCall.functionCalls) {
                if (fc.name === 'verifyCustomer') {
                  const result = verifyCustomer(fc.args.phoneNumber);
                  if (result.success) setIsVerified(true);
                  sessionPromise.then((session) => {
                    session.sendToolResponse({
                      functionResponses: { id: fc.id, name: fc.name, response: { result } }
                    });
                  });
                } else if (fc.name === 'getCustomerOrders') {
                  const result = getCustomerOrders(fc.args.phoneNumber);
                  sessionPromise.then((session) => {
                    session.sendToolResponse({
                      functionResponses: { id: fc.id, name: fc.name, response: { result } }
                    });
                  });
                } else if (fc.name === 'checkOrderStatus') {
                  const result = checkOrderStatus(fc.args.orderId);
                  sessionPromise.then((session) => {
                    session.sendToolResponse({
                      functionResponses: { id: fc.id, name: fc.name, response: { result } }
                    });
                  });
                }
              }
              setIsThinking(false);
            }

            const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
              const ctx = outputAudioContextRef.current!;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(ctx.destination);
              source.addEventListener('ended', () => sourcesRef.current.delete(source));
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }

            if (message.serverContent?.interrupted) {
              for (const source of sourcesRef.current.values()) {
                source.stop();
                sourcesRef.current.delete(source);
              }
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => {
            console.error(e);
            setStatus('Error occurred');
          },
          onclose: () => {
            setIsActive(false);
            setIsVerified(false);
            setStatus('Disconnected');
          },
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
          outputAudioTranscription: {},
          inputAudioTranscription: {},
          tools: [{ functionDeclarations: [verifyCustomerTool, checkOrderStatusTool, getCustomerOrdersTool] }],
          systemInstruction: `You are Mario, the owner of SliceSync Pizza. 
          1. Greet the customer and ALWAYS start by asking for the phone number associated with their order.
          2. Use 'verifyCustomer' to check the number. 
          3. If not found, offer to connect them to a human.
          4. Once verified:
             - Greet them by name.
             - Inform them you can check the status of a specific order if they have an ID, OR you can list all their current and past orders.
             - If they want a list, use 'getCustomerOrders'.
          5. Use 'checkOrderStatus' to provide specific feedback for a given ID. 
          - Status 'Preparing': Tell them it's being made fresh.
          - Status 'Baking': Tell them it's in the oven.
          - Status 'Delayed': Apologize and provide the $5 discount code from the tool.
          - Status 'Out for Delivery': Use the mapping info from the tool to give a precise ETA in minutes and offer the tracking link.
          Be warm, professional, and slightly Italian-accented in personality.`,
        },
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      setStatus('Call failed');
    }
  };

  return (
    <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 flex flex-col items-center gap-6 relative overflow-hidden">
      <div className={`absolute top-0 left-0 w-full h-1.5 ${isActive ? (isVerified ? 'bg-green-500' : 'bg-yellow-400') : 'bg-red-500'}`}></div>
      
      <div className="flex flex-col items-center gap-2">
        <div className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-500 relative ${isActive ? 'bg-red-50 text-red-600 scale-110 shadow-xl shadow-red-100' : 'bg-green-50 text-green-600'}`}>
          {isActive ? <Volume2 size={48} className="animate-pulse" /> : <PhoneCall size={48} />}
          {isVerified && (
            <div className="absolute -bottom-1 -right-1 bg-green-500 text-white p-1.5 rounded-full border-4 border-white">
              <ShieldCheck size={16} />
            </div>
          )}
        </div>
        <h2 className="text-2xl font-black text-gray-800">Mario's Voice</h2>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-green-500 animate-ping' : 'bg-gray-300'}`}></div>
          <p className={`text-xs font-bold uppercase tracking-widest ${isActive ? 'text-green-600' : 'text-gray-400'}`}>
            {status}
          </p>
        </div>
      </div>

      <div className="w-full bg-slate-50 rounded-2xl p-5 min-h-[140px] flex flex-col gap-3 border border-slate-100">
        {transcription.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full opacity-30 gap-2 mt-4">
            <Mic size={24} />
            <p className="text-xs font-medium">Listening for audio...</p>
          </div>
        ) : (
          transcription.map((line, idx) => (
            <div key={idx} className={`p-2 rounded-lg text-sm ${line.startsWith('Mario') ? 'bg-blue-50 text-blue-700 self-start max-w-[90%]' : 'bg-white shadow-sm text-slate-700 self-end max-w-[90%]'}`}>
              {line}
            </div>
          ))
        )}
        {isThinking && (
          <div className="flex items-center gap-2 text-orange-500 text-[10px] font-bold uppercase animate-pulse">
            <Loader2 size={12} className="animate-spin" />
            <span>Accessing Secure Server...</span>
          </div>
        )}
      </div>

      <button
        onClick={toggleConnection}
        className={`w-full py-4 rounded-2xl font-black text-white transition-all flex items-center justify-center gap-3 shadow-xl ${isActive ? 'bg-red-500 hover:bg-red-600 active:scale-95' : 'bg-emerald-600 hover:bg-emerald-700 active:scale-95'}`}
      >
        {isActive ? <><MicOff size={24} /> HANG UP</> : <><Mic size={24} /> START ORDER INQUIRY</>}
      </button>

      <div className="flex items-start gap-3 bg-amber-50 p-4 rounded-2xl text-[11px] text-amber-800 border border-amber-100 shadow-sm">
        <UserCheck size={20} className="shrink-0 text-amber-600" />
        <p><strong>Auth Step:</strong> Mario will first ask for your phone (try 555-0104). Once verified, you can ask "What are my recent orders?" or give an ID (try 1004).</p>
      </div>
    </div>
  );
};

export default LiveVoiceAgent;
