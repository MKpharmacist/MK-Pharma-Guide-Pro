import React, { useState } from 'react';
import { StudyGuide, StudyPlan, StudyPace } from '../types';
import { generateStudyPlan } from '../services/geminiService';
import { Calendar, Zap, Clock, GraduationCap, Loader2, CheckCircle, RefreshCw } from 'lucide-react';

interface StudyPlanWidgetProps {
  guide: StudyGuide;
}

const StudyPlanWidget: React.FC<StudyPlanWidgetProps> = ({ guide }) => {
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedPace, setSelectedPace] = useState<StudyPace>('standard');
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await generateStudyPlan(guide, selectedPace);
      setPlan(result);
    } catch (e: any) {
      setError("Could not generate plan. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!plan) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-8">
        <div className="flex items-center gap-3 mb-6">
          <Calendar className="text-emerald-600 dark:text-emerald-400" size={28} />
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">Smart Study Planner</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Select your pace to generate a personalized schedule.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <button
            onClick={() => setSelectedPace('cramming')}
            className={`p-4 rounded-xl border-2 text-left transition-all ${
              selectedPace === 'cramming'
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 ring-1 ring-emerald-500'
                : 'border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-700'
            }`}
          >
            <div className="bg-red-100 dark:bg-red-900/30 w-10 h-10 rounded-lg flex items-center justify-center text-red-600 dark:text-red-400 mb-3">
              <Zap size={20} />
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-200">Exam Tomorrow</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Intense 1-2 day cram session. High yield focus.</p>
          </button>

          <button
            onClick={() => setSelectedPace('standard')}
            className={`p-4 rounded-xl border-2 text-left transition-all ${
              selectedPace === 'standard'
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 ring-1 ring-emerald-500'
                : 'border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-700'
            }`}
          >
            <div className="bg-blue-100 dark:bg-blue-900/30 w-10 h-10 rounded-lg flex items-center justify-center text-blue-600 dark:text-blue-400 mb-3">
              <Calendar size={20} />
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-200">Standard Week</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Balanced 5-7 day schedule with review intervals.</p>
          </button>

          <button
            onClick={() => setSelectedPace('deep_dive')}
            className={`p-4 rounded-xl border-2 text-left transition-all ${
              selectedPace === 'deep_dive'
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 ring-1 ring-emerald-500'
                : 'border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-700'
            }`}
          >
            <div className="bg-purple-100 dark:bg-purple-900/30 w-10 h-10 rounded-lg flex items-center justify-center text-purple-600 dark:text-purple-400 mb-3">
              <GraduationCap size={20} />
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-200">Semester Mastery</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">2-week deep dive with spaced repetition.</p>
          </button>
        </div>

        <div className="flex justify-end items-center gap-4">
          {error && <span className="text-red-500 text-sm">{error}</span>}
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <Clock size={20} />}
            {loading ? 'Building Schedule...' : 'Generate Plan'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden animate-in fade-in slide-in-from-bottom-4">
      <div className="bg-slate-50 dark:bg-slate-900/50 p-6 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Calendar className="text-emerald-600 dark:text-emerald-400" size={24} />
            Your Study Roadmap
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{plan.strategy}</p>
        </div>
        <button 
          onClick={() => setPlan(null)}
          className="p-2 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
          title="Regenerate Plan"
        >
          <RefreshCw size={20} />
        </button>
      </div>

      <div className="p-6">
        <div className="relative border-l-2 border-slate-200 dark:border-slate-700 ml-4 space-y-8">
          {plan.schedule.map((session, idx) => (
            <div key={idx} className="relative pl-8">
              {/* Dot */}
              <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-emerald-500 border-4 border-white dark:border-slate-800"></div>
              
              <div className="mb-2">
                <span className="inline-block px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold uppercase tracking-wider rounded">
                  {session.day}
                </span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1">{session.focus}</h3>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/30 rounded-lg p-4 border border-slate-100 dark:border-slate-800">
                <ul className="space-y-2 mb-4">
                  {session.tasks.map((task, tIdx) => (
                    <li key={tIdx} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                      <CheckCircle className="shrink-0 mt-0.5 text-slate-300 dark:text-slate-600" size={16} />
                      {task}
                    </li>
                  ))}
                </ul>

                {session.reviewTargets && session.reviewTargets.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700">
                    <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide mb-2">
                      Review Checkpoints
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {session.reviewTargets.map((target, rIdx) => (
                        <span key={rIdx} className="text-xs px-2 py-1 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 rounded border border-emerald-100 dark:border-emerald-900/30">
                          {target}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StudyPlanWidget;