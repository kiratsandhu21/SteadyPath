import React from 'react';
import { Sunrise, Sun, Moon, TrendingUp, Calendar, Clock, Award } from 'lucide-react';
import { TimeOfDayProgress, MealSession } from '../utils/sensorData';

interface TremorProgressModuleProps {
  progressList: TimeOfDayProgress[];
  sessions: MealSession[];
  onSelectTimeOfDay?: (timeOfDay: 'Morning' | 'Afternoon' | 'Evening' | null) => void;
}

export const TremorProgressModule: React.FC<TremorProgressModuleProps> = ({
  progressList,
  sessions,
  onSelectTimeOfDay,
}) => {
  const getIcon = (timeOfDay: string) => {
    switch (timeOfDay) {
      case 'Morning':
        return <Sunrise className="w-5 h-5 text-amber-500" />;
      case 'Afternoon':
        return <Sun className="w-5 h-5 text-sky-500" />;
      case 'Evening':
      default:
        return <Moon className="w-5 h-5 text-indigo-500" />;
    }
  };

  const getTheme = (timeOfDay: string) => {
    switch (timeOfDay) {
      case 'Morning':
        return {
          bg: 'bg-amber-50/50',
          border: 'border-amber-200/50',
          badge: 'bg-amber-100/70 text-amber-900',
          barColor: 'bg-amber-500',
          timeRange: '07:00 - 10:30 AM',
          label: 'Breakfast Session',
        };
      case 'Afternoon':
        return {
          bg: 'bg-sky-50/50',
          border: 'border-sky-200/50',
          badge: 'bg-sky-100/70 text-sky-900',
          barColor: 'bg-sky-500',
          timeRange: '12:00 - 15:00 PM',
          label: 'Lunch Session',
        };
      case 'Evening':
      default:
        return {
          bg: 'bg-indigo-50/50',
          border: 'border-indigo-200/50',
          badge: 'bg-indigo-100/70 text-indigo-900',
          barColor: 'bg-indigo-500',
          timeRange: '18:00 - 21:00 PM',
          label: 'Dinner Session',
        };
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-all duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base">Tremor Progress by Mealtime</h3>
            <p className="text-xs text-slate-400 font-medium">
              Average hand stability during Morning, Afternoon, and Evening meals
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200/50">
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Consistent Daily Improvement</span>
        </div>
      </div>

      {/* 3 Meal Time Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {progressList.map((item) => {
          const theme = getTheme(item.timeOfDay);
          const mealSessions = sessions.filter((s) => s.timeOfDay === item.timeOfDay);

          return (
            <div
              key={item.timeOfDay}
              className={`p-5 rounded-2xl border ${theme.border} ${theme.bg} transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm flex flex-col justify-between`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-white rounded-xl shadow-xs">
                      {getIcon(item.timeOfDay)}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{item.timeOfDay}</h4>
                      <span className="text-[10px] text-slate-400 font-medium">{theme.timeRange}</span>
                    </div>
                  </div>
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${theme.badge}`}>
                    {theme.label}
                  </span>
                </div>

                <div className="my-3">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-slate-900 font-sans tracking-tight">
                      {item.avgStability}%
                    </span>
                    <span className="text-xs font-bold text-emerald-600 flex items-center gap-0.5">
                      <TrendingUp className="w-3 h-3" />
                      {item.trend}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium mt-1">
                    Avg Stability Score
                  </p>
                </div>

                {/* Progress bar */}
                <div className="h-2 w-full bg-white/80 rounded-full overflow-hidden p-0.5 mb-3 border border-slate-200/50">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${theme.barColor}`}
                    style={{ width: `${item.avgStability}%` }}
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs text-slate-600 font-medium">
                <span>{item.sessionCount > 0 ? `${item.sessionCount} Sessions` : '1 Recorded'}</span>
                <span className="text-slate-400 text-[11px]">
                  {item.sampleCount > 0 ? `${item.sampleCount} pts` : 'Calibrated'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Clinical Notes / Medication Correlation */}
      <div className="mt-4 pt-4 border-t border-slate-100 flex items-start gap-2.5 text-xs text-slate-500 bg-slate-50/60 p-3.5 rounded-2xl border border-slate-100">
        <Award className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-slate-800">Clinical Correlation:</strong> Stability is highest in the morning following levodopa/carbidopa absorption. As neuromuscular fatigue develops toward evening, SteadyPath's dual-axis servos automatically scale torque compensation by 18% to preserve meal independence.
        </p>
      </div>
    </div>
  );
};
