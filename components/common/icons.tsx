import React from 'react';

// Common defs for shadows and reused gradients to be included in SVGs
const CommonDefs = () => (
    <defs>
        <filter id="dropShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="1" />
            <feOffset dx="0" dy="2" result="offsetblur" />
            <feComponentTransfer>
                <feFuncA type="linear" slope="0.3" />
            </feComponentTransfer>
            <feMerge>
                <feMergeNode />
                <feMergeNode in="SourceGraphic" />
            </feMerge>
        </filter>
        <linearGradient id="redGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#B91C1C" />
        </linearGradient>
        <linearGradient id="blueGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
        <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FCD34D" />
            <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <radialGradient id="sphereGrad" cx="30%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="violetGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#A78BFA" />
            <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
    </defs>
);

export const ChatIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" className="w-full h-full">
        <CommonDefs />
        <g filter="url(#dropShadow)">
            {/* Bubble Tail Depth */}
            <path d="M6 19 L4 22 L9 20" fill="#1E3A8A" />
            {/* Main Bubble Depth */}
            <rect x="2" y="3.5" width="20" height="16" rx="4" fill="#1D4ED8" />
            {/* Main Bubble Face */}
            <path d="M2 3C2 3 22 3 22 3C22 3 22 17 22 17C22 17 22 17 22 17C22 19.2091 20.2091 21 18 21H9L4 24V21H6C3.79086 21 2 19.2091 2 17V7C2 4.79086 3.79086 3 6 3H18" fill="url(#blueGrad)" opacity="0"/> 
            {/* Using a simpler shape for 3D consistency */}
            <rect x="2" y="2" width="20" height="16" rx="4" fill="url(#blueGrad)" />
            <path d="M6 18 L3 21 V15" fill="url(#blueGrad)" stroke="#3B82F6" strokeWidth="0" />
            
            {/* Highlight */}
            <path d="M4 4H20C21.1 4 22 4.9 22 6V10C22 10 4 10 4 10V4Z" fill="white" fillOpacity="0.2" />
            
            {/* Lines */}
            <rect x="6" y="6" width="12" height="2" rx="1" fill="white" fillOpacity="0.9" />
            <rect x="6" y="10" width="8" height="2" rx="1" fill="white" fillOpacity="0.9" />
        </g>
    </svg>
);

export const MicIcon: React.FC = () => (
    <Mic3DIcon />
);

export const PeopleIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" className="w-full h-full">
        <CommonDefs />
        <g filter="url(#dropShadow)">
            {/* Person 2 (Behind) - Blue Theme */}
            <circle cx="16" cy="9" r="3.5" fill="#1E40AF" />
            <circle cx="16" cy="9" r="3.5" fill="url(#sphereGrad)" opacity="0.3" />
            <path d="M12.5 21V14C12.5 14 12.5 13 16 13C19.5 13 19.5 14 19.5 14V21" fill="url(#blueGrad)" />
            
            {/* Person 1 (Front) - Red Theme */}
            <circle cx="9" cy="10" r="4" fill="#B91C1C" />
            <circle cx="9" cy="10" r="4" fill="url(#sphereGrad)" opacity="0.3" />
            <path d="M4 22V15C4 13.5 5.5 13 9 13C12.5 13 14 13.5 14 15V22" fill="url(#redGrad)" />
            
            {/* Highlight P1 */}
            <ellipse cx="9" cy="14.5" rx="3" ry="1.5" fill="white" fillOpacity="0.2" />
        </g>
    </svg>
);

export const SoundWaveIcon: React.FC = () => (
    <Mic3DIcon />
);

