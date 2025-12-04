import React, { useState, useRef, useCallback, useEffect } from 'react';
import { GoogleGenAI, LiveSession, LiveServerMessage, Modality, Blob as GenAIBlob } from '@google/genai';
import { decode, encode, decodeAudioData } from '../utils/audioHelpers';
import { Spinner } from './common/icons';

enum ConnectionState {
    IDLE = 'IDLE',
    CONNECTING = 'CONNECTING',
    CONNECTED = 'CONNECTED',
    DISCONNECTED = 'DISCONNECTED',
    ERROR = 'ERROR'
}

interface TranscriptionTurn {
    user: string;
    model: string;
    user_thai?: string;
    model_thai?: string;
}


const LiveConvo: React.FC = () => {
    const [connectionState, setConnectionState] = useState<ConnectionState>(ConnectionState.IDLE);
    const [transcription, setTranscription] = useState<TranscriptionTurn[]>(() => {
        try {
            const saved = localStorage.getItem('liveHistory');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });
    const [currentInput, setCurrentInput] = useState('');
    const [currentOutput, setCurrentOutput] = useState('');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);
    const currentInputRef = useRef('');
    const currentOutputRef = useRef('');
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
    const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);

    const outputAudioContextRef = useRef<AudioContext | null>(null);
    const outputSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
    const nextStartTimeRef = useRef<number>(0);
    
    useEffect(() => {
        localStorage.setItem('liveHistory', JSON.stringify(transcription));
    }, [transcription]);

    const translateText = useCallback(async (text: string): Promise<string> => {
        if (!text.trim()) return '';
        try {
            const apiKey = (window as any).process?.env?.API_KEY;
            const ai = new GoogleGenAI({ apiKey: apiKey });
            const result = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: `Translate the following Chinese text to Thai. Only return the translated Thai text, without any preamble or explanation. The text to translate is: "${text}"`,
                config: { temperature: 0 },
            });
            return result.text;
        } catch (error) {
            console.error("Translation error:", error);
            return "ไม่สามารถแปลได้";
        }
    }, []);

    const cleanupResources = useCallback(() => {
        sessionPromiseRef.current?.then(session => session.close()).catch(console.error);

        if (scriptProcessorRef.current) {
            scriptProcessorRef.current.disconnect();
            scriptProcessorRef.current.onaudioprocess = null;
        }
        if (sourceNodeRef.current) {
            sourceNodeRef.current.disconnect();
        }
        if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
            audioContextRef.current.close().catch(console.error);
        }
        if (outputAudioContextRef.current && outputAudioContextRef.current.state !== 'closed') {
            outputAudioContextRef.current.close().catch(console.error);
        }

        mediaStreamRef.current?.getTracks().forEach(track => track.stop());

        sessionPromiseRef.current = null;
        mediaStreamRef.current = null;
        scriptProcessorRef.current = null;
        sourceNodeRef.current = null;
        audioContextRef.current = null;
        outputAudioContextRef.current = null;
    }, []);


    const stopConversation = useCallback(() => {
        cleanupResources();
        setConnectionState(ConnectionState.IDLE);
    }, [cleanupResources]);

     useEffect(() => {
        return () => {
            cleanupResources();
        };
    }, [cleanupResources]);


    const startConversation = useCallback(async () => {
        if (connectionState !== ConnectionState.IDLE && connectionState !== ConnectionState.DISCONNECTED && connectionState !== ConnectionState.ERROR) return;

        setConnectionState(ConnectionState.CONNECTING);
        
        setCurrentInput('');
        setCurrentOutput('');
        setErrorMessage(null);
        currentInputRef.current = '';
        currentOutputRef.current = '';


        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaStreamRef.current = stream;

            const apiKey = (window as any).process?.env?.API_KEY;
            const ai = new GoogleGenAI({ apiKey: apiKey });
            
            outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
            
            const sessionPromise = ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                config: {
                    responseModalities: [Modality.AUDIO],
                    speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
                    systemInstruction: 'You are a cheerful and encouraging Chinese conversation partner for a Thai learner. You must speak in simplified Chinese. Keep your sentences short and clear. Ask questions to keep the conversation going.',
                    inputAudioTranscription: {},
                    outputAudioTranscription: {},
                },
                callbacks: {
                    onopen: () => {
                        setConnectionState(ConnectionState.CONNECTED);
                        
                        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
                        sourceNodeRef.current = audioContextRef.current.createMediaStreamSource(stream);
                        scriptProcessorRef.current = audioContextRef.current.createScriptProcessor(4096, 1, 1);

                        scriptProcessorRef.current.onaudioprocess = (audioProcessingEvent) => {
                            const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                            const l = inputData.length;
                            const int16 = new Int16Array(l);
                            for (let i = 0; i < l; i++) {
                                int16[i] = inputData[i] * 32768;
                            }
                            const pcmBlob: GenAIBlob = {
                                data: encode(new Uint8Array(int16.buffer)),
                                mimeType: 'audio/pcm;rate=16000',
                            };
                            sessionPromise.then((session) => {
                                session.sendRealtimeInput({ media: pcmBlob });
                            });
                        };
                        sourceNodeRef.current.connect(scriptProcessorRef.current);
                        scriptProcessorRef.current.connect(audioContextRef.current.destination);
                    },
                    onmessage: async (message: LiveServerMessage) => {
                        if (message.serverContent?.outputTranscription?.text) {
                            const text = message.serverContent.outputTranscription.text;
                            currentOutputRef.current += text;
                            setCurrentOutput(prev => prev + text);
                        }
                        if (message.serverContent?.inputTranscription?.text) {
                            const text = message.serverContent.inputTranscription.text;
                            currentInputRef.current += text;
                            setCurrentInput(prev => prev + text);
                        }
                        if (message.serverContent?.turnComplete) {
                            const userText = currentInputRef.current;
                            const modelText = currentOutputRef.current;
                            
                            setTranscription(prev => [...prev, { user: userText, model: modelText }]);
                            
                            setCurrentInput('');
                            setCurrentOutput('');
                            currentInputRef.current = '';
                            currentOutputRef.current = '';

                            const [userThai, modelThai] = await Promise.all([
                                translateText(userText),
                                translateText(modelText)
                            ]);
                            
                            setTranscription(prev => {
                                const newTranscription = [...prev];
                                const lastTurn = newTranscription[newTranscription.length - 1];
                                if (lastTurn) {
                                    lastTurn.user_thai = userThai;
                                    lastTurn.model_thai = modelThai;
                                }
                                return newTranscription;
                            });
                        }

                        const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                        if (audioData && outputAudioContextRef.current) {
                            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContextRef.current.currentTime);
                            const audioBuffer = await decodeAudioData(decode(audioData), outputAudioContextRef.current, 24000, 1);
                            const source = outputAudioContextRef.current.createBufferSource();
                            source.buffer = audioBuffer;
                            source.connect(outputAudioContextRef.current.destination);
                            
                            source.addEventListener('ended', () => {
                                outputSourcesRef.current.delete(source);
                            });
                            
                            source.start(nextStartTimeRef.current);
                            nextStartTimeRef.current += audioBuffer.duration;
                            outputSourcesRef.current.add(source);
                        }
                    },
                    onclose: () => {
                        cleanupResources();
                        setConnectionState(ConnectionState.DISCONNECTED);
                    },
                    onerror: (e) => {
                        console.error('Live session error:', e);
                        let msg = 'เกิดข้อผิดพลาดในการเชื่อมต่อ';
                        const errorString = String(e instanceof ErrorEvent ? e.message : e).toLowerCase();
                        if (errorString.includes('resource_exhausted') || errorString.includes('quota')) {
                           msg = 'API Quota Exceeded. Please check billing.';
                        }
                        setErrorMessage(msg);
                        cleanupResources();
                        setConnectionState(ConnectionState.ERROR);
                    },
                },
            });
            sessionPromiseRef.current = sessionPromise;

        } catch (err) {
            console.error('Failed to start conversation:', err);
            setErrorMessage('ไม่สามารถเริ่มการสนทนาได้: ' + (err instanceof Error ? err.message : String(err)));
            cleanupResources();
            setConnectionState(ConnectionState.ERROR);
        }
    }, [connectionState, translateText, cleanupResources]);

    const renderStatus = () => {
        switch (connectionState) {
            case ConnectionState.CONNECTING: return 'กำลังเชื่อมต่อ...';
            case ConnectionState.CONNECTED: return 'เชื่อมต่อแล้ว! เริ่มพูดได้เลย';
            case ConnectionState.DISCONNECTED: return 'ตัดการเชื่อมต่อแล้ว';
            case ConnectionState.ERROR: return errorMessage || 'เกิดข้อผิดพลาด';
            default: return 'พร้อมเริ่มการสนทนา';
        }
    };
    
    return (
        <div className="flex flex-col h-full p-4 md:p-8 max-w-5xl mx-auto">
            <header className="mb-6 border-b border-gray-100 pb-6">
                <h2 className="text-2xl md:text-3xl font-bold text-slate-900 flex flex-wrap items-baseline gap-3">
                    <span>สนทนาสด</span>
                    <span className="text-lg md:text-xl text-slate-500 font-medium">线上交流</span>
                </h2>
                <p className="text-slate-500 mt-1 text-sm">คุยกับ AI เป็นภาษาจีนแบบเรียลไทม์ พร้อมคำแปลภาษาไทย</p>
            </header>
            
            <div className="flex-1 overflow-y-auto mb-6 border border-gray-200 rounded-md p-4 bg-white shadow-sm space-y-6 scroll-smooth">
                {transcription.map((turn, index) => (
                    <div key={index} className="space-y-2">
                         <div>
                            <p className="text-slate-900 font-medium">คุณ: <span className="font-normal text-slate-700">{turn.user}</span></p>
                            {turn.user_thai ? (
                                <p className="text-slate-500 pl-8 text-sm">({turn.user_thai})</p>
                            ) : turn.user && (
                                <p className="text-slate-400 pl-8 text-sm italic flex items-center gap-2">
                                    <Spinner /> กำลังแปล...
                                </p>
                            )}
                        </div>
                        <div className="bg-red-50/50 p-2 rounded-md">
                            <p className="text-red-700 font-medium">AI: <span className="font-normal text-slate-700">{turn.model}</span></p>
                             {turn.model_thai ? (
                                <p className="text-slate-500 pl-6 text-sm">({turn.model_thai})</p>
                            ) : turn.model && (
                                <p className="text-slate-400 pl-6 text-sm italic flex items-center gap-2">
                                    <Spinner /> กำลังแปล...
                                </p>
                            )}
                        </div>
                    </div>
                ))}
                {(currentInput || currentOutput) &&
                    <div className="pt-4 border-t border-gray-100 animate-pulse">
                        {currentInput && <p className="text-slate-700"><strong>คุณ:</strong> {currentInput}...</p>}
                        {currentOutput && <p className="text-red-600 mt-2"><strong>AI:</strong> {currentOutput}...</p>}
                    </div>
                }
                 {transcription.length === 0 && !currentInput && !currentOutput &&
                    <div className="text-center text-slate-400 h-full flex items-center justify-center flex-col">
                        <p>ประวัติการสนทนาจะปรากฏที่นี่</p>
                    </div>
                 }
            </div>
            
            <div className="flex flex-col items-center justify-center space-y-4 py-4 bg-white border-t border-gray-100">
                <p className={`text-sm h-5 font-medium ${connectionState === ConnectionState.ERROR ? 'text-red-500' : 'text-slate-600'}`}>{renderStatus()}</p>
                {connectionState !== ConnectionState.CONNECTED && connectionState !== ConnectionState.CONNECTING ? (
                    <button
                        onClick={startConversation}
                        className="h-11 px-8 bg-slate-900 text-white font-medium rounded-md hover:bg-slate-800 transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                    >
                        เริ่มการสนทนา
                    </button>
                ) : (
                    <button
                        onClick={stopConversation}
                        className="h-11 px-8 bg-red-600 text-white font-medium rounded-md hover:bg-red-700 transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 animate-pulse"
                    >
                        สิ้นสุดการสนทนา
                    </button>
                )}
            </div>
        </div>
    );
};

export default LiveConvo;