import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { Spinner, ListenIcon } from './common/icons';
import { decode, decodeAudioData } from '../utils/audioHelpers';

interface PracticeSentence {
    chinese: string;
    thai: string;
}

const practiceSentences: PracticeSentence[] = [
    { chinese: '你好吗？', thai: 'สบายดีไหม?' },
    { chinese: '谢谢你！', thai: 'ขอบคุณ!' },
    { chinese: '不客气。', thai: 'ไม่เป็นไร / ด้วยความยินดี' },
    { chinese: '对不起。', thai: 'ขอโทษ' },
    { chinese: '没关系。', thai: 'ไม่เป็นไร' },
    { chinese: '这个多少钱？', thai: 'อันนี้ราคาเท่าไหร่?' },
    { chinese: '我想去这个地方。', thai: 'ฉันอยากไปที่นี่' },
    { chinese: '请问，洗手间在哪里？', thai: 'ขอโทษนะคะ ห้องน้ำอยู่ที่ไหน?' },
    { chinese: '我听不懂。', thai: 'ฉันฟังไม่เข้าใจ' },
    { chinese: '你会说英语吗？', thai: 'คุณพูดภาษาอังกฤษได้ไหม?' },
    { chinese: '我是泰国人。', thai: 'ฉันเป็นคนไทย' },
    { chinese: '今天天气很好。', thai: 'วันนี้อากาศดีมาก' },
    { chinese: '我爱吃泰国菜。', thai: 'ฉันชอบกินอาหารไทย' },
    { chinese: '你叫什么名字？', thai: 'คุณชื่ออะไร?' },
    { chinese: '我叫金老师。', thai: 'ฉันชื่อครูจิน' },
    { chinese: '很高兴认识你。', thai: 'ยินดีที่ได้รู้จัก' },
    { chinese: '你可以帮我吗？', thai: 'คุณช่วยฉันหน่อยได้ไหม?' },
    { chinese: '我要一杯水。', thai: 'ฉันขอน้ำหนึ่งแก้ว' },
    { chinese: '再见！', thai: 'ลาก่อน!' },
    { chinese: '我正在学习中文。', thai: 'ฉันกำลังเรียนภาษาจีน' },
    { chinese: '我迷路了。', thai: 'ฉันหลงทาง' },
    { chinese: '请说慢一点。', thai: 'กรุณาพูดช้าหน่อย' },
    { chinese: '这个用中文怎么说？', thai: 'อันนี้ภาษาจีนพูดว่าอย่างไร?' },
    { chinese: '我喜欢喝茶。', thai: 'ฉันชอบดื่มชา' },
    { chinese: '你来自哪里？', thai: 'คุณมาจากที่ไหน?' },
    { chinese: '我从曼谷来。', thai: 'ฉันมาจากกรุงเทพ' },
    { chinese: '祝你生日快乐！', thai: 'สุขสันต์วันเกิด!' },
    { chinese: '我需要帮助。', thai: 'ฉันต้องการความช่วยเหลือ' },
    { chinese: '请给我菜单。', thai: 'ขอดูเมนูหน่อยค่ะ' },
    { chinese: '买单。', thai: 'เก็บเงินด้วย' },
    { chinese: '太贵了。', thai: 'แพงเกินไป' },
    { chinese: '可以便宜一点吗？', thai: 'ลดหน่อยได้ไหม?' },
    { chinese: '附近有地铁站吗？', thai: 'แถวนี้มีสถานีรถไฟใต้ดินไหม?' },
    { chinese: '我预订了房间。', thai: 'ฉันจองห้องพักไว้แล้ว' },
    { chinese: '现在几点了？', thai: 'ตอนนี้กี่โมงแล้ว?' },
    { chinese: '我感觉不舒服。', thai: 'ฉันรู้สึกไม่ค่อยสบาย' },
    { chinese: '我需要看医生。', thai: 'ฉันต้องไปหาหมอ' },
    { chinese: '你最喜欢的颜色是什么？', thai: 'คุณชอบสีอะไรที่สุด?' },
    { chinese: '我的爱好是看电影。', thai: 'งานอดิเรกของฉันคือดูหนัง' },
    { chinese: '祝你旅途愉快！', thai: 'ขอให้เดินทางโดยสวัสดิภาพ!' },
    { chinese: '你吃饭了吗？', thai: 'คุณทานข้าวหรือยัง?' },
    { chinese: '我吃了。', thai: 'ฉันทานแล้ว' },
    { chinese: '周末你有什么计划？', thai: 'สุดสัปดาห์นี้คุณมีแผนจะทำอะไร?' },
    { chinese: '我们去看电影吧。', thai: 'พวกเราไปดูหนังกันเถอะ' },
    { chinese: '明天见。', thai: 'เจอกันพรุ่งนี้' },
    { chinese: '一路平安。', thai: 'เดินทางปลอดภัยนะ' },
    { chinese: '你的电话号码是多少？', thai: 'เบอร์โทรศัพท์ของคุณคืออะไร?' },
    { chinese: '我忘了。', thai: 'ฉันลืมไปแล้ว' },
    { chinese: '别担心。', thai: 'ไม่ต้องกังวล' },
    { chinese: '干杯！', thai: 'ชนแก้ว!' }
];

