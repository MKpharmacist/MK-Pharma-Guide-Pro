import React, { useRef, useState } from 'react';
import { UploadCloud, FileText, AlertCircle, Type as TypeIcon } from 'lucide-react';

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  onTextSubmit: (text: string) => void;
  isProcessing: boolean;
}

const UploadZone: React.FC<UploadZoneProps> = ({ onFileSelect, onTextSubmit, isProcessing }) => {
  const [activeTab, setActiveTab] = useState<'pdf' | 'text'>('pdf');
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const validateAndPassFile = (file: File) => {
    setError(null);
    if (file.type !== 'application/pdf') {
      setError('Please upload a PDF file.');
      return;
    }
    // Limit size to 20MB approx
    if (file.size > 20 * 1024 * 1024) {
      setError('File size exceeds 20MB limit.');
      return;
    }
    onFileSelect(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndPassFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndPassFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    inputRef.current?.click();
  };

  const handleTextSubmitClick = () => {
    if (!textInput.trim()) {
      setError("Please enter some text to analyze.");
      return;
    }
    if (textInput.length < 50) {
      setError("Text is too short. Please provide more content for a meaningful analysis.");
      return;
    }
    setError(null);
    onTextSubmit(textInput);
  };

  return (
    <div className="w-full max-w-2xl mx-auto mt-8">
      {/* Mode Toggle Tabs */}
      <div className="flex justify-center mb-6">
        <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-lg inline-flex shadow-inner">
          <button
            onClick={() => { setActiveTab('pdf'); setError(null); }}
            disabled={isProcessing}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === 'pdf'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <UploadCloud size={16} />
            Upload PDF
          </button>
          <button
            onClick={() => { setActiveTab('text'); setError(null); }}
            disabled={isProcessing}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === 'text'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <TypeIcon size={16} />
            Paste Text
          </button>
        </div>
      </div>

      {activeTab === 'pdf' ? (
        <div
          className={`relative flex flex-col items-center justify-center w-full h-80 border-2 border-dashed rounded-xl transition-all duration-300 ease-in-out ${
            dragActive
              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
              : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750'
          } ${isProcessing ? 'opacity-50 pointer-events-none' : ''}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept="application/pdf"
            onChange={handleChange}
            disabled={isProcessing}
          />

          <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
            <div className={`p-4 rounded-full mb-4 ${dragActive ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'}`}>
              <UploadCloud size={40} />
            </div>
            
            <p className="mb-2 text-lg font-semibold text-slate-700 dark:text-slate-200">
              {isProcessing ? 'Extracting full text...' : 'Upload Lecture PDF'}
            </p>
            <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
              Drag and drop your lecture slides. I will extract, translate, and explain every word.
            </p>
            
            <button
              type="button"
              onClick={onButtonClick}
              disabled={isProcessing}
              className="px-6 py-2.5 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 focus:ring-4 focus:outline-none focus:ring-emerald-300 dark:focus:ring-emerald-800 transition-colors shadow-sm"
            >
              Select PDF File
            </button>
          </div>
        </div>
      ) : (
        <div className={`flex flex-col w-full h-80 ${isProcessing ? 'opacity-50 pointer-events-none' : ''}`}>
          <textarea
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Paste your lecture text, notes, or case study here..."
            className="flex-1 w-full p-4 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none mb-4 shadow-sm"
            disabled={isProcessing}
          />
          <button
            onClick={handleTextSubmitClick}
            disabled={isProcessing}
            className="w-full py-3 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 focus:ring-4 focus:outline-none focus:ring-emerald-300 dark:focus:ring-emerald-800 transition-colors shadow-sm flex items-center justify-center gap-2"
          >
            <TypeIcon size={18} />
            Analyze Text
          </button>
        </div>
      )}

      {error && (
        <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded-lg flex items-center gap-3 border border-red-100 dark:border-red-900 animate-in fade-in slide-in-from-top-2">
          <AlertCircle size={20} />
          <span className="text-sm font-medium">{error}</span>
        </div>
      )}

      <div className="mt-6 flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200 rounded-lg border border-blue-100 dark:border-blue-900">
        <FileText size={20} className="mt-0.5 shrink-0" />
        <div className="text-sm">
          <p className="font-semibold mb-1">Your Personal Professor</p>
          <p>I specialize in the 5th-stage curriculum. Upload your PDF or paste text, and I will break it down step-by-step with exact text extraction and bilingual support.</p>
        </div>
      </div>
    </div>
  );
};

export default UploadZone;