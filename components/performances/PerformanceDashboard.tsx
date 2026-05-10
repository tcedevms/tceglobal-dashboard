"use client";
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList } from 'recharts';
import { TbTrendingUp, TbTrendingDown, TbAlertTriangle, TbBulb, TbTarget, TbAward, TbAlertCircle } from 'react-icons/tb';
import { FiCheckCircle, FiClock, FiDollarSign, FiFileText } from 'react-icons/fi';

interface DirectionData {
    direction: string;
    totalActivity: number;
    closedActivity: number;
    totalSub: number;
    closedSub: number;
    passedSub: number;
    progression: number;
    kpi2: number;
    kpi2_percent: number;
    kpi3: number;
    kpi3_percent: number;
    kpi4_percent: number;
    kpi5_percent: number;
}

interface PerformanceDashboardProps {
    directionsData: DirectionData[];
    loading?: boolean;
}

const getBarColor = (value: number) => {
    if (value >= 70) return '#22c55e';
    if (value >= 50) return '#f59e0b';
    return '#ef4444';
};

const PerformanceDashboard: React.FC<PerformanceDashboardProps> = ({ directionsData, loading }) => {
    const globalStats = useMemo(() => {
        if (!directionsData || directionsData.length === 0) return null;
        const totalActivities = directionsData.reduce((sum, d) => sum + d.totalActivity, 0);
        const closedActivities = directionsData.reduce((sum, d) => sum + d.closedActivity, 0);
        const avgProgression = directionsData.reduce((sum, d) => sum + d.progression, 0) / directionsData.length;
        const avgDelais = directionsData.reduce((sum, d) => sum + d.kpi2_percent, 0) / directionsData.length;
        const avgQualite = directionsData.reduce((sum, d) => sum + d.kpi3_percent, 0) / directionsData.length;
        const avgBudget = directionsData.reduce((sum, d) => sum + d.kpi5_percent, 0) / directionsData.length;
        return { totalActivities, closedActivities, avgProgression: Math.round(avgProgression), avgDelais: Math.round(avgDelais), avgQualite: Math.round(avgQualite), avgBudget: Math.round(avgBudget) };
    }, [directionsData]);

    const kpi1Data = useMemo(() => directionsData?.map(d => ({ direction: d.direction, value: d.progression })).sort((a, b) => b.value - a.value) || [], [directionsData]);
    const kpi2Data = useMemo(() => directionsData?.map(d => ({ direction: d.direction, value: d.kpi2_percent })).sort((a, b) => b.value - a.value) || [], [directionsData]);
    const kpi3Data = useMemo(() => directionsData?.map(d => ({ direction: d.direction, value: d.kpi3_percent })).sort((a, b) => b.value - a.value) || [], [directionsData]);
    const kpi4Data = useMemo(() => directionsData?.map(d => ({ direction: d.direction, value: d.kpi5_percent })).sort((a, b) => b.value - a.value) || [], [directionsData]);

    const analysis = useMemo(() => {
        if (!directionsData || directionsData.length === 0) return { strengths: [], weaknesses: [], recommendations: [], topPerformers: [], needsImprovement: [] };
        const sortedByScore = [...directionsData].map(d => ({ ...d, score: Math.round((d.progression * 0.25 + d.kpi2_percent * 0.30 + d.kpi3_percent * 0.25 + d.kpi5_percent * 0.20)) })).sort((a, b) => b.score - a.score);
        const strengths: { direction: string; metric: string; value: number }[] = [];
        const weaknesses: { direction: string; metric: string; value: number }[] = [];
        const recommendations: { direction: string; recommendation: string; priority: 'high' | 'medium' | 'low' }[] = [];
        directionsData.forEach(d => {
            if (d.progression >= 70) strengths.push({ direction: d.direction, metric: "Taux d'achevement", value: d.progression });
            if (d.kpi2_percent >= 70) strengths.push({ direction: d.direction, metric: "Respect des delais", value: d.kpi2_percent });
            if (d.kpi3_percent >= 70) strengths.push({ direction: d.direction, metric: "Qualite des livrables", value: d.kpi3_percent });
            if (d.kpi5_percent >= 70) strengths.push({ direction: d.direction, metric: "Respect du budget", value: d.kpi5_percent });
            if (d.progression < 50) { weaknesses.push({ direction: d.direction, metric: "Taux d'achevement", value: d.progression }); recommendations.push({ direction: d.direction, recommendation: "Renforcer le suivi des activites", priority: d.progression < 30 ? 'high' : 'medium' }); }
            if (d.kpi2_percent < 50) { weaknesses.push({ direction: d.direction, metric: "Respect des delais", value: d.kpi2_percent }); recommendations.push({ direction: d.direction, recommendation: "Ameliorer la planification", priority: d.kpi2_percent < 30 ? 'high' : 'medium' }); }
            if (d.kpi3_percent < 50) { weaknesses.push({ direction: d.direction, metric: "Qualite des livrables", value: d.kpi3_percent }); recommendations.push({ direction: d.direction, recommendation: "Mettre en place des revues qualite", priority: d.kpi3_percent < 30 ? 'high' : 'medium' }); }
            if (d.kpi5_percent < 50) { weaknesses.push({ direction: d.direction, metric: "Respect du budget", value: d.kpi5_percent }); recommendations.push({ direction: d.direction, recommendation: "Renforcer le controle budgetaire", priority: d.kpi5_percent < 30 ? 'high' : 'medium' }); }
        });
        return { strengths: strengths.slice(0, 6), weaknesses: weaknesses.slice(0, 6), recommendations: recommendations.slice(0, 8), topPerformers: sortedByScore.slice(0, 3), needsImprovement: sortedByScore.slice(-3).reverse() };
    }, [directionsData]);

    const KpiChart = ({ title, subtitle, data, icon: Icon, color }: { title: string; subtitle: string; data: { direction: string; value: number }[]; icon: React.ElementType; color: string }) => (
        <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-gray-100/50 p-4 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`}><Icon className="text-white text-lg" /></div>
                <div><h3 className="text-sm font-bold text-gray-800">{title}</h3><p className="text-[11px] text-gray-600">{subtitle}</p></div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data} margin={{ left: 10, right: 10, top: 25, bottom: 60 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                    <XAxis dataKey="direction" type="category" tick={{ fontSize: 9 }} angle={-45} textAnchor="end" height={80} tickFormatter={(v) => v.length > 15 ? v.substring(0, 15) + '...' : v} />
                    <YAxis type="number" domain={[0, 100]} tick={{ fontSize: 10 }} tickFormatter={(v) => `${v}%`} />
                    <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} formatter={(value: number) => [`${value}%`, title]} />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={32}>
                        {data.map((entry, index) => (<Cell key={`cell-${index}`} fill={getBarColor(entry.value)} />))}
                        <LabelList dataKey="value" position="top" offset={8} formatter={(v: number) => `${v}%`} style={{ fontSize: 9, fontWeight: 600 }} />
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );

    if (loading) return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>;
    if (!directionsData || directionsData.length === 0) return <div className="text-center py-10 text-gray-500">Aucune donnee disponible</div>;

    return (
        <div className="space-y-4 w-full max-w-full overflow-x-hidden">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-gray-100/50 p-4 shadow-sm">
                    <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center"><FiCheckCircle className="text-white text-lg" /></div><div><p className="text-[11px] text-gray-600 uppercase tracking-wide font-medium">Achevement Moyen</p><p className="text-2xl font-bold text-gray-800">{globalStats?.avgProgression}%</p></div></div>
                    <p className="text-[11px] text-gray-600 mt-2">{globalStats?.closedActivities}/{globalStats?.totalActivities} activites cloturees</p>
                </div>
                <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-gray-100/50 p-4 shadow-sm">
                    <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center"><FiClock className="text-white text-lg" /></div><div><p className="text-[11px] text-gray-600 uppercase tracking-wide font-medium">Delais Moyen</p><p className="text-2xl font-bold text-gray-800">{globalStats?.avgDelais}%</p></div></div>
                    <p className="text-[11px] text-gray-600 mt-2">Respect des echeances</p>
                </div>
                <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-gray-100/50 p-4 shadow-sm">
                    <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center"><FiFileText className="text-white text-lg" /></div><div><p className="text-[11px] text-gray-600 uppercase tracking-wide font-medium">Qualite Moyenne</p><p className="text-2xl font-bold text-gray-800">{globalStats?.avgQualite}%</p></div></div>
                    <p className="text-[11px] text-gray-600 mt-2">Conformite des livrables</p>
                </div>
                <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-gray-100/50 p-4 shadow-sm">
                    <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center"><FiDollarSign className="text-white text-lg" /></div><div><p className="text-[11px] text-gray-600 uppercase tracking-wide font-medium">Budget Moyen</p><p className="text-2xl font-bold text-gray-800">{globalStats?.avgBudget}%</p></div></div>
                    <p className="text-[11px] text-gray-600 mt-2">Efficacite budgetaire</p>
                </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <KpiChart title="KPI 1 : Taux d'achevement" subtitle="Pourcentage d'activites cloturees par direction" data={kpi1Data} icon={FiCheckCircle} color="from-emerald-500 to-teal-600" />
                <KpiChart title="KPI 2 : Respect des delais" subtitle="Activites terminees dans les temps" data={kpi2Data} icon={FiClock} color="from-blue-500 to-indigo-600" />
                <KpiChart title="KPI 3 : Qualite des livrables" subtitle="Conformite des livrables produits" data={kpi3Data} icon={FiFileText} color="from-purple-500 to-violet-600" />
                <KpiChart title="KPI 4 : Respect du budget" subtitle="Consommation budgetaire maitrisee" data={kpi4Data} icon={FiDollarSign} color="from-amber-500 to-orange-600" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-gray-100/50 p-4 shadow-sm">
                    <div className="flex items-center gap-2 mb-4"><div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center"><TbTrendingUp className="text-emerald-600 text-lg" /></div><div><h3 className="text-sm font-semibold text-gray-700">Points Forts</h3><p className="text-[11px] text-gray-600">KPIs superieurs a 70%</p></div></div>
                    <div className="space-y-2 max-h-[250px] overflow-y-auto">{analysis.strengths.length > 0 ? analysis.strengths.map((s, idx) => (<div key={idx} className="flex items-center justify-between p-2.5 bg-emerald-50/50 rounded-lg border border-emerald-100"><div className="flex-1 min-w-0"><p className="text-[11px] font-medium text-gray-700 truncate">{s.direction}</p><p className="text-[10px] text-emerald-600 font-medium">{s.metric}</p></div><span className="text-sm font-bold text-emerald-600 ml-2 bg-emerald-100 px-2 py-0.5 rounded">{s.value}%</span></div>)) : <p className="text-xs text-gray-400 text-center py-4">Aucun point fort identifie</p>}</div>
                </div>
                <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-gray-100/50 p-4 shadow-sm">
                    <div className="flex items-center gap-2 mb-4"><div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center"><TbTrendingDown className="text-red-600 text-lg" /></div><div><h3 className="text-sm font-semibold text-gray-700">Points a Ameliorer</h3><p className="text-[11px] text-gray-600">KPIs inferieurs a 50%</p></div></div>
                    <div className="space-y-2 max-h-[250px] overflow-y-auto">{analysis.weaknesses.length > 0 ? analysis.weaknesses.map((w, idx) => (<div key={idx} className="flex items-center justify-between p-2.5 bg-red-50/50 rounded-lg border border-red-100"><div className="flex-1 min-w-0"><p className="text-[11px] font-medium text-gray-700 truncate">{w.direction}</p><p className="text-[10px] text-red-600 font-medium">{w.metric}</p></div><span className="text-sm font-bold text-red-600 ml-2 bg-red-100 px-2 py-0.5 rounded">{w.value}%</span></div>)) : <p className="text-xs text-gray-400 text-center py-4">Aucune faiblesse identifiee</p>}</div>
                </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-gray-100/50 p-4 shadow-sm">
                    <div className="flex items-center gap-2 mb-4"><div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center"><TbAward className="text-amber-600 text-lg" /></div><div><h3 className="text-sm font-semibold text-gray-700">Top 3 Directions</h3><p className="text-[11px] text-gray-600">Meilleures performances</p></div></div>
                    <div className="space-y-2">{analysis.topPerformers?.map((d, idx) => (<div key={idx} className="flex items-center gap-3 p-3 bg-gradient-to-r from-amber-50 to-yellow-50 rounded-lg border border-amber-100"><div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${idx === 0 ? 'bg-amber-500 text-white' : idx === 1 ? 'bg-gray-300 text-gray-700' : 'bg-amber-200 text-amber-700'}`}>{idx + 1}</div><div className="flex-1 min-w-0"><p className="text-xs font-medium text-gray-700 truncate">{d.direction}</p><p className="text-[11px] text-gray-600">{d.closedActivity}/{d.totalActivity} activites</p></div><span className="text-base font-bold text-amber-600">{d.score}%</span></div>))}</div>
                </div>
                <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-gray-100/50 p-4 shadow-sm">
                    <div className="flex items-center gap-2 mb-4"><div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center"><TbAlertCircle className="text-orange-600 text-lg" /></div><div><h3 className="text-sm font-semibold text-gray-700">Directions a Accompagner</h3><p className="text-[11px] text-gray-600">Suivi renforce necessaire</p></div></div>
                    <div className="space-y-2">{analysis.needsImprovement?.map((d, idx) => (<div key={idx} className="flex items-center gap-3 p-3 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg border border-orange-100"><div className="w-8 h-8 rounded-full bg-orange-200 flex items-center justify-center"><TbAlertTriangle className="text-orange-600 text-sm" /></div><div className="flex-1 min-w-0"><p className="text-xs font-medium text-gray-700 truncate">{d.direction}</p><p className="text-[11px] text-gray-600">{d.closedActivity}/{d.totalActivity} activites</p></div><span className="text-base font-bold text-orange-600">{d.score}%</span></div>))}</div>
                </div>
            </div>
            <div className="bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 backdrop-blur-sm rounded-xl border border-purple-100/50 p-4 shadow-sm">
                <div className="flex items-center gap-2 mb-4"><div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20"><TbBulb className="text-white text-lg" /></div><div><h3 className="text-sm font-semibold text-gray-800">Recommandations 2026</h3><p className="text-[11px] text-gray-600">Actions prioritaires</p></div></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">{analysis.recommendations.length > 0 ? analysis.recommendations.map((r, idx) => (<div key={idx} className={`p-3 rounded-lg border ${r.priority === 'high' ? 'bg-red-50/70 border-red-200' : r.priority === 'medium' ? 'bg-amber-50/70 border-amber-200' : 'bg-blue-50/70 border-blue-200'}`}><span className={`text-[8px] font-bold px-1.5 py-0.5 rounded ${r.priority === 'high' ? 'bg-red-500 text-white' : r.priority === 'medium' ? 'bg-amber-500 text-white' : 'bg-blue-500 text-white'}`}>{r.priority === 'high' ? 'URGENT' : 'PRIORITE'}</span><p className="text-[11px] font-semibold text-gray-700 mt-1">{r.direction}</p><p className="text-[11px] text-gray-700 mt-1">{r.recommendation}</p></div>)) : <p className="col-span-2 text-center py-4 text-xs text-gray-400">Toutes les directions performent bien</p>}</div>
                <div className="mt-4 p-3 bg-white/60 rounded-lg border border-gray-200"><h4 className="text-[11px] font-semibold text-gray-700 mb-2 flex items-center gap-1.5"><TbTarget className="text-indigo-500" />Objectifs 2026</h4><ul className="space-y-1.5"><li className="text-[11px] text-gray-700 flex items-start gap-2"><span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1 flex-shrink-0" />Taux d achevement global de 80%</li><li className="text-[11px] text-gray-700 flex items-start gap-2"><span className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-1 flex-shrink-0" />Ameliorer le respect des delais de 15%</li><li className="text-[11px] text-gray-700 flex items-start gap-2"><span className="w-1.5 h-1.5 rounded-full bg-pink-500 mt-1 flex-shrink-0" />Qualite des livrables a 75%</li><li className="text-[11px] text-gray-700 flex items-start gap-2"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1 flex-shrink-0" />Respect budgetaire au-dessus de 85%</li></ul></div>
            </div>
        </div>
    );
};

export default PerformanceDashboard;