export const Mic3DIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-full h-full" fill="none">
        <defs>
            <radialGradient id="micGrad" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(12 7) rotate(90) scale(6 5)">
                <stop stopColor="#EF4444" />
                <stop offset="1" stopColor="#991B1B" />
            </radialGradient>
            <filter id="micShadow" x="-2" y="-2" width="28" height="28">
                <feDropShadow dx="0" dy="2" stdDeviation="1.5" floodOpacity="0.3" />
            </filter>
            <linearGradient id="metalGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#E5E7EB" />
                <stop offset="1" stopColor="#9CA3AF" />
            </linearGradient>
        </defs>
        <g filter="url(#micShadow)">
            {/* Stand Base */}
            <ellipse cx="12" cy="21" rx="5" ry="2" fill="#4B5563" />
            <path d="M12 17V21" stroke="#6B7280" strokeWidth="2.5" strokeLinecap="round" />
            
            {/* U-Bracket */}
            <path d="M8 10V11C8 13.2 9.8 15 12 15C14.2 15 16 13.2 16 11V10" stroke="url(#metalGrad)" strokeWidth="2" strokeLinecap="round"/>
            
            {/* Mic Capsule - 3D cylinder feel */}
            <rect x="8.5" y="2" width="7" height="12" rx="3.5" fill="url(#micGrad)" />
            
            {/* Grill pattern */}
            <path d="M9.5 4H14.5 M9 6H15 M9 8H15 M9.5 10H14.5" stroke="rgba(255,255,255,0.2)" strokeWidth="1" strokeLinecap="round" />
            
            {/* Specular highlight */}
            <path d="M10.5 3C10.5 3 11 3 11.5 3C12 3 13.5 4 13.5 4" stroke="white" strokeWidth="1" strokeLinecap="round" opacity="0.5" />
        </g>
    </svg>
);

export const ImageIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" className="w-full h-full">
        <CommonDefs />
        <g filter="url(#dropShadow)">
            {/* Photo Paper */}
            <rect x="3" y="3" width="18" height="18" rx="1" fill="#F3F4F6" />
            <path d="M3 20C3 20 21 20 21 20" stroke="#D1D5DB" strokeWidth="1" />
            
            {/* Image Area */}
            <rect x="5" y="5" width="14" height="12" fill="#BFDBFE" />
            
            {/* Mountains */}
            <path d="M5 17L9 11L13 17H5Z" fill="#1E40AF" />
            <path d="M11 17L15 10L19 17H11Z" fill="#2563EB" />
            
            {/* Sun */}
            <circle cx="16" cy="8" r="2" fill="#FCD34D" />
            
            {/* Glossy Overlay */}
            <path d="M3 3L10 21L21 3H3Z" fill="white" fillOpacity="0.1" />
        </g>
    </svg>
);

export const BrainIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" className="w-full h-full">
        <defs>
            <radialGradient id="brainGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FBCFE8" />
                <stop offset="100%" stopColor="#DB2777" />
            </radialGradient>
            <filter id="brainShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="2" stdDeviation="1" floodOpacity="0.3" />
            </filter>
        </defs>
        <g filter="url(#brainShadow)">
            {/* Left Lobe */}
            <path d="M12 21C9 21 4 19 4 12C4 5 9 4 12 4" fill="url(#brainGrad)" />
            <path d="M12 21C15 21 20 19 20 12C20 5 15 4 12 4" fill="#BE185D" />
            
            {/* Lobe separation highlight */}
            <path d="M12 4V21" stroke="#9D174D" strokeWidth="1" strokeOpacity="0.5" />
            
            {/* Gyri / Folds */}
            <path d="M7 8C6 9 6 11 7 12" stroke="#9D174D" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            <path d="M17 8C18 9 18 11 17 12" stroke="#FBCFE8" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            <path d="M8 15C9 16 11 16 12 15" stroke="#9D174D" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            
            {/* Specular */}
            <ellipse cx="8" cy="9" rx="2" ry="1" fill="white" fillOpacity="0.3" />
            <ellipse cx="16" cy="9" rx="2" ry="1" fill="white" fillOpacity="0.3" />
        </g>
    </svg>
);

