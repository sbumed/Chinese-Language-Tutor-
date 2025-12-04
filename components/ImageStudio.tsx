import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Spinner, ImageIcon } from './common/icons';

type AspectRatio = "1:1" | "3:4" | "4:3" | "9:16" | "16:9";
type ImageStyle = "การ์ตูนน่ารัก" | "ภาพวาดสีน้ำ" | "ภาพถ่ายสมจริง" | "ศิลปะพิกเซล" | "อนิเมะ";


const ImageStudio: React.FC = () => {
    const [prompt, setPrompt] = useState('ผักกาดขาว');
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
    const [style, setStyle] = useState<ImageStyle>('การ์ตูนน่ารัก');
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isBackendQuotaError, setIsBackendQuotaError] = useState(false);
    
    const aspectRatios: AspectRatio[] = ["1:1", "4:3", "3:4", "16:9", "9:16"];
    const imageStyles: ImageStyle[] = ["การ์ตูนน่ารัก", "ภาพวาดสีน้ำ", "ภาพถ่ายสมจริง", "ศิลปะพิกเซล", "อนิเมะ"];


    const handleGenerate = async () => {
        if (!prompt.trim()) {
            setError('กรุณาใส่คำอธิบายภาพ');
            return;
        }
        setIsLoading(true);
        setError(null);
        setIsBackendQuotaError(false);
        setImageUrl(null);

        try {
            const apiKey = (window as any).process?.env?.API_KEY;
            const ai = new GoogleGenAI({ apiKey: apiKey });
            
            // Step 1: Get Chinese, Pinyin, and English subject from the Thai prompt
            const multiPartPrompt = `
              For the Thai word "${prompt}", provide the following:
              1.  The Simplified Chinese translation.
              2.  The correct Pinyin with tone marks for the Chinese text.
              3.  The English translation.
              
              Return the response as a JSON object with keys "chinese", "pinyin", and "english". For example: {"chinese": "白菜", "pinyin": "bái cài", "english": "Chinese Cabbage"}`;
              
            const genResult = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: multiPartPrompt,
            });

            const resultJsonString = genResult.text.replace(/```json|```/g, '').trim();
            const { chinese: chineseText, pinyin: pinyinText, english: englishSubject } = JSON.parse(resultJsonString);

            if (!chineseText || !pinyinText || !englishSubject) {
                throw new Error("Failed to get all required text parts from AI.");
            }

            // Step 2: Map Thai style to English
            const styleMap: Record<ImageStyle, string> = {
                "การ์ตูนน่ารัก": "Cute cartoon",
                "ภาพวาดสีน้ำ": "Watercolor painting",
                "ภาพถ่ายสมจริง": "Photorealistic",
                "ศิลปะพิกเซล": "Pixel art",
                "อนิเมะ": "Anime"
            };
            const englishStyle = styleMap[style];

            // Step 3: Construct the final, robust image prompt in English
            const finalImagePrompt = `
              A cute vocabulary flashcard in a ${englishStyle} style. The main subject of the image is a "${englishSubject}". The background should be simple, uncluttered, and visually pleasing.
              
              Crucially, you MUST write the following three lines of text directly onto the image. The text must be large, centered, and very easy to read:
              
              ${chineseText}
              ${pinyinText}
              ${prompt}
            `;

            const response = await ai.models.generateImages({
                model: 'imagen-4.0-generate-001',
                prompt: finalImagePrompt,
                config: {
                    numberOfImages: 1,
                    outputMimeType: 'image/jpeg',
                    aspectRatio: aspectRatio,
                },
            });

            if (response.generatedImages && response.generatedImages.length > 0) {
                const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
                const url = `data:image/jpeg;base64,${base64ImageBytes}`;
                setImageUrl(url);
            } else {
                 setError('ไม่สามารถสร้างภาพได้ กรุณาลองอีกครั้ง');
            }
        } catch (err) {
            console.error('Error generating image:', err);
            const errorString = String(err);
            if (errorString.includes('RESOURCE_EXHAUSTED') || errorString.includes('quota')) {
                setError('เกิดข้อผิดพลาดเกี่ยวกับโควต้า API ของ Google');
                setIsBackendQuotaError(true);
            } else {
                 setError('เกิดข้อผิดพลาดในการสร้างภาพ');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleDownload = () => {
        if (!imageUrl) return;
        const link = document.createElement('a');
        link.href = imageUrl;
        const fileName = prompt.trim().toLowerCase().replace(/[\s\W_]+/g, '-').slice(0, 50) || 'gemini-image';
        link.download = `${fileName}.jpeg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };


    return (
        <div className="flex flex-col md:flex-row h-full p-4 md:p-6 gap-6">
            <div className="flex flex-col w-full md:w-1/3 md:min-w-[350px] space-y-6 bg-white/70 p-6 rounded-lg border border-gray-300">
                <header>
                    <h2 className="text-3xl md:text-[40px] font-bold text-red-700 flex flex-wrap items-baseline gap-3">
                        <span>สร้างภาพ</span>
                        <span className="text-xl md:text-3xl">生成图片</span>
                    </h2>
                    <p className="text-gray-500">สร้างบัตรคำศัพท์พร้อมภาพประกอบน่ารักๆ</p>
                </header>

                <div>
                    <label htmlFor="prompt" className="block mb-2 text-sm font-medium text-gray-700">คำศัพท์ภาษาไทย:</label>
                    <textarea
                        id="prompt"
                        rows={3}
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        className="w-full p-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-gray-800"
                        placeholder="เช่น แมว, โรงเรียน, กินข้าว"
                    />
                </div>
                
                <div>
                    <label className="block mb-2 text-sm font-medium text-gray-700">สไตล์รูปภาพ:</label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {imageStyles.map(s => (
                            <button
                                key={s}
                                onClick={() => setStyle(s)}
                                className={`py-2 px-1 text-xs md:text-sm rounded-lg border-2 transition-colors ${
                                    style === s
                                        ? 'bg-red-600 border-red-600 text-white'
                                        : 'border-gray-300 bg-white text-gray-700 hover:border-red-500'
                                }`}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <label className="block mb-2 text-sm font-medium text-gray-700">สัดส่วนภาพ:</label>
                    <div className="grid grid-cols-5 gap-2">
                        {aspectRatios.map(ratio => (
                            <button
                                key={ratio}
                                onClick={() => setAspectRatio(ratio)}
                                className={`py-2 rounded-lg border-2 transition-colors ${
                                    aspectRatio === ratio
                                        ? 'bg-red-600 border-red-600 text-white'
                                        : 'border-gray-300 bg-white text-gray-700 hover:border-red-500'
                                }`}
                            >
                                {ratio}
                            </button>
                        ))}
                    </div>
                </div>
                
                <div className="flex flex-col items-center pt-4">
                    <button
                        onClick={handleGenerate}
                        disabled={isLoading}
                        className="w-full p-3 bg-red-600 text-white font-bold rounded-lg disabled:bg-red-300 disabled:cursor-not-allowed hover:bg-red-700 transition-colors flex items-center justify-center"
                    >
                        {isLoading ? <Spinner className="text-white"/> : 'สร้างภาพ'}
                    </button>
                </div>

                 {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                 {isBackendQuotaError && (
                    <div className="text-sm text-center text-gray-800 mt-2 p-3 border border-yellow-400 bg-yellow-100/80 rounded-lg">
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

            <div className="flex-1 flex flex-col gap-4">
                <div className="flex-1 flex items-center justify-center bg-gray-900/10 border border-gray-300 rounded-lg overflow-hidden min-h-[300px] md:min-h-0">
                    {isLoading && (
                        <div className="text-center">
                            <Spinner />
                            <p className="mt-2 text-gray-500">กำลังสร้างบัตรคำศัพท์...</p>
                        </div>
                    )}
                    {!isLoading && imageUrl && (
                        <img src={imageUrl} alt={prompt} className="object-contain h-full w-full" />
                    )}
                    {!isLoading && !imageUrl && (
                        <div className="text-center text-gray-400 flex flex-col items-center">
                            <div className="w-16 h-16 text-gray-300">
                               <ImageIcon />
                            </div>
                            <p className="mt-2">บัตรคำศัพท์จะแสดงที่นี่</p>
                        </div>
                    )}
                </div>
                {imageUrl && !isLoading && (
                    <div className="flex flex-col gap-2">
                        <button
                            onClick={handleDownload}
                            className="w-full p-3 bg-red-500 text-white font-bold rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
                            aria-label="ดาวน์โหลดรูปภาพ"
                        >
                             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                            </svg>
                            <span>ดาวน์โหลดรูปภาพ</span>
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ImageStudio;