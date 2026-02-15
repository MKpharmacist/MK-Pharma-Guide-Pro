import React, { useState, useEffect } from 'react';
import { analyzeLecture } from './services/geminiService';
import { StudyGuide, LoadingState, HistoryItem } from './types';
import UploadZone from './components/UploadZone';
import ResultsView from './components/ResultsView';
import HistorySidebar from './components/HistorySidebar';
import ChatWidget from './components/ChatWidget';
import { Loader2, GraduationCap, Moon, Sun, Menu, X } from 'lucide-react';

const App: React.FC = () => {
  const [loadingState, setLoadingState] = useState<LoadingState>({ status: 'idle' });
  
  // State for history and active content
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [activeItem, setActiveItem] = useState<HistoryItem | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const [darkMode, setDarkMode] = useState<boolean>(false);

  // Load history and theme from local storage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('pharmaGuideHistory');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }

    const savedTheme = localStorage.getItem('pharmaGuideTheme');
    if (savedTheme === 'dark') {
      setDarkMode(true);
    }
  }, []);

  // Save history whenever it changes
  useEffect(() => {
    localStorage.setItem('pharmaGuideHistory', JSON.stringify(history));
  }, [history]);

  // Handle dark mode toggle
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('pharmaGuideTheme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('pharmaGuideTheme', 'light');
    }
  }, [darkMode]);

  const handleFileSelect = async (file: File) => {
    setLoadingState({ status: 'uploading', message: 'Reading file...' });
    
    try {
      // UX delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      setLoadingState({ status: 'analyzing', message: 'Professor Gemini is extracting and translating every word...' });
      
      const result = await analyzeLecture(file);
      
      const newItem: HistoryItem = {
        id: crypto.randomUUID(),
        fileName: file.name,
        timestamp: Date.now(),
        data: result
      };

      setHistory(prev => [newItem, ...prev]);
      setActiveItem(newItem);
      setLoadingState({ status: 'complete' });
    } catch (error: any) {
      console.error(error);
      let errorMessage = error.message || 'An error occurred during analysis.';
      
      if (errorMessage.includes('429') || errorMessage.includes('quota') || errorMessage.includes('RESOURCE_EXHAUSTED')) {
        errorMessage = "High traffic detected. The AI professor is currently busy. Please wait 1 minute and try again.";
      }
      
      setLoadingState({ 
        status: 'error', 
        message: errorMessage
      });
    }
  };

  const handleTextSubmit = async (text: string) => {
    setLoadingState({ status: 'uploading', message: 'Processing text...' });
    
    try {
      // UX delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      setLoadingState({ status: 'analyzing', message: 'Professor Gemini is extracting and translating your text...' });
      
      const result = await analyzeLecture(text);
      
      // Generate a title for text content (first few words)
      const cleanText = text.replace(/\s+/g, ' ').trim();
      const title = cleanText.length > 30 ? `Text: ${cleanText.substring(0, 30)}...` : `Text: ${cleanText}`;

      const newItem: HistoryItem = {
        id: crypto.randomUUID(),
        fileName: title,
        timestamp: Date.now(),
        data: result
      };

      setHistory(prev => [newItem, ...prev]);
      setActiveItem(newItem);
      setLoadingState({ status: 'complete' });
    } catch (error: any) {
      console.error(error);
      let errorMessage = error.message || 'An error occurred during analysis.';
      
      if (errorMessage.includes('429') || errorMessage.includes('quota') || errorMessage.includes('RESOURCE_EXHAUSTED')) {
        errorMessage = "High traffic detected. The AI professor is currently busy. Please wait 1 minute and try again.";
      }

      setLoadingState({ 
        status: 'error', 
        message: errorMessage
      });
    }
  };

  const handleDeleteHistory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this lecture analysis?')) {
      setHistory(prev => prev.filter(item => item.id !== id));
      if (activeItem?.id === id) {
        setActiveItem(null);
      }
    }
  };

  const handleSelectHistory = (item: HistoryItem) => {
    setActiveItem(item);
    setLoadingState({ status: 'complete' });
  };

  const handleResetView = () => {
    setActiveItem(null);
    setLoadingState({ status: 'idle' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300">
      
      {/* Navigation / Header */}
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors duration-300 h-16">
        <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 h-full">
          <div className="flex justify-between items-center h-full">
            <div className="flex items-center gap-3">
              {/* Mobile Sidebar Toggle */}
              <button 
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              >
                {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
              </button>

              <div className="flex items-center gap-2 cursor-pointer" onClick={handleResetView}>
                <div className="bg-emerald-600 p-2 rounded-lg text-white shadow-sm">
                  <GraduationCap size={24} />
                </div>
                <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400 hidden sm:block">
                  PharmaGuide Pro
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden md:inline-block text-xs font-medium px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded border border-slate-200 dark:border-slate-700">
                Professor Mode • 5th Stage
              </span>
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                aria-label="Toggle Dark Mode"
              >
                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Layout */}
      <div className="flex flex-1 relative overflow-hidden">
        
        {/* Sidebar */}
        <HistorySidebar 
          history={history}
          currentId={activeItem?.id || null}
          onSelect={handleSelectHistory}
          onDelete={handleDeleteHistory}
          isOpen={sidebarOpen}
          onCloseMobile={() => setSidebarOpen(false)}
        />

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto h-[calc(100vh-4rem)] scroll-smooth relative w-full">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-full">
            
            {/* IDLE / EMPTY STATE */}
            {!activeItem && loadingState.status === 'idle' && (
              <div className="flex flex-col items-center justify-center min-h-[60vh] animate-in fade-in duration-700 pt-10 lg:pt-0">
                <div className="text-center max-w-2xl mb-8">
                  <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight sm:text-5xl mb-4">
                    Clinical Pharmacy <span className="text-emerald-600 dark:text-emerald-400">Mentorship</span>
                  </h1>
                  <p className="text-lg text-slate-600 dark:text-slate-300">
                    Upload your lecture PDF or paste text. I will break it down step-by-step, translate key concepts, and quiz you as we go.
                  </p>
                </div>
                <UploadZone 
                  onFileSelect={handleFileSelect} 
                  onTextSubmit={handleTextSubmit}
                  isProcessing={false} 
                />
              </div>
            )}

            {/* LOADING STATE */}
            {(loadingState.status === 'uploading' || loadingState.status === 'analyzing') && (
              <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <div className="relative">
                  <div className="absolute inset-0 bg-emerald-200 dark:bg-emerald-900 rounded-full blur-xl opacity-50 animate-pulse"></div>
                  <div className="relative bg-white dark:bg-slate-800 p-6 rounded-full shadow-lg">
                    <Loader2 className="h-12 w-12 text-emerald-600 dark:text-emerald-400 animate-spin" />
                  </div>
                </div>
                <h3 className="mt-8 text-xl font-medium text-slate-900 dark:text-white">{loadingState.message}</h3>
                <p className="mt-2 text-slate-500 dark:text-slate-400 text-center max-w-md">
                  Extracting every sentence without missing a word and generating bilingual explanations...
                </p>
              </div>
            )}

            {/* ERROR STATE */}
            {loadingState.status === 'error' && (
              <div className="flex flex-col items-center justify-center min-h-[50vh]">
                <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-xl border border-red-100 dark:border-red-900 max-w-md text-center">
                  <h3 className="text-lg font-bold text-red-800 dark:text-red-300 mb-2">Analysis Failed</h3>
                  <p className="text-red-600 dark:text-red-400 mb-6">{loadingState.message}</p>
                  <button 
                    onClick={handleResetView}
                    className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            )}

            {/* RESULTS VIEW */}
            {activeItem && loadingState.status === 'complete' && (
              <ResultsView 
                data={activeItem.data} 
                fileName={activeItem.fileName} 
                onReset={handleResetView} 
              />
            )}

          </div>
        </main>
        
        {/* Chat Widget - Always available but can check activeItem internally */}
        <ChatWidget context={activeItem ? activeItem.data : null} />

      </div>
    </div>
  );
};

export default App;