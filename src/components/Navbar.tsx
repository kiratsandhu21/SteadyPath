import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  FileText,
  Settings,
  Bell,
  Upload,
  RefreshCw,
  Sliders,
  ChevronDown,
  ShieldCheck,
  Zap,
} from 'lucide-react';

export type NavTab = 'Dashboard' | 'Progress' | 'Reports' | 'Settings';
export type LiveStatus = 'disconnected' | 'connecting' | 'connected' | 'live';

interface NavbarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onRefreshData: () => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  tremorEventsCount: number;
  isLoading?: boolean;
  liveStatus?: LiveStatus;
  streamHz?: number;
  livePacketsCount?: number;
  onReconnect?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  onRefreshData,
  onFileUpload,
  tremorEventsCount,
  isLoading = false,
  liveStatus = 'disconnected',
  streamHz = 0,
  livePacketsCount = 0,
  onReconnect,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const navItems: { label: NavTab; icon: React.ReactNode }[] = [
    { label: 'Dashboard', icon: <Activity className="w-4 h-4" /> },
    { label: 'Progress', icon: <BarChart3 className="w-4 h-4" /> },
    { label: 'Reports', icon: <FileText className="w-4 h-4" /> },
    { label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200/80 transition-all duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Logo and Brand */}
        <div className="flex items-center gap-8">
          <div
            onClick={() => onSelectTab('Dashboard')}
            className="flex items-center gap-3 cursor-pointer group select-none"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform duration-200">
              {/* Stylized stabilizing spoon / gyro wave icon */}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5"
              >
                <path d="M12 2a5 5 0 0 0-5 5c0 2.2 1.5 4.1 3.5 4.7V19a2 2 0 1 0 4 0v-7.3c2-.6 3.5-2.5 3.5-4.7a5 5 0 0 0-5-5Z" />
                <path d="M4 12c2.5-1.5 5.5-1.5 8 0s5.5 1.5 8 0" strokeDasharray="2 2" strokeWidth="1.5" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-xl tracking-tight text-slate-900 font-sans">
                  SteadyPath
                </span>
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200/60">
                  Spoon v2.4
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">Self-Stabilizing Tremor Dashboard</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1 rounded-full border border-slate-200/60">
            {navItems.map((item) => {
              const isActive = currentTab === item.label;
              return (
                <button
                  key={item.label}
                  onClick={() => onSelectTab(item.label)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-150 ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-sm shadow-slate-900/5'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                  }`}
                >
                  <span className={isActive ? 'text-emerald-600' : 'text-slate-400'}>
                    {item.icon}
                  </span>
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Actions: Hardware Status, Notifications, Upload, Profile */}
        <div className="flex items-center gap-3">
          {/* Hardware Connection Pill */}
          <div
            onClick={liveStatus === 'disconnected' ? onReconnect : undefined}
            title={
              liveStatus === 'live'
                ? `Streaming live at ${streamHz} Hz (${livePacketsCount} packets received)`
                : liveStatus === 'connected'
                ? 'Bridge server connected. Ready for ESP32 telemetry.'
                : 'Click to connect to live telemetry bridge (ws://localhost:5001/ws)'
            }
            className={`hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-all ${
              liveStatus === 'live'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300 shadow-xs'
                : liveStatus === 'connected'
                ? 'bg-amber-50 text-amber-800 border-amber-300'
                : liveStatus === 'connecting'
                ? 'bg-sky-50 text-sky-800 border-sky-300'
                : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200 cursor-pointer'
            }`}
          >
            <span className="relative flex h-2 w-2">
              {liveStatus === 'live' && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              )}
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${
                  liveStatus === 'live'
                    ? 'bg-emerald-500'
                    : liveStatus === 'connected'
                    ? 'bg-amber-500'
                    : liveStatus === 'connecting'
                    ? 'bg-sky-500'
                    : 'bg-slate-400'
                }`}
              ></span>
            </span>
            <span className="font-semibold">
              {liveStatus === 'live'
                ? `ESP32 LIVE (${streamHz} Hz)`
                : liveStatus === 'connected'
                ? 'ESP32 Bridge Ready'
                : liveStatus === 'connecting'
                ? 'Connecting ESP32...'
                : 'Connect ESP32'}
            </span>
            {liveStatus === 'live' && (
              <>
                <span className="text-emerald-400">•</span>
                <span className="font-mono text-[10px] text-emerald-700">
                  {livePacketsCount} pkts
                </span>
              </>
            )}
          </div>

          {/* Refresh / Re-sync button */}
          <button
            onClick={onRefreshData}
            disabled={isLoading}
            title="Reload Sensor Data from sensor_data.csv"
            className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-emerald-600' : ''}`} />
          </button>

          {/* Upload Custom CSV */}
          <label
            title="Upload another sensor_data.csv"
            className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 shadow-xs cursor-pointer transition-all"
          >
            <Upload className="w-3.5 h-3.5 text-slate-500" />
            <span>Load CSV</span>
            <input
              type="file"
              accept=".csv"
              onChange={onFileUpload}
              className="hidden"
            />
          </label>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowProfileMenu(false);
              }}
              className="relative p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              {tremorEventsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white"></span>
              )}
            </button>

            {/* Notification Dropdown */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 p-4 z-50">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h4 className="font-semibold text-sm text-slate-900">Device Alerts</h4>
                  <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                    {tremorEventsCount} Spikes
                  </span>
                </div>
                <div className="mt-3 space-y-2.5 max-h-64 overflow-y-auto">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <p className="font-semibold text-slate-800 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      Active Stabilization
                    </p>
                    <p className="text-slate-500 mt-1">
                      Motors X & Y responded with counter-damping within 18ms.
                    </p>
                  </div>
                  {tremorEventsCount > 0 && (
                    <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/60 text-xs">
                      <p className="font-semibold text-amber-900">
                        {tremorEventsCount} Tremor Spikes ({'>'}45°) Detected
                      </p>
                      <p className="text-amber-700/80 mt-1">
                        High amplitude roll and pitch compensation engaged during meal sessions.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile Avatar / Menu */}
          <div className="relative">
            <button
              onClick={() => {
                setShowProfileMenu(!showProfileMenu);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full hover:bg-slate-100 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-slate-800 to-slate-600 text-white flex items-center justify-center font-bold text-xs ring-2 ring-white shadow-xs">
                EV
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-semibold text-slate-800 leading-tight">Eleanor Vance</p>
                <p className="text-[10px] text-slate-400 font-medium">Patient #4081</p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50">
                <div className="px-3 py-2 border-b border-slate-100 mb-1">
                  <p className="text-xs font-bold text-slate-800">Eleanor Vance</p>
                  <p className="text-[11px] text-slate-400">Dr. Aris Thorne (Neurology)</p>
                </div>
                <button
                  onClick={() => {
                    onSelectTab('Settings');
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-xl"
                >
                  <Sliders className="w-3.5 h-3.5 text-slate-400" />
                  Calibration Settings
                </button>
                <button
                  onClick={() => {
                    onSelectTab('Reports');
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-xl"
                >
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                  Physician Export
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Nav bar */}
      <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center justify-around bg-white">
        {navItems.map((item) => (
          <button
            key={item.label}
            onClick={() => onSelectTab(item.label)}
            className={`flex flex-col items-center gap-1 py-1 px-3 text-xs font-semibold ${
              currentTab === item.label ? 'text-emerald-600' : 'text-slate-500'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    </header>
  );
};