export const QuestionMarkIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" className="w-full h-full">
        <CommonDefs />
        <g filter="url(#dropShadow)">
             {/* Depth/Shadow Layer */}
             <path d="M12 2C15.866 2 19 5.13401 19 9C19 12.397 16.6416 15.2361 13.5 15.8779V17H10.5V15.5C10.5 13.963 11.4556 12.5831 12.8851 12.0357C14.1407 11.5551 15 10.3663 15 9C15 7.34315 13.6569 6 12 6C10.3431 6 9 7.34315 9 9H5C5 5.13401 8.13401 2 12 2Z" fill="#1E3A8A" transform="translate(1, 2)" />
             <circle cx="12" cy="21" r="2.5" fill="#1E3A8A" transform="translate(1, 1)"/>

             {/* Main Layer */}
             <path d="M12 2C15.866 2 19 5.13401 19 9C19 12.397 16.6416 15.2361 13.5 15.8779V17H10.5V15.5C10.5 13.963 11.4556 12.5831 12.8851 12.0357C14.1407 11.5551 15 10.3663 15 9C15 7.34315 13.6569 6 12 6C10.3431 6 9 7.34315 9 9H5C5 5.13401 8.13401 2 12 2Z" fill="url(#blueGrad)" />
             <circle cx="12" cy="21" r="2.5" fill="url(#blueGrad)" />
             
             {/* Shine/Highlight */}
             <path d="M12 3C14.5 3 16.5 4.5 16.5 7" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.3" fill="none"/>
             <circle cx="13.5" cy="20.5" r="0.8" fill="white" opacity="0.3" />
        </g>
    </svg>
);

export const ListenIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" className="w-full h-full">
        <CommonDefs />
        <g filter="url(#dropShadow)">
            {/* Speaker Box */}
            <path d="M14 3L6 9H3C2.4 9 2 9.4 2 10V14C2 14.6 2.4 15 3 15H6L14 21V3Z" fill="url(#redGrad)" />
            <path d="M14 3L14 21L15 20L15 4Z" fill="#7F1D1D" />
            
            {/* Inner Cone */}
            <path d="M11 12L6 14V10L11 12Z" fill="#7F1D1D" opacity="0.3" />
            
            {/* Sound Waves 3D */}
            <path d="M17 7C19 9 19 15 17 17" stroke="url(#goldGrad)" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M20 4C23 7 23 17 20 20" stroke="url(#goldGrad)" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
        </g>
    </svg>
);

export const DictionaryIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" className="w-full h-full">
        <CommonDefs />
        <g filter="url(#dropShadow)">
            {/* Back Cover */}
            <path d="M6 6H18V20H6Z" fill="#1E3A8A" transform="translate(2, 2)" />
            
            {/* Pages Block */}
            <path d="M6 5H17V19H6Z" fill="#F3F4F6" transform="translate(1, 1)" />
            <path d="M17 5L18 6V20L17 19V5Z" fill="#D1D5DB" transform="translate(1, 1)" />
            <path d="M6 19L7 20H18L17 19H6Z" fill="#9CA3AF" transform="translate(1, 1)" />
            
            {/* Front Cover */}
            <path d="M5 4H17C17.55 4 18 4.45 18 5V19C18 19.55 17.55 20 17 20H5C4.45 20 4 19.55 4 19V5C4 4.45 4.45 4 5 4Z" fill="url(#blueGrad)" />
            
            {/* Spine Highlight */}
            <rect x="5" y="4" width="2" height="16" fill="white" fillOpacity="0.1" />
            
            {/* Label/Text */}
            <rect x="8" y="7" width="7" height="2" rx="1" fill="white" fillOpacity="0.8" />
            <rect x="8" y="11" width="5" height="2" rx="1" fill="white" fillOpacity="0.6" />
            
            {/* Bookmark */}
            <path d="M14 4V10L15.5 8.5L17 10V4H14Z" fill="#FCD34D" />
        </g>
    </svg>
);

export const Spinner: React.FC<{className?: string}> = ({ className = 'text-red-600' }) => (
    <svg className={`animate-spin h-5 w-5 ${className}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

export const TrashIcon: React.FC<{className?: string}> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
    </svg>
);

export const DownloadIcon: React.FC<{className?: string}> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M12 3v13.5m0 0L7.5 12m4.5 4.5L16.5 12" />
    </svg>
);

export const KeyIcon: React.FC<{className?: string}> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />
    </svg>
);