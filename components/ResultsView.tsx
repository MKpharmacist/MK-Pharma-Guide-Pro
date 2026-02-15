import React, { useState } from 'react';
import { StudyGuide, BilingualContent, QuestionOption, KeyTerm } from '../types';
import StudyPlanWidget from './StudyPlanWidget';
import { 
  BookOpen, 
  Microscope, 
  GraduationCap, 
  CheckCircle2, 
  XCircle, 
  Globe2,
  ChevronRight,
  List,
  Info,
  Download
} from 'lucide-react';

interface ResultsViewProps {
  data: StudyGuide;
  fileName: string;
  onReset: () => void;
}

const HighlightedText: React.FC<{ text: string; keyTerms?: KeyTerm[] }> = ({ text, keyTerms }) => {
  if (!keyTerms || keyTerms.length === 0) {
    return <>{text}</>;
  }

  // Escape special regex characters
  const escapeRegExp = (string: string) => {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  };

  // Sort terms by length (descending) to match longest terms first to handle overlaps/substrings
  const sortedTerms = [...keyTerms].sort((a, b) => b.term.length - a.term.length);
  
  // Create regex pattern
  const pattern = new RegExp(`(${sortedTerms.map(t => escapeRegExp(t.term)).join('|')})`, 'gi');

  const parts = text.split(pattern);

  return (
    <>
      {parts.map((part, i) => {
        const matchedTerm = sortedTerms.find(t => t.term.toLowerCase() === part.toLowerCase());
        
        if (matchedTerm) {
          return (
            <span key={i} className="group relative inline-block cursor-help">
              <span className="bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 font-semibold px-1 rounded border-b-2 border-dotted border-emerald-400 dark:border-emerald-600 transition-colors hover:bg-emerald-200 dark:hover:bg-emerald-800/50">
                {part}
              </span>
              
              {/* Tooltip */}
              <span className="invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 sm:w-64 p-3 bg-slate-800 dark:bg-slate-700 text-white text-xs rounded-lg shadow-xl z-50 pointer-events-none no-print">
                <span className="block font-bold mb-1 border-b border-slate-600 pb-1 text-emerald-300">
                  {matchedTerm.term}
                </span>
                <span className="block font-arabic text-right leading-relaxed" dir="rtl">
                  {matchedTerm.definition}
                </span>
                {/* Arrow */}
                <span className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-800 dark:border-t-slate-700"></span>
              </span>
            </span>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
};

const BilingualText: React.FC<{ content: BilingualContent; className?: string; arabicClassName?: string }> = ({ content, className = "", arabicClassName = "" }) => (
  <div className={`flex flex-col gap-2 ${className}`}>
    <div className="text-slate-900 dark:text-slate-100 leading-relaxed text-left" dir="ltr">
      {content.en.split('\n').map((line, i) => <p key={`en-${i}`} className="mb-1">{line}</p>)}
    </div>
    <div className={`text-slate-600 dark:text-slate-400 leading-relaxed text-right font-arabic border-t border-slate-100 dark:border-slate-700 pt-1 ${arabicClassName}`} dir="rtl">
      {content.ar.split('\n').map((line, i) => <p key={`ar-${i}`} className="mb-1">{line}</p>)}
    </div>
  </div>
);

const MCQBlock: React.FC<{ question: StudyGuide['sections'][0]['examQuestion'], index: number }> = ({ question, index }) => {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  // Reset state when question changes
  React.useEffect(() => {
    setSelectedOption(null);
    setShowExplanation(false);
  }, [question]);

  const handleOptionClick = (idx: number) => {
    if (showExplanation) return;
    setSelectedOption(idx);
    setShowExplanation(true);
  };

  return (
    <div className="mt-8 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden print:border print:border-slate-300 print:bg-white">
      <div className="bg-slate-100 dark:bg-slate-800 px-6 py-3 border-b border-slate-200 dark:border-slate-700 flex items-center gap-2 print:bg-slate-100 print:border-slate-300">
        <GraduationCap className="text-slate-500 dark:text-slate-400" size={20} />
        <h4 className="font-semibold text-slate-700 dark:text-slate-300 text-sm uppercase tracking-wide">Exam Checkpoint #{index + 1}</h4>
      </div>
      
      <div className="p-6">
        <BilingualText content={question.question} className="font-medium text-lg mb-6" />

        <div className="space-y-3">
          {question.options.map((option, idx) => {
            let stateClass = "border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 bg-white dark:bg-slate-900";
            if (showExplanation) {
              if (option.isCorrect) stateClass = "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 ring-1 ring-emerald-500";
              else if (selectedOption === idx) stateClass = "border-red-500 bg-red-50 dark:bg-red-900/20 ring-1 ring-red-500";
              else stateClass = "border-slate-200 dark:border-slate-700 opacity-60";
            }

            return (
              <button
                key={idx}
                onClick={() => handleOptionClick(idx)}
                disabled={showExplanation}
                className={`w-full text-left p-4 rounded-lg border transition-all duration-200 flex flex-col gap-1 mcq-option print:border-slate-300 ${stateClass}`}
              >
                <div className="flex w-full justify-between items-start">
                  <span dir="ltr" className="font-medium text-slate-800 dark:text-slate-200">{option.text.en}</span>
                  {showExplanation && option.isCorrect && <CheckCircle2 className="text-emerald-600 dark:text-emerald-500 shrink-0" size={20} />}
                  {showExplanation && !option.isCorrect && selectedOption === idx && <XCircle className="text-red-600 dark:text-red-500 shrink-0" size={20} />}
                </div>
                <span dir="rtl" className="text-sm text-slate-500 dark:text-slate-400 text-right w-full block mt-1 pt-1 border-t border-slate-100/50 dark:border-slate-700/50">{option.text.ar}</span>
              </button>
            );
          })}
        </div>

        {showExplanation && (
          <div className="mt-6 animate-in fade-in slide-in-from-top-2 print:block">
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-900 rounded-lg p-5 print:border-blue-200 print:bg-blue-50">
              <h5 className="text-blue-900 dark:text-blue-300 font-semibold mb-2 text-sm uppercase">Professor's Explanation</h5>
              <BilingualText content={question.explanation} className="text-blue-800 dark:text-blue-200 text-sm" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const ResultsView: React.FC<ResultsViewProps> = ({ data, fileName, onReset }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="w-full max-w-5xl mx-auto pb-20 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 no-print">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Globe2 className="text-emerald-600 dark:text-emerald-400 w-5 h-5" />
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Bilingual Lecture Analysis</h1>
          </div>
          <BilingualText content={data.topic} className="text-lg font-semibold text-slate-700 dark:text-slate-300" arabicClassName="text-slate-500 dark:text-slate-400" />
        </div>
        <div className="flex items-center gap-2">
           <button 
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors shadow-sm"
          >
            <Download size={16} />
            Export PDF
          </button>
          <button 
            onClick={onReset}
            className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
          >
            Analyze Another File
          </button>
        </div>
      </div>

      {/* Print Header (Visible only when printing) */}
      <div className="hidden print:block mb-8 border-b border-black pb-4">
        <h1 className="text-3xl font-bold text-black mb-2">PharmaGuide Pro Analysis</h1>
        <p className="text-xl text-black">{data.topic.en}</p>
        <p className="text-sm text-gray-600 mt-2">Generated on {new Date().toLocaleDateString()}</p>
      </div>

      {/* Initial Scan (Big Picture) */}
      <section className="mb-12 print:mb-8">
        <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 relative overflow-hidden print:border-none print:shadow-none print:p-0">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-500 dark:bg-blue-400 print:hidden"></div>
          <div className="flex items-center gap-3 mb-6 print:mb-2">
            <BookOpen className="text-blue-600 dark:text-blue-400" size={28} />
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">Initial Scan: The Big Picture</h2>
          </div>
          <div className="bg-blue-50/50 dark:bg-blue-900/10 p-6 rounded-xl border border-blue-100/50 dark:border-blue-900/30 print:bg-transparent print:border-none print:p-0">
             <BilingualText content={data.initialScan} className="text-lg" />
          </div>
        </div>
      </section>

      {/* Sections Loop */}
      <div className="space-y-16 mb-16 print:space-y-8">
        <div className="flex items-center gap-4 text-slate-400 dark:text-slate-500 no-print">
          <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1"></div>
          <span className="text-sm font-medium uppercase tracking-widest">Page-by-Page Deep Dive</span>
          <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1"></div>
        </div>

        {data.sections.map((section, idx) => (
          <section key={idx} className="relative print:break-inside-avoid">
            {/* Timeline Connector */}
            {idx !== data.sections.length - 1 && (
              <div className="absolute left-[27px] top-[60px] bottom-[-64px] w-0.5 bg-slate-200 dark:bg-slate-700 hidden md:block print:hidden"></div>
            )}

            <div className="flex gap-6 print:block">
              {/* Number Badge */}
              <div className="hidden md:flex flex-col items-center print:hidden">
                <div className="w-14 h-14 rounded-full bg-white dark:bg-slate-800 border-2 border-emerald-500 dark:border-emerald-600 flex items-center justify-center text-emerald-700 dark:text-emerald-400 font-bold text-xl shadow-sm z-10">
                  {idx + 1}
                </div>
              </div>

              {/* Content Card */}
              <div className="flex-1 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden print:border-none print:shadow-none">
                {/* Section Title */}
                <div className="bg-emerald-50/50 dark:bg-emerald-900/10 px-8 py-6 border-b border-emerald-100 dark:border-emerald-900/30 print:bg-transparent print:border-b-2 print:border-black print:px-0 print:py-4">
                  <h3 className="text-emerald-900 dark:text-emerald-100 font-bold text-xl mb-2 flex items-center gap-2" dir="ltr">
                    <span className="md:hidden inline-flex w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300 items-center justify-center text-sm mr-2 print:inline-flex print:border print:border-black print:bg-transparent print:text-black">{idx + 1}</span>
                    {section.title.en}
                  </h3>
                  <p className="text-emerald-700/80 dark:text-emerald-300/80 text-lg font-arabic text-right print:text-black" dir="rtl">{section.title.ar}</p>
                </div>

                <div className="p-8 print:px-0 print:py-4">
                  {/* Core Concept */}
                  <div className="mb-8">
                    <div className="flex items-center gap-2 mb-3 text-amber-600 dark:text-amber-500">
                      <Microscope size={20} />
                      <span className="font-bold uppercase text-xs tracking-wider">Core Concept</span>
                    </div>
                    <div className="bg-amber-50 dark:bg-amber-900/10 p-5 rounded-lg border border-amber-100 dark:border-amber-900/30 print:bg-transparent print:border print:border-gray-300">
                      <BilingualText content={section.coreConcept} />
                    </div>
                  </div>

                  {/* Detailed Content Breakdown */}
                  <div className="mb-8">
                     <div className="flex items-center gap-2 mb-3 text-indigo-600 dark:text-indigo-400">
                      <List size={20} />
                      <span className="font-bold uppercase text-xs tracking-wider">Detailed Breakdown</span>
                    </div>
                    <div className="space-y-4">
                       {section.detailedContent.map((point, i) => (
                         <div key={i} className="flex gap-3 items-start p-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-700 print:hover:bg-transparent print:p-0 print:mb-4">
                           <div className="mt-2 w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-indigo-400 shrink-0 print:bg-black"></div>
                           <div className="flex-1">
                             <p className="text-slate-900 dark:text-slate-100 font-medium leading-relaxed mb-2 print:text-black" dir="ltr">
                               {/* Use HighlightedText Component here */}
                               <HighlightedText text={point.en} keyTerms={point.keyTerms} />
                             </p>
                             <p className="text-indigo-800 dark:text-indigo-300 text-right font-arabic leading-relaxed border-t border-indigo-100/50 dark:border-indigo-800/50 pt-2 print:text-black print:border-gray-300" dir="rtl">{point.ar}</p>
                           </div>
                         </div>
                       ))}
                    </div>
                  </div>

                  {/* Exam Question */}
                  <MCQBlock question={section.examQuestion} index={idx} />
                </div>
              </div>
            </div>
          </section>
        ))}
      </div>

      {/* Study Plan Section */}
      <section className="mb-16 print:break-inside-avoid">
        <div className="flex items-center gap-4 text-slate-400 dark:text-slate-500 mb-8 no-print">
          <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1"></div>
          <span className="text-sm font-medium uppercase tracking-widest">Next Steps</span>
          <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1"></div>
        </div>
        <StudyPlanWidget guide={data} />
      </section>

    </div>
  );
};

export default ResultsView;