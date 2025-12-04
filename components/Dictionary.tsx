import React, { useState } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import { Spinner } from './common/icons';

interface DictionaryResult {
    chinese: string;
    pinyin: string;
    definition: string;
    examples: {
        chinese: string;
        pinyin: string;
        thai: string;
    }[];
}

const Dictionary: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('สวัสดี');
    const [result, setResult] = useState<DictionaryResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isBackendQuotaError, setIsBackendQuotaError] = useState(false);

    const handleSearch = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!searchTerm.trim()) {
            setError('กรุณาป้อนคำที่ต้องการค้นหา');
            return;
        }
        setIsLoading(true);
        setError(null);
        setIsBackendQuotaError(false);
        setResult(null);

        try {
            const apiKey = (window as any).process?.env?.API_KEY;
            const ai = new GoogleGenAI({ apiKey: apiKey });

            const responseSchema = {
                type: Type.OBJECT,
                properties: {
                    chinese: { type: Type.STRING, description: 'The Chinese translation of the Thai word.' },
                    pinyin: { type: Type.STRING, description: 'The Pinyin with tone marks for the Chinese word.' },
                    definition: { type: Type.STRING, description: 'A detailed explanation of the word in Thai, including part of speech.' },
                    examples: {
                        type: Type.ARRAY,
                        description: 'At least two example sentences using the word.',
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                chinese: { type: Type.STRING, description: 'The example sentence in simplified Chinese.' },
                                pinyin: { type: Type.STRING, description: 'The Pinyin for the example sentence.' },
                                thai: { type: Type.STRING, description: 'The Thai translation of the example sentence.' }
                            },
                             required: ['chinese', 'pinyin', 'thai']
                        }
                    }
                },
                required: ['chinese', 'pinyin', 'definition', 'examples']
            };

            const prompt = `Provide a dictionary entry for the Thai word "${searchTerm}". The entry is for a Thai speaker learning Chinese. Provide a clear definition and useful examples.`;

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: {
                    responseMimeType: 'application/json',
                    responseSchema: responseSchema,
                },
            });

            const jsonString = response.text.trim();
            const parsedResult: DictionaryResult = JSON.parse(jsonString);
            setResult(parsedResult);
        } catch (err) {
            console.error('Error fetching dictionary entry:', err);
            const errorString = String(err);
            if (errorString.includes('RESOURCE_EXHAUSTED') || errorString.includes('quota')) {
                setError('เกิดข้อผิดพลาดเกี่ยวกับโควต้า API ของ Google');
                setIsBackendQuotaError(true);
            } else {
                setError('ไม่พบคำศัพท์ที่ค้นหา หรือเกิดข้อผิดพลาด กรุณาลองใหม่');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full p-4 md:p-6">
            <header className="mb-4">
                <h2 className="text-3xl md:text-[40px] font-bold text-red-700 flex flex-wrap items-baseline gap-3">
                    <span>พจนานุกรม</span>
                    <span className="text-xl md:text-3xl">词典</span>
                </h2>
                <p className="text-gray-500">ค้นหาคำศัพท์, พินอิน, ความหมาย และตัวอย่างประโยค</p>
            </header>
            
            <form onSubmit={handleSearch} className="flex items-center gap-2 mb-6">
                <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="ป้อนคำภาษาไทยที่นี่..."
                    className="flex-1 p-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-gray-800"
                    disabled={isLoading}
                />
                <button
                    type="submit"
                    disabled={isLoading || !searchTerm.trim()}
                    className="p-3 bg-red-600 text-white rounded-lg disabled:bg-red-300 disabled:cursor-not-allowed hover:bg-red-700 transition-colors flex items-center justify-center"
                >
                    {isLoading ? <Spinner className="text-white" /> : (
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                        </svg>
                    )}
                </button>
            </form>

            <div className="flex-1 bg-white/70 border border-gray-300 rounded-lg p-4 md:p-6 overflow-y-auto">
                {isLoading && (
                    <div className="text-center flex flex-col items-center justify-center h-full">
                        <Spinner />
                        <p className="mt-2 text-gray-500">กำลังค้นหา...</p>
                    </div>
                )}
                {error && !isLoading && (
                     <div className="text-center flex flex-col items-center justify-center h-full gap-4">
                        <p className="text-red-500">{error}</p>
                        {isBackendQuotaError && (
                            <div className="text-sm text-gray-800 p-3 border border-yellow-400 bg-yellow-100/80 rounded-lg max-w-md">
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
                {!isLoading && !error && result && (
                    <div className="space-y-6">
                        <div>
                            <h3 className="text-4xl font-bold text-red-700">{result.chinese}</h3>
                            <p className="text-xl text-gray-500 mt-1">{result.pinyin}</p>
                        </div>
                        <div className="border-t border-gray-300 pt-4">
                            <h4 className="text-lg font-semibold text-gray-800 mb-2">ความหมาย</h4>
                            <p className="text-gray-700">{result.definition}</p>
                        </div>
                        <div className="border-t border-gray-300 pt-4">
                            <h4 className="text-lg font-semibold text-gray-800 mb-2">ตัวอย่างประโยค</h4>
                            <ul className="space-y-4">
                                {result.examples.map((ex, index) => (
                                    <li key={index} className="p-3 bg-red-50 rounded-md border-l-4 border-red-500">
                                        <p className="text-lg text-gray-900">{ex.chinese}</p>
                                        <p className="text-md text-gray-500">{ex.pinyin}</p>
                                        <p className="text-md text-gray-700 mt-1"><strong>ไทย:</strong> {ex.thai}</p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                )}
                {!isLoading && !error && !result && (
                    <div className="text-center text-gray-400 flex flex-col items-center justify-center h-full">
                        <p>ผลการค้นหาจะปรากฏที่นี่</p>
                        <p className="text-sm mt-1">ลองค้นหาคำว่า "สวัสดี"</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dictionary;