const PronunciationCoach: React.FC = () => {
    const [selectedIndex, setSelectedIndex] = useState(0);
    const selectedSentence = practiceSentences[selectedIndex];
    const [pinyin, setPinyin] = useState('');
    const [isRecording, setIsRecording] = useState(false);
    const [transcribedText, setTranscribedText] = useState('');
    const [feedback, setFeedback] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isPinyinLoading, setIsPinyinLoading] = useState(true);
    const [isListeningLoading, setIsListeningLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isBackendQuotaError, setIsBackendQuotaError] = useState(false);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    
    const resetError = () => {
        setError(null);
        setIsBackendQuotaError(false);
    };
    
    useEffect(() => {
        const targetPhrase = selectedSentence.chinese;
        const handler = setTimeout(async () => {
            if (targetPhrase.trim()) {
                setIsPinyinLoading(true);
                setTranscribedText('');
                setFeedback('');
                resetError();
                try {
                    const apiKey = (window as any).process?.env?.API_KEY;
                    const ai = new GoogleGenAI({ apiKey: apiKey });
                    const prompt = `Generate the correct Pinyin with tone marks for the following simplified Chinese text. Only return the Pinyin string, without any other text or explanation. The text is: "${targetPhrase}"`;
                    const result = await ai.models.generateContent({
                        model: 'gemini-2.5-flash',
                        contents: prompt,
                    });
                    setPinyin(result.text);
                } catch (err) {
                    console.error("Error generating pinyin:", err);
                    const errorString = String(err);
                    if (errorString.includes('RESOURCE_EXHAUSTED') || errorString.includes('quota')) {
                        setError('เกิดข้อผิดพลาดเกี่ยวกับโควต้า API ของ Google');
                        setIsBackendQuotaError(true);
                    } else {
                        setError("ไม่สามารถสร้างพินอินได้");
                    }
                    setPinyin("");
                } finally {
                    setIsPinyinLoading(false);
                }
            } else {
                setPinyin('');
                setIsPinyinLoading(false);
            }
        }, 300);

        return () => {
            clearTimeout(handler);
        };
    }, [selectedSentence]);


    const handleStartRecording = async () => {
        setTranscribedText('');
        setFeedback('');
        resetError();
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                mediaRecorderRef.current = new MediaRecorder(stream);
                mediaRecorderRef.current.ondataavailable = (event) => {
                    audioChunksRef.current.push(event.data);
                };
                mediaRecorderRef.current.onstop = handleStopRecording;
                audioChunksRef.current = [];
                mediaRecorderRef.current.start();
                setIsRecording(true);
            } catch (err) {
                console.error("Error accessing microphone:", err);
                setError('ไม่สามารถเข้าถึงไมโครโฟนได้');
            }
        }
    };

    const handleStopRecording = async () => {
        if (!mediaRecorderRef.current) return;
        setIsRecording(false);
        setIsLoading(true);
        
        // Mocked transcription for demonstration purposes. In a real app, this would use Speech-to-Text.
        const mockTranscriptionForApi = selectedSentence.chinese; // Simulate perfect transcription for AI feedback
        setTranscribedText(`${mockTranscriptionForApi} (จำลองการถอดเสียง)`);
        await getPronunciationFeedback(mockTranscriptionForApi);
        
        mediaRecorderRef.current?.stream.getTracks().forEach(track => track.stop());
    };

    const getPronunciationFeedback = async (transcription: string) => {
        setIsLoading(true);
        setFeedback('');
        resetError();
        try {
            const apiKey = (window as any).process?.env?.API_KEY;
            const ai = new GoogleGenAI({ apiKey: apiKey });
            const prompt = `As a Chinese pronunciation teacher for a Thai speaker, compare the target phrase "${selectedSentence.chinese}" with the student's transcribed attempt "${transcription}". Provide clear, simple, and encouraging feedback in Thai. Focus on common pinyin and tone mistakes for Thai speakers. Break down the feedback by words.`;
            
            const response = await ai.models.generateContent({
              model: 'gemini-2.5-flash',
              contents: prompt,
            });

            setFeedback(response.text);
        } catch (err) {
            console.error('Error getting feedback:', err);
            const errorString = String(err);
            if (errorString.includes('RESOURCE_EXHAUSTED') || errorString.includes('quota')) {
                setError('เกิดข้อผิดพลาดเกี่ยวกับโควต้า API ของ Google');
                setIsBackendQuotaError(true);
            } else {
                setError('ขออภัย, ไม่สามารถให้คำแนะนำได้ในขณะนี้');
            }
        } finally {
            setIsLoading(false);
        }
    };
        
    const handleListen = async () => {
        const targetPhrase = selectedSentence.chinese;
        if (!targetPhrase || isListeningLoading) return;
        setIsListeningLoading(true);
        resetError();
        try {
            const apiKey = (window as any).process?.env?.API_KEY;
            const ai = new GoogleGenAI({ apiKey: apiKey });
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash-preview-tts",
                contents: [{ parts: [{ text: targetPhrase }] }],
                config: {
                    responseModalities: [Modality.AUDIO],
                    speechConfig: {
                        voiceConfig: {
                          prebuiltVoiceConfig: { voiceName: 'Kore' },
                        },
                    },
                },
            });
            const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
                const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
                const audioBuffer = await decodeAudioData(decode(base64Audio), outputAudioContext, 24000, 1);
                const source = outputAudioContext.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(outputAudioContext.destination);
                source.start();
            }
        } catch (err) {
            console.error("Error generating speech:", err);
            const errorString = String(err);
            if (errorString.includes('RESOURCE_EXHAUSTED') || errorString.includes('quota')) {
                setError('เกิดข้อผิดพลาดเกี่ยวกับโควต้า API ของ Google');
                setIsBackendQuotaError(true);
            } else {
                setError('ขออภัย, ไม่สามารถสร้างเสียงตัวอย่างได้');
            }
        } finally {
            setIsListeningLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full p-4 md:p-6">
            <header className="mb-4">
                <h2 className="text-3xl md:text-[40px] font-bold text-red-700 flex flex-wrap items-baseline gap-3">
                    <span>ฝึกออกเสียง</span>
                    <span className="text-xl md:text-3xl">练习发音</span>
                </h2>
                <p className="text-gray-500">เลือกประโยค, ฟังเสียง, แล้วฝึกพูดตามเพื่อรับคำแนะนำ</p>
            </header>

            <div className="flex flex-col md:flex-row flex-1 gap-6 overflow-hidden">
                {/* Sentence List Column */}
                <div className="md:w-1/3 flex flex-col">
                    <h3 className="text-lg font-semibold mb-2 text-gray-700">เลือกประโยคสำหรับฝึก</h3>
                    <div className="flex-1 overflow-y-auto bg-white/50 border border-gray-300 rounded-lg p-2 space-y-1">
                        {practiceSentences.map((sentence, index) => (
                            <button
                                key={index}
                                onClick={() => setSelectedIndex(index)}
                                className={`w-full text-left p-3 rounded-md transition-colors text-gray-700 ${
                                    selectedIndex === index
                                        ? 'bg-red-100'
                                        : 'hover:bg-red-50'
                                }`}
                            >
                                <span className={`block font-semibold ${selectedIndex === index ? 'text-red-700' : 'text-gray-800'}`}>
                                    {index + 1}. {sentence.chinese}
                                </span>
                                <span className="block text-sm text-gray-500 mt-1">{sentence.thai}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Practice Area Column */}
                <div className="md:w-2/3 flex flex-col space-y-6 overflow-y-auto pr-2">
                     <div className="bg-white/50 border border-gray-300 rounded-lg p-6">
                        <div className="flex justify-between items-center">
                             <div>
                                <h3 className="text-3xl font-bold text-gray-900 mb-1 leading-tight">{selectedSentence.chinese}</h3>
                                <p className="text-lg text-gray-600">{selectedSentence.thai}</p>
                             </div>
                             <button 
                                onClick={handleListen} 
                                disabled={isListeningLoading}
                                className="w-12 h-12 flex items-center justify-center bg-gradient-to-br from-red-500 to-red-700 text-white rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ml-4 flex-shrink-0"
                                aria-label="Listen to the phrase"
                            >
                                {isListeningLoading ? <Spinner className="w-6 h-6 text-white"/> : <div className="w-6 h-6"><ListenIcon/></div>}
                            </button>
                        </div>
                        <div className="text-center mt-2 h-6 flex items-center justify-center">
                           {isPinyinLoading ? (
                             <Spinner />
                           ) : (
                             <p className="text-xl text-gray-500">{pinyin || ' '}</p>
                           )}
                        </div>
                    </div>

                    <div className="flex flex-col items-center justify-center space-y-4">
                        <button
                            onClick={isRecording ? () => mediaRecorderRef.current?.stop() : handleStartRecording}
                            className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl border-4 border-white ${isRecording ? 'bg-red-700 animate-pulse' : 'bg-gradient-to-br from-red-500 to-red-700 hover:scale-105'}`}
                            disabled={isLoading}
                        >
                            <span className="text-white text-4xl drop-shadow-md">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" className="w-12 h-12"><path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/></svg>
                            </span>
                        </button>
                        <p className="text-center text-gray-500 h-5">
                            {isRecording ? 'กำลังบันทึกเสียง...' : 'กดปุ่มเพื่อเริ่มบันทึกเสียง'}
                        </p>
                    </div>
                    
                    {error && (
                         <div className="text-sm text-center text-red-500 p-2">
                            {error}
                            {isBackendQuotaError && (
                                 <div className="text-gray-800 mt-2 p-3 border border-yellow-400 bg-yellow-100/80 rounded-lg max-w-md mx-auto">
                                    <p className="font-bold text-yellow-800">ขั้นตอนการแก้ไข:</p>
                                    <p className="text-yellow-700">ปัญหานี้เกิดจากข้อจำกัดในบัญชี Google AI ของคุณ:</p>
                                    <ul className="list-disc list-inside text-left mt-1 text-yellow-700 mx-auto max-w-max">
                                        <li>ตรวจสอบว่าได้เปิดใช้งานการเรียกเก็บเงิน (Billing)</li>
                                        <li>ตรวจสอบขีดจำกัดการใช้งาน (Rate Limits) ของ API</li>
                                    </ul>
                                     <a href="https://ai.google.dev/gemini-api/docs/rate-limits" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline hover:text-blue-800 mt-2 inline-block">ดูข้อมูลเพิ่มเติม</a>
                                </div>
                            )}
                        </div>
                    )}

                    {(isLoading || transcribedText || feedback) && (
                        <div className="space-y-4 p-4 border border-gray-300 rounded-lg bg-gray-50/50">
                            {isLoading && <div className="flex justify-center items-center"><Spinner /> <span className="ml-2">กำลังวิเคราะห์...</span></div>}
                            
                            {transcribedText && !isLoading && (
                                <div>
                                    <h3 className="font-semibold text-lg text-red-700">เสียงที่ถอดได้:</h3>
                                    <p className="p-2 bg-gray-100 rounded mt-1">{transcribedText}</p>
                                </div>
                            )}

                            {feedback && !isLoading && (
                                <div>
                                    <h3 className="font-semibold text-lg text-gray-800">คำแนะนำจาก AI:</h3>
                                    <div className="p-2 bg-gray-100 rounded mt-1 whitespace-pre-wrap">{feedback}</div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PronunciationCoach;