import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Spinner, QuestionMarkIcon } from './common/icons';

const ThinkingStudio: React.FC = () => {
    const [prompt, setPrompt] = useState(() => {
        return localStorage.getItem('thinkingPrompt') || 'อธิบายความแตกต่างของไวยากรณ์ระหว่างการใช้ "了" (le) สองตัวในประโยคภาษาจีน พร้อมยกตัวอย่างที่ซับซ้อนสำหรับผู้เรียนขั้นสูง';
    });
    const [response, setResponse] = useState(() => {
        return localStorage.getItem('thinkingResponse') || '';
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isBackendQuotaError, setIsBackendQuotaError] = useState(false);

    useEffect(() => {
        localStorage.setItem('thinkingPrompt', prompt);
    }, [prompt]);

    useEffect(() => {
        localStorage.setItem('thinkingResponse', response);
    }, [response]);

    const handleSubmit = async () => {
        if (!prompt.trim()) {
            setError('กรุณาใส่คำถามหรือคำสั่ง');
            return;
        }
        setIsLoading(true);
        setError(null);
        setIsBackendQuotaError(false);
        setResponse('');

        try {
            const apiKey = (window as any).process?.env?.API_KEY;
            const ai = new GoogleGenAI({ apiKey: apiKey });
            const fullPrompt = `${prompt}\n\n(Important: If you use any Chinese examples, you must use simplified Chinese characters.)`;
            const result = await ai.models.generateContent({
                model: 'gemini-3-pro-preview',
                contents: fullPrompt,
                config: {
                    thinkingConfig: { thinkingBudget: 32768 },
                },
            });

            setResponse(result.text);
        } catch (err) {
            console.error('Error in Thinking Studio:', err);
            const errorString = String(err);
            if (errorString.includes('RESOURCE_EXHAUSTED') || errorString.includes('quota')) {
                setError('เกิดข้อผิดพลาดเกี่ยวกับโควต้า API ของ Google');
                setIsBackendQuotaError(true);
            } else {
                setError('เกิดข้อผิดพลาดในการประมวลผลคำขอที่ซับซ้อน');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full p-4 md:p-8 max-w-5xl mx-auto">
            <header className="mb-6 border-b border-gray-100 pb-6">
                <h2 className="text-2xl md:text-3xl font-bold text-slate-900 flex flex-wrap items-baseline gap-3">
                    <span>โจทย์ซับซ้อน</span>
                    <span className="text-lg md:text-xl text-slate-500 font-medium">复杂题</span>
                </h2>
                <p className="text-slate-500 mt-1 text-sm">ใช้ Gemini 2.5 Pro พร้อม Thinking Mode สำหรับการวิเคราะห์เชิงลึก</p>
            </header>
            
            <div className="flex flex-col flex-1 gap-6 min-h-0">
                <div className="flex flex-col gap-3">
                    <label htmlFor="complex-prompt" className="text-sm font-medium text-slate-700">
                        คำถามหรือคำสั่ง
                    </label>
                    <div className="relative">
                        <textarea
                            id="complex-prompt"
                            rows={5}
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            className="flex w-full rounded-md border border-gray-200 bg-white px-4 py-3 text-sm shadow-sm placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                            placeholder="ป้อนคำถามเชิงลึกเกี่ยวกับภาษาศาสตร์, การเปรียบเทียบวัฒนธรรม, หรือการสร้างแผนการเรียนรู้..."
                        />
                        <div className="absolute bottom-3 right-3">
                             <button
                                onClick={handleSubmit}
                                disabled={isLoading}
                                className="h-9 px-4 bg-slate-900 text-white rounded-md text-sm font-medium shadow hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 disabled:bg-slate-200 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                            >
                                {isLoading ? <><Spinner className="text-white w-3 h-3"/> <span>Thinking...</span></> : 'Submit Request'}
                            </button>
                        </div>
                    </div>
                </div>
               
                {error && <p className="text-red-500 text-sm font-medium">{error}</p>}
                {isBackendQuotaError && (
                    <div className="text-sm text-slate-800 p-4 border border-yellow-200 bg-yellow-50 rounded-md">
                        <p className="font-bold text-yellow-800">Quota Exceeded</p>
                        <p className="text-yellow-700 mt-1">Please check your Google AI billing settings.</p>
                    </div>
                 )}
                
                <div className="flex-1 rounded-md border border-gray-200 bg-white shadow-sm p-6 overflow-y-auto relative">
                    {isLoading && (
                         <div className="absolute inset-0 bg-white/80 flex flex-col items-center justify-center z-10">
                            <div className="bg-white p-4 rounded-full shadow-lg border border-gray-100">
                                <Spinner className="w-8 h-8 text-slate-900" />
                            </div>
                            <p className="mt-4 text-sm font-medium text-slate-600 animate-pulse">AI is thinking deeply...</p>
                        </div>
                    )}
                    {response ? (
                        <div className="prose prose-slate max-w-none">
                            <div className="whitespace-pre-wrap text-slate-800 leading-relaxed">{response}</div>
                        </div>
                    ) : (
                        !isLoading && (
                            <div className="flex flex-col items-center justify-center h-full text-slate-400">
                                <QuestionMarkIcon />
                                <p className="mt-2 text-sm">Response will appear here</p>
                            </div>
                        )
                    )}
                </div>
            </div>
        </div>
    );
};

export default ThinkingStudio;