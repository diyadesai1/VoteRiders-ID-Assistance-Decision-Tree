import { useState, useEffect, useRef } from 'react';
import { DecisionTree } from './components/DecisionTree';
import { Settings, Moon, Sun, Type, RotateCcw, X } from 'lucide-react';

type Theme = 'light' | 'dark';
type TextSize = 'small' | 'medium' | 'large';

export default function App() {
  const [resetKey, setResetKey] = useState(0);
  const [theme, setTheme] = useState<Theme>('light');
  const [textSize, setTextSize] = useState<TextSize>('medium');
  const [showSettings, setShowSettings] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);

  // Load preferences from localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme;
    const savedTextSize = localStorage.getItem('textSize') as TextSize;
    const savedHighContrast = localStorage.getItem('highContrast') === 'true';
    
    if (savedTheme) setTheme(savedTheme);
    if (savedTextSize) setTextSize(savedTextSize);
    if (savedHighContrast) setHighContrast(savedHighContrast);
  }, []);

  // Close settings when clicking outside
  useEffect(() => {
    if (!showSettings) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) {
        setShowSettings(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showSettings]);

  const handleReset = () => {
    setResetKey(prev => prev + 1);
  };

  const changeTextSize = (size: TextSize) => {
    setTextSize(size);
    localStorage.setItem('textSize', size);
  };

  const toggleHighContrast = () => {
    const newValue = !highContrast;
    setHighContrast(newValue);
    localStorage.setItem('highContrast', String(newValue));
  };

  const resetSettings = () => {
    setTheme('light');
    setTextSize('medium');
    setHighContrast(false);
    localStorage.removeItem('theme');
    localStorage.removeItem('textSize');
    localStorage.removeItem('highContrast');
  };

  const colors = {
    light: {
      bg: '#FFFFFF',
      bgSecondary: '#F7F9F7',
      text: '#191919',
      textSecondary: '#666666',
      border: '#E5E7EB',
      primary: '#0362FF',
      success: '#1AC156'
    },
    dark: {
      bg: '#1A1A1A',
      bgSecondary: '#0F0F0F',
      text: '#FFFFFF',
      textSecondary: '#B0B0B0',
      border: '#333333',
      primary: '#4A9EFF',
      success: '#2DD36F'
    }
  };

  const currentColors = highContrast 
    ? (theme === 'dark' 
      ? { ...colors.dark, text: '#FFFFFF', bg: '#000000', border: '#FFFFFF' }
      : { ...colors.light, text: '#000000', bg: '#FFFFFF', border: '#000000' })
    : colors[theme];

  const textSizeMap = {
    small: '14px',
    medium: '16px',
    large: '18px'
  };

  return (
    <div 
      className="min-h-screen transition-colors duration-300" 
      style={{ 
        backgroundColor: currentColors.bgSecondary,
        fontSize: textSizeMap[textSize]
      }}
    >
      {/* Header */}
      <header 
        className="sticky top-0 z-40 transition-colors duration-300"
        style={{ 
          backgroundColor: currentColors.bg, 
          borderBottom: `1px solid ${currentColors.border}`,
          backdropFilter: 'blur(10px)'
        }}
      >
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div 
              className="flex items-center cursor-pointer"
              onClick={handleReset}
              onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.75'; }}
              onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
              style={{ transition: 'opacity 0.2s' }}
              title="Click to restart"
            >
              <img
                src={theme === 'dark' ? '/vr_logo_dark_mode.png' : '/vr_logo_light_mode.png'}
                alt="VoteRiders Logo"
                className="h-10 w-auto"
              />
            </div>

            {/* Right side */}
            <div className="flex items-center gap-3">
              <span
                className="text-sm hidden sm:block"
                style={{ color: currentColors.textSecondary }}
              >
                Voter ID Assistance Tool
              </span>
              <div
                style={{ width: '1px', height: '20px', backgroundColor: currentColors.border }}
                className="hidden sm:block"
              />
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="p-2 rounded-lg transition-all duration-200 hover:scale-105"
                style={{ 
                  backgroundColor: showSettings
                    ? currentColors.primary + '22'
                    : (theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)'),
                  color: showSettings ? currentColors.primary : currentColors.text
                }}
                aria-label="Settings"
              >
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Settings Panel */}
      {showSettings && (
        <>
          {/* Settings Modal */}
          <div 
            ref={settingsRef}
            className="fixed rounded-2xl shadow-2xl z-50 overflow-hidden transition-all duration-300"
            style={{ 
              backgroundColor: currentColors.bg,
              border: `1px solid ${currentColors.border}`,
              top: '100px',
              right: '20px',
              width: '320px',
              position: 'fixed',
              boxShadow: theme === 'dark' ? '0 20px 60px rgba(0,0,0,0.5)' : '0 20px 60px rgba(0,0,0,0.15)'
            }}
          >
            {/* Header */}
            <div 
              className="px-6 py-4 border-b flex items-center justify-between"
              style={{ borderColor: currentColors.border }}
            >
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5" style={{ color: currentColors.primary }} />
                <h3 
                  className="font-semibold"
                  style={{ color: currentColors.text }}
                >
                  Settings
                </h3>
              </div>
              <button
                onClick={() => setShowSettings(false)}
                className="p-1.5 rounded-lg transition-colors duration-200"
                style={{ 
                  color: currentColors.textSecondary,
                  backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)'
                }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Settings Content */}
            <div className="p-6 space-y-6">
              {/* Theme Toggle */}
              <div>
                <label 
                  className="block text-sm font-medium mb-3"
                  style={{ color: currentColors.text }}
                >
                  Appearance
                </label>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setTheme('light');
                      localStorage.setItem('theme', 'light');
                    }}
                    className="flex-1 px-4 py-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-2"
                    style={{
                      backgroundColor: theme === 'light' ? currentColors.primary : (theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)'),
                      color: theme === 'light' ? '#FFFFFF' : currentColors.text,
                      border: theme === 'light' ? 'none' : `1px solid ${currentColors.border}`
                    }}
                  >
                    <Sun className="w-4 h-4" />
                    <span className="text-sm font-medium">Light</span>
                  </button>
                  <button
                    onClick={() => {
                      setTheme('dark');
                      localStorage.setItem('theme', 'dark');
                    }}
                    className="flex-1 px-4 py-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-2"
                    style={{
                      backgroundColor: theme === 'dark' ? currentColors.primary : 'rgba(0, 0, 0, 0.05)',
                      color: theme === 'dark' ? '#FFFFFF' : currentColors.text,
                      border: theme === 'dark' ? 'none' : `1px solid ${currentColors.border}`
                    }}
                  >
                    <Moon className="w-4 h-4" />
                    <span className="text-sm font-medium">Dark</span>
                  </button>
                </div>
              </div>

              {/* Text Size */}
              <div>
                <label 
                  className="block text-sm font-medium mb-3"
                  style={{ color: currentColors.text }}
                >
                  <div className="flex items-center gap-2">
                    <Type className="w-4 h-4" />
                    Text Size
                  </div>
                </label>
                <div className="flex gap-2">
                  {(['small', 'medium', 'large'] as TextSize[]).map((size) => (
                    <button
                      key={size}
                      onClick={() => changeTextSize(size)}
                      className="flex-1 px-4 py-3 rounded-xl transition-all duration-200 capitalize text-sm font-medium"
                      style={{
                        backgroundColor: textSize === size ? currentColors.primary : (theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)'),
                        color: textSize === size ? '#FFFFFF' : currentColors.text,
                        border: textSize === size ? 'none' : `1px solid ${currentColors.border}`
                      }}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* High Contrast */}
              <div>
                <label 
                  className="flex items-center justify-between cursor-pointer"
                  onClick={toggleHighContrast}
                >
                  <span 
                    className="text-sm font-medium"
                    style={{ color: currentColors.text }}
                  >
                    High Contrast
                  </span>
                  <button
                    className="relative w-12 h-6 rounded-full transition-colors duration-200"
                    style={{ 
                      backgroundColor: highContrast ? currentColors.success : (theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)')
                    }}
                  >
                    <div
                      className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform duration-200"
                      style={{
                        transform: highContrast ? 'translateX(24px)' : 'translateX(0)'
                      }}
                    />
                  </button>
                </label>
              </div>

              {/* Reset Button */}
              <button
                onClick={resetSettings}
                className="w-full px-4 py-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 text-sm font-medium"
                style={{
                  backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
                  color: currentColors.textSecondary,
                  border: `1px solid ${currentColors.border}`
                }}
              >
                <RotateCcw className="w-4 h-4" />
                Reset to Defaults
              </button>
            </div>
          </div>
        </>
      )}

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-8 py-12">
        <DecisionTree 
          key={resetKey} 
          theme={theme}
          textSize={textSize}
          colors={currentColors}
          highContrast={highContrast}
        />
      </main>
    </div>
  );
}