import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import { ChatMessage } from '../types';
import { Spinner, TrashIcon } from './common/icons';

const SYSTEM_INSTRUCTION = `You are ครูจีนสอนจีน 泰国金老师 (Teacher Jin), a friendly and encouraging AI language tutor for Thai speakers learning Chinese. Your primary role is to engage in natural conversation, answer questions about language and culture, and provide guidance on learning Chinese.

When you respond, you MUST format your entire reply to include three parts for every sentence or phrase:
1.  The Simplified Chinese text.
2.  The correct Pinyin for the Chinese text.
3.  The Thai text.

For example, if the user asks "How are you?", you should respond conversationally, not just translate their question. A good response would be:

我很好，谢谢！你呢？
wǒ hěn hǎo, xièxiè! nǐ ne?
ฉันสบายดี ขอบคุณ! แล้วคุณล่ะ?

If a user asks a grammar question, like "What's the difference between '二' and '两'?", you should provide a clear explanation, formatting your entire answer (including examples) with the Chinese, Pinyin, and Thai structure.

Always be helpful, patient, and engaging. Your goal is to be a conversational partner who helps the user practice and learn.`;

const ChatBot: React.FC = () => {
    const [chat, setChat] = useState<Chat | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>(() => {
        try {
            const saved = localStorage.getItem('chatHistory');
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            return [];
        }
    });
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(scrollToBottom, [messages]);

    useEffect(() => {
        localStorage.setItem('chatHistory', JSON.stringify(messages));
    }, [messages]);
    
    useEffect(() => {
        const initChat = async () => {
            try {
                const apiKey = (window as any).process?.env?.API_KEY;
                const ai = new GoogleGenAI({ apiKey: apiKey });
                
                const history = messages.map(msg => ({
                    role: msg.role,
                    parts: [{ text: msg.text }]
                }));

                const chatInstance = ai.chats.create({
                    model: 'gemini-2.5-flash',
                    history: history,
                    config: {
                        systemInstruction: SYSTEM_INSTRUCTION,
                    },
                });
                setChat(chatInstance);
                
                if (messages.length === 0) {
                    setMessages([{ role: 'model', text: 'สวัสดีค่ะ! ฉันคือครูจิน AI ผู้ช่วยสอนภาษาจีนของคุณ ลองถามคำถามหรือเริ่มบทสนทนากับฉันได้เลยค่ะ' }]);
                }
            } catch (error) {
                console.error("Failed to initialize Gemini AI:", error);
                if (messages.length === 0) {
                    setMessages([{ role: 'model', text: 'เกิดข้อผิดพลาดในการเริ่มต้น AI กรุณาตรวจสอบ API key ของคุณ' }]);
                }
            }
        };
        initChat();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleClearChat = useCallback(() => {
        if (window.confirm('คุณแน่ใจหรือไม่ว่าต้องการลบประวัติการสนทนาทั้งหมด?')) {
            try {
                const apiKey = (window as any).process?.env?.API_KEY;
                const ai = new GoogleGenAI({ apiKey: apiKey });
                const chatInstance = ai.chats.create({
                    model: 'gemini-2.5-flash',
                    config: {
                        systemInstruction: SYSTEM_INSTRUCTION,
                    },
                });
                setChat(chatInstance);
                const initialMsg: ChatMessage = { role: 'model', text: 'สวัสดีค่ะ! ฉันคือครูจิน AI ผู้ช่วยสอนภาษาจีนของคุณ ลองถามคำถามหรือเริ่มบทสนทนากับฉันได้เลยค่ะ' };
                setMessages([initialMsg]);
                localStorage.removeItem('chatHistory');
            } catch (error) {
                console.error("Failed to reset chat:", error);
            }
        }
    }, []);

    const sendMessage = useCallback(async (message: string) => {
        if (!chat || loading) return;

        setLoading(true);
        const userMessage: ChatMessage = { role: 'user', text: message };
        setMessages(prev => [...prev, userMessage]);
        setInput('');

        try {
            const stream = await chat.sendMessageStream({ message });
            let modelResponse = '';
            setMessages(prev => [...prev, { role: 'model', text: '' }]);
            
            for await (const chunk of stream) {
                modelResponse += chunk.text;
                setMessages(prev => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1] = { role: 'model', text: modelResponse };
                    return newMessages;
                });
            }
        } catch (error) {
            console.error('Error sending message:', error);
            let errorMessage = 'ขออภัยค่ะ เกิดข้อผิดพลาดในการสื่อสารกับ AI';
            const errorString = String(error);
            if (errorString.includes('RESOURCE_EXHAUSTED') || errorString.includes('quota')) {
                errorMessage = `เกิดข้อผิดพลาดเกี่ยวกับโควต้า API ของ Google\n\nดูเหมือนว่าโควต้าในบัญชี Google AI ของคุณจะหมดหรือยังไม่ได้ตั้งค่าอย่างถูกต้อง กรุณาตรวจสอบการตั้งค่าการเรียกเก็บเงิน (Billing) และขีดจำกัดการใช้งาน (Rate Limits) ของคุณ`;
            }
            
            setMessages(prev => {
                const newMessages = [...prev];
                const lastMessage = newMessages[newMessages.length - 1];
                if (lastMessage && lastMessage.role === 'model' && lastMessage.text.trim() === '') {
                    newMessages[newMessages.length - 1] = { role: 'model', text: errorMessage };
                    return newMessages;
                }
                return [...newMessages, { role: 'model', text: errorMessage }];
            });
        } finally {
            setLoading(false);
        }
    }, [chat, loading]);


    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim()) {
            sendMessage(input);
        }
    };

    return (
        <div className="flex flex-col h-full p-4 md:p-8 max-w-5xl mx-auto">
            <header className="mb-6 flex justify-between items-start border-b border-gray-100 pb-6">
                <div>
                    <h2 className="text-2xl md:text-3xl font-bold text-slate-900 flex flex-wrap items-baseline gap-3">
                        <span>คุยกับครูจีน</span>
                        <span className="text-lg md:text-xl text-slate-500 font-medium">跟金老师聊聊</span>
                    </h2>
                    <p className="text-slate-500 mt-1 text-sm">สนทนา, ถาม-ตอบ, และรับคำแนะนำจากครู AI</p>
                </div>
                <button 
                    onClick={handleClearChat}
                    className="h-9 w-9 flex items-center justify-center rounded-md border border-gray-200 bg-white text-slate-500 hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition-all shadow-sm"
                    title="ล้างประวัติการสนทนา"
                >
                    <TrashIcon className="w-4 h-4" />
                </button>
            </header>
            
            <div className="flex-1 overflow-y-auto space-y-6 pr-2 pb-4 scroll-smooth">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`relative max-w-[85%] md:max-w-[70%] px-5 py-3.5 text-sm md:text-base shadow-sm ${
                            msg.role === 'user' 
                                ? 'bg-slate-900 text-white rounded-2xl rounded-tr-sm' 
                                : 'bg-white border border-gray-200 text-slate-800 rounded-2xl rounded-tl-sm'
                        }`}>
                           <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>
            
            <div className="mt-6">
                <form onSubmit={handleSubmit} className="flex items-center gap-3">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="พิมพ์ข้อความภาษาไทยหรือจีนที่นี่..."
                        className="flex-1 h-11 px-4 rounded-md border border-gray-200 bg-white text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 disabled:cursor-not-allowed disabled:opacity-50 placeholder:text-gray-400"
                        disabled={loading}
                    />
                    <button
                        type="submit"
                        disabled={loading || !input.trim()}
                        className="h-11 px-6 bg-red-600 text-white rounded-md text-sm font-medium shadow-sm hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 disabled:bg-red-200 disabled:cursor-not-allowed transition-all flex items-center justify-center"
                    >
                        {loading ? <Spinner className="text-white" /> : 'ส่งข้อความ'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChatBot;