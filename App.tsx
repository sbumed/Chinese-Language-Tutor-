import React, { useState, useMemo, useEffect } from 'react';
import ChatBot from './components/ChatBot';
import LiveConvo from './components/LiveConvo';
import PronunciationCoach from './components/PronunciationCoach';
import ImageStudio from './components/ImageStudio';
import ThinkingStudio from './components/ThinkingStudio';
import Dictionary from './components/Dictionary';
import { ChatIcon, PeopleIcon, Mic3DIcon, ImageIcon, QuestionMarkIcon, DictionaryIcon, DownloadIcon, KeyIcon, Spinner } from './components/common/icons';

type Tab = 'chat' | 'live' | 'pronunciation' | 'image' | 'thinking' | 'dictionary';

// Ensure process.env exists immediately at module scope
if (typeof window !== 'undefined') {
    (window as any).process = (window as any).process || { env: {} };
    (window as any).process.env = (window as any).process.env || {};
    
    // Try to restore key immediately to avoid race conditions
    try {
        const storedKey = localStorage.getItem('gemini_api_key');
        if (storedKey && !(window as any).process.env.API_KEY) {
            (window as any).process.env.API_KEY = storedKey;
        }
    } catch (e) {
        console.warn("Failed to access localStorage during init");
    }
}

const ApiKeyModal: React.FC<{ onSave: (key: string) => void }> = ({ onSave }) => {
    const [key, setKey] = useState('');
    
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-4 border border-gray-200 animate-in zoom-in-95 duration-200">
                <div className="flex flex-col items-center mb-6">
                    <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-3 text-red-600">
                        <KeyIcon className="w-6 h-6" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900">ตั้งค่า API Key</h2>
                    <p className="text-sm text-slate-500 text-center mt-2">
                        กรุณาระบุ Google Gemini API Key ของคุณเพื่อเริ่มใช้งาน<br/>
                        (ข้อมูลจะถูกเก็บไว้ในเบราว์เซอร์ของคุณเท่านั้น)
                    </p>
                </div>
                
                <div className="space-y-4">
                    <div>
                        <label htmlFor="apiKey" className="block text-sm font-medium text-slate-700 mb-1">API Key</label>
                        <input
                            id="apiKey"
                            type="password"
                            value={key}
                            onChange={(e) => setKey(e.target.value)}
                            placeholder="วาง API Key ของคุณที่นี่..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                        />
                    </div>
                    
                    <button
                        onClick={() => key.trim() && onSave(key.trim())}
                        disabled={!key.trim()}
                        className="w-full bg-red-600 text-white py-2 px-4 rounded-md font-medium hover:bg-red-700 transition-colors disabled:bg-red-300 disabled:cursor-not-allowed"
                    >
                        เริ่มใช้งาน
                    </button>
                    
                    <div className="text-center pt-2">
                        <a 
                            href="https://aistudio.google.com/app/apikey" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 hover:text-blue-800 hover:underline"
                        >
                            ยังไม่มี API Key? รับ API Key ที่นี่
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
};

const App: React.FC = () => {
    const [activeTab, setActiveTab] = useState<Tab>(() => {
        const saved = localStorage.getItem('activeTab');
        return (saved as Tab) || 'chat';
    });
    const [showToast, setShowToast] = useState(false);
    const [isApiKeySet, setIsApiKeySet] = useState(false);
    const [isCheckingKey, setIsCheckingKey] = useState(true);

    useEffect(() => {
        const checkKey = () => {
            // 1. Check if key is already in process.env (e.g. from module init or build)
            const envKey = (window as any).process?.env?.API_KEY;
            if (envKey && envKey.length > 10) {
                setIsApiKeySet(true);
                setIsCheckingKey(false);
                return;
            }

            // 2. Check localStorage explicitly (fallback)
            const storedKey = localStorage.getItem('gemini_api_key');
            if (storedKey) {
                if (!(window as any).process) (window as any).process = { env: {} };
                if (!(window as any).process.env) (window as any).process.env = {};
                (window as any).process.env.API_KEY = storedKey;
                setIsApiKeySet(true);
            } else {
                setIsApiKeySet(false);
            }
            setIsCheckingKey(false);
        };
        
        checkKey();
    }, []);

    useEffect(() => {
        localStorage.setItem('activeTab', activeTab);
    }, [activeTab]);

    const handleSaveKey = (key: string) => {
        localStorage.setItem('gemini_api_key', key);
        if (!(window as any).process) (window as any).process = { env: {} };
        if (!(window as any).process.env) (window as any).process.env = {};
        (window as any).process.env.API_KEY = key;
        setIsApiKeySet(true);
    };

    const handleChangeKey = () => {
        if (confirm('คุณต้องการเปลี่ยน API Key ใช่หรือไม่?')) {
            localStorage.removeItem('gemini_api_key');
            // Clear from process.env as well
            if ((window as any).process?.env) {
                (window as any).process.env.API_KEY = '';
            }
            setIsApiKeySet(false);
        }
    };

    const handleExportData = () => {
        try {
            const data = {
                activeTab,
                chatHistory: JSON.parse(localStorage.getItem('chatHistory') || '[]'),
                liveHistory: JSON.parse(localStorage.getItem('liveHistory') || '[]'),
                thinkingPrompt: localStorage.getItem('thinkingPrompt'),
                thinkingResponse: localStorage.getItem('thinkingResponse'),
                exportedAt: new Date().toISOString(),
                // Do NOT export API key for security
            };

            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `gemini-tutor-backup-${new Date().toISOString().slice(0, 10)}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            setShowToast(true);
            setTimeout(() => setShowToast(false), 3000);
        } catch (error) {
            console.error("Export failed:", error);
            alert("เกิดข้อผิดพลาดในการส่งออกข้อมูล");
        }
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'chat':
                return <ChatBot />;
            case 'live':
                return <LiveConvo />;
            case 'pronunciation':
                return <PronunciationCoach />;
            case 'image':
                return <ImageStudio />;
            case 'thinking':
                return <ThinkingStudio />;
            case 'dictionary':
                return <Dictionary />;
            default:
                return <ChatBot />;
        }
    };

    const tabs = useMemo(() => [
        { 
            id: 'chat', 
            name: (
                <div className="flex flex-col items-start text-left">
                    <span className="font-medium">คุยกับครูจีน</span>
                    <span className="text-xs text-muted-foreground opacity-80 font-normal">跟金老师聊聊</span>
                </div>
            ), 
            icon: <ChatIcon /> 
        },
        { 
            id: 'live', 
            name: (
                <div className="flex flex-col items-start text-left">
                    <span className="font-medium">สนทนาสด</span>
                    <span className="text-xs text-muted-foreground opacity-80 font-normal">线上交流</span>
                </div>
            ), 
            icon: <PeopleIcon /> 
        },
        { 
            id: 'pronunciation', 
            name: (
                <div className="flex flex-col items-start text-left">
                    <span className="font-medium">ฝึกออกเสียง</span>
                    <span className="text-xs text-muted-foreground opacity-80 font-normal">练习发音</span>
                </div>
            ), 
            icon: <Mic3DIcon /> 
        },
        { 
            id: 'image', 
            name: (
                <div className="flex flex-col items-start text-left">
                    <span className="font-medium">สร้างภาพ</span>
                    <span className="text-xs text-muted-foreground opacity-80 font-normal">生成图片</span>
                </div>
            ), 
            icon: <ImageIcon /> 
        },
        { 
            id: 'thinking', 
            name: (
                <div className="flex flex-col items-start text-left">
                    <span className="font-medium">โจทย์ซับซ้อน</span>
                    <span className="text-xs text-muted-foreground opacity-80 font-normal">复杂题</span>
                </div>
            ), 
            icon: <QuestionMarkIcon /> 
        },
        { 
            id: 'dictionary', 
            name: (
                <div className="flex flex-col items-start text-left">
                    <span className="font-medium">พจนานุกรม</span>
                    <span className="text-xs text-muted-foreground opacity-80 font-normal">词典</span>
                </div>
            ), 
            icon: <DictionaryIcon /> 
        },
    ], []);

    if (isCheckingKey) {
        return <div className="h-screen w-screen flex items-center justify-center bg-gray-50"><Spinner className="w-8 h-8 text-red-600" /></div>;
    }

    return (
        <div className="flex h-screen bg-gray-50/50 font-sans text-slate-900">
            {!isApiKeySet && <ApiKeyModal onSave={handleSaveKey} />}
            
            {/* Sidebar */}
            <aside className="w-20 md:w-64 bg-white border-r border-gray-200 flex flex-col p-4 transition-all duration-300 shadow-sm">
                <header className="mb-6 hidden md:flex flex-col items-center text-center">
                    <div className="w-20 h-20 mb-3 rounded-full overflow-hidden bg-red-50 p-1 border border-red-100 shadow-sm">
                         <img src="https://i.postimg.cc/nrZcvwyL/r-chya.png" alt="Logo" className="w-full h-full object-cover" />
                    </div>
                    <h1 className="text-lg font-bold text-slate-800">ครูจีนสอนจีน</h1>
                    <h2 className="text-sm text-red-600 font-medium">AI Language Tutor</h2>
                </header>
                
                <nav className="flex-grow space-y-1">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as Tab)}
                            disabled={!isApiKeySet}
                            className={`group flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-all duration-200 ease-in-out outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
                                activeTab === tab.id
                                    ? 'bg-red-50 text-red-600 shadow-sm'
                                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                            }`}
                        >
                            <span className={`w-5 h-5 flex-shrink-0 transition-colors ${activeTab === tab.id ? 'text-red-600' : 'text-slate-400 group-hover:text-slate-600'}`}>
                                {tab.icon}
                            </span>
                            <div className="hidden md:block">{tab.name}</div>
                        </button>
                    ))}
                </nav>
                
                <div className="mt-auto pt-4 border-t border-gray-100 space-y-2">
                     <button
                        onClick={handleChangeKey}
                        className="flex items-center justify-center md:justify-start w-full px-3 py-2 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors duration-200 text-xs md:text-sm font-medium border border-transparent hover:border-slate-200"
                        title="ตั้งค่า API Key"
                    >
                        <span className="w-5 h-5 flex-shrink-0"><KeyIcon /></span>
                        <span className="ml-3 hidden md:block">ตั้งค่า API Key</span>
                    </button>
                     <button
                        onClick={handleExportData}
                        disabled={!isApiKeySet}
                        className="flex items-center justify-center md:justify-start w-full px-3 py-2 rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors duration-200 text-sm font-medium border border-transparent hover:border-slate-200"
                        title="Export JSON"
                    >
                        <span className="w-5 h-5 flex-shrink-0"><DownloadIcon /></span>
                        <span className="ml-3 hidden md:block">Export Data</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-hidden relative">
                {isApiKeySet ? (
                    <div className="h-full w-full overflow-y-auto bg-white/50">
                        {renderContent()}
                    </div>
                ) : (
                    <div className="h-full w-full flex items-center justify-center bg-gray-50">
                        <div className="text-center text-slate-400">
                            <div className="w-16 h-16 mx-auto mb-4 text-slate-300">
                                <KeyIcon className="w-full h-full" />
                            </div>
                            <p>กรุณาตั้งค่า API Key เพื่อเริ่มใช้งาน</p>
                        </div>
                    </div>
                )}

                {/* Shadcn-style Toast */}
                {showToast && (
                    <div className="absolute bottom-4 right-4 z-50 animate-in slide-in-from-bottom-5 fade-in duration-300">
                        <div className="bg-slate-900 text-white px-4 py-3 rounded-md shadow-lg flex items-center gap-3 text-sm font-medium">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-green-400">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                            </svg>
                            <span>Exported data successfully</span>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default App;