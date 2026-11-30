import React, { useState, useEffect } from 'react';
import { VisitRecord, Patient, RiskLevel } from '../types';
import { storage } from '../lib/storage';
import { playAlertSound, playAlertVibration } from '../lib/speech';
import { 
  ShieldAlert, 
  AlertTriangle, 
  Users, 
  Clock, 
  CheckCircle, 
  PhoneCall, 
  Radio, 
  Filter, 
  Search,
  RefreshCw
} from 'lucide-react';

interface SupervisorDashboardProps {
  onBackToWorker?: () => void;
}

export const SupervisorDashboard: React.FC<SupervisorDashboardProps> = ({ onBackToWorker }) => {
  const [visits, setVisits] = useState<VisitRecord[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<'ALL' | RiskLevel>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [newRedAlert, setNewRedAlert] = useState<VisitRecord | null>(null);

  // Load initial data
  useEffect(() => {
    setVisits(storage.getVisits());
    setPatients(storage.getPatients());

    // Listen on BroadcastChannel for live events
    const unsubscribe = storage.subscribe((event) => {
      if (event.type === 'NEW_VISIT') {
        const newVisit = event.payload as VisitRecord;
        setVisits((prev) => [newVisit, ...prev.filter((v) => v.id !== newVisit.id)]);
        setPatients(storage.getPatients());

        // If high risk, trigger pulse & audio alarm
        if (newVisit.riskLevel === 'RED') {
          setNewRedAlert(newVisit);
          playAlertSound('RED');
          playAlertVibration();

          // Auto dismiss banner pulse after 10s
          setTimeout(() => {
            setNewRedAlert(null);
          }, 10000);
        }
      } else if (event.type === 'ACK_VISIT') {
        const { visitId } = event.payload as { visitId: string };
        setVisits((prev) =>
          prev.map((v) => (v.id === visitId ? { ...v, acknowledged: true } : v))
        );
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const handleAcknowledge = (visitId: string) => {
    storage.acknowledgeVisit(visitId);
    setVisits((prev) =>
      prev.map((v) => (v.id === visitId ? { ...v, acknowledged: true } : v))
    );
    if (newRedAlert?.id === visitId) {
      setNewRedAlert(null);
    }
  };

  // KPIs
  const totalPatientsCount = patients.length;
  const visitsTodayCount = visits.length;
  const redCasesCount = visits.filter((v) => v.riskLevel === 'RED').length;
  const yellowCasesCount = visits.filter((v) => v.riskLevel === 'YELLOW').length;
  const avgTimeSeconds = Math.round(
    visits.reduce((acc, v) => acc + (v.timeSpentSeconds || 28), 0) / (visits.length || 1)
  );

  // Filter and sort: RED first, then by timestamp desc
  const filteredVisits = visits
    .filter((v) => {
      if (selectedFilter !== 'ALL' && v.riskLevel !== selectedFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          v.patientName.toLowerCase().includes(q) ||
          v.village.toLowerCase().includes(q) ||
          v.workerName.toLowerCase().includes(q) ||
          v.riskTitle.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (a.riskLevel === 'RED' && b.riskLevel !== 'RED') return -1;
      if (a.riskLevel !== 'RED' && b.riskLevel === 'RED') return 1;
      if (a.riskLevel === 'YELLOW' && b.riskLevel === 'GREEN') return -1;
      if (a.riskLevel === 'GREEN' && b.riskLevel === 'YELLOW') return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
              <span className="text-xs font-bold tracking-widest uppercase text-emerald-400 flex items-center gap-1">
                <Radio className="w-3.5 h-3.5" /> LIVE TELEMETRY STREAM
              </span>
            </div>
            <h1 className="text-3xl font-black tracking-tight text-white mt-1">
              PHC Supervisor & Doctor Dashboard
            </h1>
            <p className="text-sm text-slate-400">
              Prathmik Swasthya Kendra (PHC) Rampur • Real-time Field Telemetry
            </p>
          </div>

          <div className="flex items-center gap-3">
            {onBackToWorker && (
              <button
                onClick={onBackToWorker}
                className="px-4 py-2.5 bg-purple-700 hover:bg-purple-600 text-white rounded-xl text-sm font-bold shadow-md transition"
              >
                ← ASHA Worker View
              </button>
            )}
            <button
              onClick={() => {
                setVisits(storage.getVisits());
                setPatients(storage.getPatients());
              }}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition"
              title="Refresh"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Live Slide-in Alert Banner for new RED cases */}
        {newRedAlert && (
          <div className="w-full bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white p-4 rounded-2xl shadow-2xl border-2 border-red-300 animate-bounce flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white/20 rounded-xl">
                <ShieldAlert className="w-8 h-8 text-white animate-spin" />
              </div>
              <div>
                <span className="px-2 py-0.5 bg-white text-red-700 text-xs font-black rounded uppercase">
                  🚨 NEW RED EMERGENCY ALERT
                </span>
                <h3 className="text-xl font-black mt-0.5">
                  {newRedAlert.patientName} ({newRedAlert.village}) - {newRedAlert.riskTitle}
                </h3>
                <p className="text-sm text-red-100 font-medium">
                  {newRedAlert.recommendedAction} • Worker: {newRedAlert.workerName}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <a
                href="tel:9876543210"
                className="px-4 py-2 bg-white text-red-700 hover:bg-red-50 rounded-xl font-bold text-sm flex items-center gap-1.5 shadow"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Call ASHA</span>
              </a>
              <button
                onClick={() => handleAcknowledge(newRedAlert.id)}
                className="px-4 py-2 bg-red-950/60 hover:bg-red-950 text-white rounded-xl font-bold text-sm border border-red-400"
              >
                Acknowledge
              </button>
            </div>
          </div>
        )}

        {/* Top KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
          <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700">
            <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase">
              <span>Total Patients</span>
              <Users className="w-4 h-4 text-purple-400" />
            </div>
            <p className="text-3xl font-black text-white mt-2">{totalPatientsCount}</p>
            <span className="text-[11px] text-emerald-400 font-medium mt-1 block">Active under PHC</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700">
            <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase">
              <span>Visits Logged</span>
              <CheckCircle className="w-4 h-4 text-sky-400" />
            </div>
            <p className="text-3xl font-black text-white mt-2">{visitsTodayCount}</p>
            <span className="text-[11px] text-sky-400 font-medium mt-1 block">Field sync active</span>
          </div>

          <div className="p-4 rounded-2xl bg-red-950/40 border-2 border-red-500/50">
            <div className="flex items-center justify-between text-red-300 text-xs font-bold uppercase">
              <span>RED Cases</span>
              <ShieldAlert className="w-4 h-4 text-red-400" />
            </div>
            <p className="text-3xl font-black text-red-400 mt-2">{redCasesCount}</p>
            <span className="text-[11px] text-red-300 font-bold mt-1 block">Requires Doctor Review</span>
          </div>

          <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40">
            <div className="flex items-center justify-between text-amber-300 text-xs font-bold uppercase">
              <span>YELLOW Cases</span>
              <AlertTriangle className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-3xl font-black text-amber-400 mt-2">{yellowCasesCount}</p>
            <span className="text-[11px] text-amber-300 font-medium mt-1 block">Follow-up needed</span>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 col-span-2 md:col-span-1">
            <div className="flex items-center justify-between text-emerald-300 text-xs font-bold uppercase">
              <span>Entry Speed</span>
              <Clock className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-3xl font-black text-emerald-400 mt-2">{avgTimeSeconds}s</p>
            <span className="text-[11px] text-emerald-300 font-extrabold mt-1 block">⚡ 95% faster than 10m</span>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-800/60 p-3 rounded-2xl border border-slate-700">
          <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto no-scrollbar">
            <Filter className="w-4 h-4 text-slate-400 ml-1" />
            <button
              onClick={() => setSelectedFilter('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                selectedFilter === 'ALL'
                  ? 'bg-purple-600 text-white'
                  : 'bg-slate-700/60 text-slate-300 hover:bg-slate-700'
              }`}
            >
              All ({visits.length})
            </button>
            <button
              onClick={() => setSelectedFilter('RED')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition ${
                selectedFilter === 'RED'
                  ? 'bg-red-600 text-white'
                  : 'bg-red-950/40 text-red-300 hover:bg-red-900/50'
              }`}
            >
              🔴 RED ({redCasesCount})
            </button>
            <button
              onClick={() => setSelectedFilter('YELLOW')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition ${
                selectedFilter === 'YELLOW'
                  ? 'bg-amber-600 text-white'
                  : 'bg-amber-950/40 text-amber-300 hover:bg-amber-900/50'
              }`}
            >
              🟡 YELLOW ({yellowCasesCount})
            </button>
            <button
              onClick={() => setSelectedFilter('GREEN')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition ${
                selectedFilter === 'GREEN'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-emerald-950/40 text-emerald-300 hover:bg-emerald-900/50'
              }`}
            >
              🟢 GREEN
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search patient, village..."
              className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 font-medium"
            />
          </div>
        </div>

        {/* High Risk Table - Sorted RED first */}
        <div className="bg-slate-800/80 rounded-2xl border border-slate-700 overflow-hidden shadow-xl">
          <div className="p-4 border-b border-slate-700 flex items-center justify-between">
            <h2 className="text-lg font-black text-white flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-red-500" />
              <span>Prioritized Patient Telemetry (RED cases on top)</span>
            </h2>
            <span className="text-xs text-slate-400 font-semibold">
              BroadcastChannel Live Stream Active
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-900/70 text-xs uppercase font-bold text-slate-400 border-b border-slate-700">
                <tr>
                  <th className="py-3 px-4">Risk Level</th>
                  <th className="py-3 px-4">Patient & Village</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Diagnosis / Flags</th>
                  <th className="py-3 px-4">Recommended Action</th>
                  <th className="py-3 px-4">Worker</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/60">
                {filteredVisits.map((visit) => {
                  const isRed = visit.riskLevel === 'RED';
                  const isYellow = visit.riskLevel === 'YELLOW';
                  const timeFormatted = new Date(visit.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  });

                  return (
                    <tr
                      key={visit.id}
                      className={`transition-colors hover:bg-slate-700/40 ${
                        isRed ? 'bg-red-950/20' : isYellow ? 'bg-amber-950/10' : ''
                      }`}
                    >
                      {/* Risk Badge */}
                      <td className="py-3.5 px-4 font-black">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black uppercase ${
                            isRed
                              ? 'bg-red-600 text-white animate-pulse'
                              : isYellow
                              ? 'bg-amber-500 text-slate-950'
                              : 'bg-emerald-600 text-white'
                          }`}
                        >
                          {isRed ? '🚨 RED' : isYellow ? '⚠️ YEL' : '✅ GRN'}
                        </span>
                      </td>

                      {/* Patient & Village */}
                      <td className="py-3.5 px-4 font-bold text-white">
                        <div className="flex flex-col">
                          <span className="text-base text-white">{visit.patientName}</span>
                          <span className="text-xs text-slate-400 font-normal">
                            📍 {visit.village} • {timeFormatted}
                          </span>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 bg-slate-700 text-slate-200 text-xs font-bold rounded-md">
                          {visit.category}
                        </span>
                      </td>

                      {/* Diagnosis / Facts */}
                      <td className="py-3.5 px-4 font-medium">
                        <p className="text-sm font-bold text-slate-100">{visit.riskTitle}</p>
                        <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                          {visit.riskReason}
                        </p>
                      </td>

                      {/* Action */}
                      <td className="py-3.5 px-4">
                        <span className={`text-xs font-bold ${isRed ? 'text-red-300' : 'text-slate-300'}`}>
                          {visit.recommendedAction}
                        </span>
                      </td>

                      {/* Worker */}
                      <td className="py-3.5 px-4 text-xs font-semibold text-slate-300">
                        {visit.workerName}
                      </td>

                      {/* Action Buttons */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <a
                            href="tel:9876543210"
                            className="p-2 bg-slate-700 hover:bg-slate-600 text-emerald-400 rounded-xl transition"
                            title="Call ASHA Worker"
                          >
                            <PhoneCall className="w-4 h-4" />
                          </a>

                          {visit.acknowledged ? (
                            <span className="px-2.5 py-1 text-xs font-bold text-slate-400 bg-slate-800 rounded-lg border border-slate-700">
                              ✓ Ack
                            </span>
                          ) : (
                            <button
                              onClick={() => handleAcknowledge(visit.id)}
                              className="px-2.5 py-1 text-xs font-bold bg-purple-700 hover:bg-purple-600 text-white rounded-lg transition active:scale-95 shadow"
                            >
                              Ack
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
