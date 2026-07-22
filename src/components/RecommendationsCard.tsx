import React from 'react';
import {
  Umbrella,
  Shirt,
  Sun,
  Wind,
  Snowflake,
  Activity,
  Sparkles,
  Info,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
} from 'lucide-react';
import { FullWeatherData, Recommendation } from '../types';
import { generateRecommendations } from '../utils/recommendations';

interface RecommendationsCardProps {
  data: FullWeatherData;
}

export const RecommendationsCard: React.FC<RecommendationsCardProps> = ({ data }) => {
  const recommendations = generateRecommendations(data);

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Umbrella':
        return Umbrella;
      case 'Shirt':
        return Shirt;
      case 'Coat':
        return Shirt;
      case 'Sun':
        return Sun;
      case 'Wind':
        return Wind;
      case 'Snowflake':
        return Snowflake;
      case 'Activity':
        return Activity;
      default:
        return Sparkles;
    }
  };

  const getSeverityStyle = (severity: Recommendation['severity']) => {
    switch (severity) {
      case 'urgent':
        return {
          bg: 'bg-red-500/10 border-red-500/30',
          iconBg: 'bg-red-500/20 text-red-400',
          badge: 'bg-red-500/20 text-red-300 border-red-500/40',
          badgeText: 'Alert',
        };
      case 'warning':
        return {
          bg: 'bg-amber-500/10 border-amber-500/30',
          iconBg: 'bg-amber-500/20 text-amber-400',
          badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
          badgeText: 'Recommended',
        };
      case 'positive':
        return {
          bg: 'bg-emerald-500/10 border-emerald-500/30',
          iconBg: 'bg-emerald-500/20 text-emerald-400',
          badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
          badgeText: 'Good Condition',
        };
      case 'info':
      default:
        return {
          bg: 'bg-sky-500/10 border-sky-500/30',
          iconBg: 'bg-sky-500/20 text-sky-400',
          badge: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
          badgeText: 'Advice',
        };
    }
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 lg:p-8 shadow-xl backdrop-blur-md">
      {/* Title Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white tracking-tight">
              Smart Weather Insights
            </h3>
            <p className="text-xs text-slate-400">
              Personalized clothing & preparation recommendations
            </p>
          </div>
        </div>

        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300">
          {recommendations.length} Suggestions
        </span>
      </div>

      {/* Recommendations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {recommendations.map((item) => {
          const Icon = getIcon(item.icon);
          const style = getSeverityStyle(item.severity);

          return (
            <div
              key={item.id}
              className={`relative overflow-hidden rounded-2xl border p-4 transition-all duration-300 hover:scale-[1.01] hover:shadow-lg ${style.bg}`}
            >
              <div className="flex items-start gap-3.5">
                <div className={`p-3 rounded-xl shrink-0 ${style.iconBg}`}>
                  <Icon className="w-5 h-5" />
                </div>

                <div className="space-y-1 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-white">{item.title}</h4>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${style.badge}`}
                    >
                      {style.badgeText}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
