import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  Circle, 
  Plus, 
  Trash2, 
  Activity, 
  Moon, 
  Zap, 
  Droplets,
  TrendingUp,
  Award,
  Calendar as CalendarIcon,
  ChevronRight,
  Sparkles,
  Sun,
  Settings,
  Smile,
  Meh,
  Frown,
  Battery,
  Target,
  Trophy,
  Flame,
  User,
  LayoutDashboard,
  Bell,
  Clock,
  AlertCircle,
  X,
  ChevronLeft,
  Edit3,
  StickyNote,
  Trash
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, subDays, addMonths, subMonths, isToday } from 'date-fns';
import { cn } from './lib/utils';
import { Task, DailyStats, Mood, Badge, UserProfile, Priority, Note } from './types';
import { GoogleGenAI } from "@google/genai";

// Mock Data
const INITIAL_TASKS: Task[] = [
  { id: '1', title: 'Morning Meditation', completed: true, category: 'health', priority: 'medium', createdAt: Date.now(), points: 10 },
  { id: '2', title: 'Deep Work: Project Ignite', completed: false, category: 'work', priority: 'high', dueTime: '14:00', createdAt: Date.now(), points: 25 },
  { id: '3', title: 'Read 20 pages', completed: false, category: 'personal', priority: 'low', createdAt: Date.now(), points: 5 },
];

const MOCK_STATS: DailyStats[] = [
  { date: format(subDays(new Date(), 6), 'yyyy-MM-dd'), sleepHours: 7.5, waterIntake: 8, productivityScore: 85, steps: 8000, mood: 'happy' },
  { date: format(subDays(new Date(), 5), 'yyyy-MM-dd'), sleepHours: 6.8, waterIntake: 6, productivityScore: 70, steps: 6500, mood: 'neutral' },
  { date: format(subDays(new Date(), 4), 'yyyy-MM-dd'), sleepHours: 8.2, waterIntake: 10, productivityScore: 95, steps: 12000, mood: 'focused' },
  { date: format(subDays(new Date(), 3), 'yyyy-MM-dd'), sleepHours: 7.0, waterIntake: 7, productivityScore: 80, steps: 9000, mood: 'calm' },
  { date: format(subDays(new Date(), 2), 'yyyy-MM-dd'), sleepHours: 7.4, waterIntake: 9, productivityScore: 88, steps: 10500, mood: 'happy' },
  { date: format(subDays(new Date(), 1), 'yyyy-MM-dd'), sleepHours: 8.5, waterIntake: 5, productivityScore: 60, steps: 4000, mood: 'tired' },
  { date: format(new Date(), 'yyyy-MM-dd'), sleepHours: 7.8, waterIntake: 8, productivityScore: 75, steps: 7000, mood: 'neutral' },
];

const INITIAL_BADGES: Badge[] = [
  { id: '1', name: 'Early Bird', description: 'Complete a task before 7 AM', icon: '🌅' },
  { id: '2', name: 'Hydration Hero', description: 'Drink 8+ glasses of water', icon: '💧' },
  { id: '3', name: 'Streak Master', description: '7-day activity streak', icon: '🔥' },
  { id: '4', name: 'Zen Master', description: 'Complete 10 health tasks', icon: '🧘' },
  { id: '5', name: 'Night Owl', description: 'Complete a task after 10 PM', icon: '🦉' },
  { id: '6', name: 'Productivity King', description: '90%+ productivity for 3 days', icon: '👑' },
  { id: '7', name: 'Consistency King', description: '14-day activity streak', icon: '💎' },
  { id: '8', name: 'Water Warrior', description: 'Drink 12+ glasses of water', icon: '🌊' },
];

const RANKS = [
  { name: 'Novice', minXP: 0, color: 'text-slate-400', bg: 'bg-slate-400/10', description: 'The beginning of your journey.' },
  { name: 'Aspirant', minXP: 500, color: 'text-emerald-400', bg: 'bg-emerald-400/10', description: 'Showing promise and dedication.' },
  { name: 'Vanguard', minXP: 1500, color: 'text-cyan-400', bg: 'bg-cyan-400/10', description: 'Leading the way with consistency.' },
  { name: 'Elite', minXP: 3000, color: 'text-indigo-400', bg: 'bg-indigo-400/10', description: 'A master of productivity and focus.' },
  { name: 'Master', minXP: 5000, color: 'text-amber-400', bg: 'bg-amber-400/10', description: 'Your discipline is unmatched.' },
  { name: 'Titan', minXP: 8000, color: 'text-orange-400', bg: 'bg-orange-400/10', description: 'A force of nature in peak performance.' },
  { name: 'Legend', minXP: 12000, color: 'text-purple-400', bg: 'bg-purple-400/10', description: 'Your name is etched in the hall of fame.' },
  { name: 'Mythic', minXP: 20000, color: 'text-rose-400', bg: 'bg-rose-400/10', description: 'Beyond human limits. Pure potential.' },
];

const MOOD_CONFIG: Record<Mood, { icon: any, color: string, label: string }> = {
  happy: { icon: Smile, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10', label: 'Happy' },
  neutral: { icon: Meh, color: 'text-slate-500 bg-slate-50 dark:bg-slate-500/10', label: 'Neutral' },
  stressed: { icon: Activity, color: 'text-orange-500 bg-orange-50 dark:bg-orange-500/10', label: 'Stressed' },
  tired: { icon: Battery, color: 'text-blue-500 bg-blue-50 dark:bg-blue-500/10', label: 'Tired' },
  focused: { icon: Target, color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-500/10', label: 'Focused' },
  calm: { icon: Moon, color: 'text-cyan-500 bg-cyan-50 dark:bg-cyan-500/10', label: 'Calm' },
};

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [newTask, setNewTask] = useState('');
  const [newPriority, setNewPriority] = useState<Priority>('medium');
  const [newDueTime, setNewDueTime] = useState('');
  const [stats, setStats] = useState<DailyStats[]>(MOCK_STATS);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'tasks' | 'notes' | 'stats' | 'calendar' | 'settings'>('dashboard');
  const [notes, setNotes] = useState<Note[]>([
    {
      id: '1',
      title: 'Morning Reflection',
      content: 'Focus on deep work today. Avoid distractions before noon.',
      createdAt: Date.now() - 86400000,
      color: 'bg-amber-100'
    },
    {
      id: '2',
      title: 'Project Ideas',
      content: '1. Gamified fitness tracker\n2. AI-powered recipe generator\n3. Minimalist habit builder',
      createdAt: Date.now() - 172800000,
      color: 'bg-blue-100'
    }
  ]);
  const [newNote, setNewNote] = useState({ title: '', content: '' });
  const [motivation, setMotivation] = useState<string>("Ignite your potential today.");
  const [isGenerating, setIsGenerating] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: 'Alex',
    avatar: '⚡',
    accentColor: 'indigo',
    points: 1250,
    totalXP: 1250,
    streak: 12,
    level: 5,
    rank: 'Aspirant',
    badges: INITIAL_BADGES.slice(0, 2),
    theme: 'light',
    dailyGoals: {
      sleep: 8,
      water: 3,
      steps: 10000
    },
    notifications: {
      tasks: true,
      streaks: true,
      motivation: true
    }
  });
  const [selectedMood, setSelectedMood] = useState<Mood | null>(null);
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [isRankModalOpen, setIsRankModalOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<Date | null>(new Date());
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'info'} | null>(null);

  // Daily Log State
  const [logData, setLogData] = useState({
    sleep: 7,
    water: 8,
    steps: 5000,
    productivity: 70
  });

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const completedCount = tasks.filter(t => t.completed).length;
  const progress = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;

  const latestStats = stats[stats.length - 1];
  const radarData = [
    { subject: 'Sleep', A: (latestStats.sleepHours / 10) * 100, fullMark: 100 },
    { subject: 'Water', A: (latestStats.waterIntake / 4) * 100, fullMark: 100 },
    { subject: 'Productivity', A: latestStats.productivityScore, fullMark: 100 },
    { subject: 'Activity', A: (latestStats.steps / 15000) * 100, fullMark: 100 },
    { subject: 'Mood', A: latestStats.mood === 'happy' ? 100 : latestStats.mood === 'focused' ? 90 : latestStats.mood === 'calm' ? 80 : latestStats.mood === 'neutral' ? 60 : 40, fullMark: 100 },
  ];

  const getAccentColor = (type: 'text' | 'bg' | 'border' | 'ring' | 'fill' | 'shadow') => {
    const color = userProfile.accentColor;
    const mapping: Record<string, Record<string, string>> = {
      indigo: { text: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-600', ring: 'ring-indigo-500/20', border: 'border-indigo-500', fill: '#4f46e5', shadow: 'shadow-indigo-200' },
      rose: { text: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-600', ring: 'ring-rose-500/20', border: 'border-rose-500', fill: '#e11d48', shadow: 'shadow-rose-200' },
      emerald: { text: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-600', ring: 'ring-emerald-500/20', border: 'border-emerald-500', fill: '#10b981', shadow: 'shadow-emerald-200' },
      amber: { text: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-600', ring: 'ring-amber-500/20', border: 'border-amber-500', fill: '#d97706', shadow: 'shadow-amber-200' },
      cyan: { text: 'text-cyan-600 dark:text-cyan-400', bg: 'bg-cyan-600', ring: 'ring-cyan-500/20', border: 'border-cyan-500', fill: '#0891b2', shadow: 'shadow-cyan-200' },
    };
    return mapping[color][type];
  };

  const generateMotivation = async () => {
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const completed = tasks.filter(t => t.completed).length;
      const total = tasks.length;
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `The user has completed ${completed} out of ${total} tasks today. 
        Their current mood is ${selectedMood || 'unknown'}.
        Give them a short, punchy, and highly motivational quote or advice (max 20 words) 
        to keep them going. Be creative and use their mood for context if available.`,
      });
      
      setMotivation(response.text || "Keep pushing forward, your potential is limitless!");
    } catch (error) {
      console.error("Failed to generate motivation:", error);
      setMotivation("Success is the sum of small efforts, repeated day in and day out.");
    } finally {
      setIsGenerating(false);
    }
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    const task: Task = {
      id: Math.random().toString(36).substr(2, 9),
      title: newTask,
      completed: false,
      category: 'other',
      priority: newPriority,
      dueTime: newDueTime || undefined,
      createdAt: Date.now(),
      points: newPriority === 'high' ? 25 : newPriority === 'medium' ? 15 : 10
    };
    setTasks([task, ...tasks]);
    setNewTask('');
    setNewDueTime('');
    setNotification({ message: 'Task ignited!', type: 'success' });
  };

  const addNote = () => {
    if (!newNote.title.trim() && !newNote.content.trim()) return;
    const note: Note = {
      id: Math.random().toString(36).substr(2, 9),
      title: newNote.title || 'Untitled Note',
      content: newNote.content,
      createdAt: Date.now(),
      color: ['bg-amber-100', 'bg-blue-100', 'bg-emerald-100', 'bg-rose-100', 'bg-purple-100'][Math.floor(Math.random() * 5)]
    };
    setNotes([note, ...notes]);
    setNewNote({ title: '', content: '' });
    setNotification({ message: 'Note captured.', type: 'success' });
  };

  const deleteNote = (id: string) => {
    setNotes(notes.filter(n => n.id !== id));
    setNotification({ message: 'Note removed.', type: 'info' });
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => {
      if (t.id === id) {
        const newCompleted = !t.completed;
        if (newCompleted) {
          const xpGain = t.points;
          const newTotalXP = userProfile.totalXP + xpGain;
          const newLevel = Math.floor(newTotalXP / 1000) + 1;
          const newRank = [...RANKS].reverse().find(r => newTotalXP >= r.minXP)?.name || 'Novice';
          
          setUserProfile(prev => ({ 
            ...prev, 
            points: prev.points + xpGain,
            totalXP: newTotalXP,
            level: newLevel,
            rank: newRank
          }));
          setNotification({ message: `+${xpGain} XP Gained!`, type: 'success' });
        }
        return { ...t, completed: newCompleted };
      }
      return t;
    }));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const handleLogStats = (e: React.FormEvent) => {
    e.preventDefault();
    const today = format(new Date(), 'yyyy-MM-dd');
    const newStat: DailyStats = {
      date: today,
      sleepHours: logData.sleep,
      waterIntake: logData.water,
      steps: logData.steps,
      productivityScore: logData.productivity,
      mood: selectedMood || 'neutral'
    };
    
    setStats(prev => {
      const filtered = prev.filter(s => s.date !== today);
      return [...filtered, newStat];
    });
    
    setIsLogModalOpen(false);
    setNotification({ message: 'Daily stats logged!', type: 'success' });
    
    // XP for logging
    setUserProfile(prev => {
      const moodBonus = selectedMood ? 25 : 0;
      const newTotalXP = prev.totalXP + 50 + moodBonus;
      const newLevel = Math.floor(newTotalXP / 1000) + 1;
      const newRank = [...RANKS].reverse().find(r => newTotalXP >= r.minXP)?.name || 'Novice';
      return { ...prev, totalXP: newTotalXP, level: newLevel, rank: newRank };
    });
  };

  const calendarDays = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth)
  });

  const selectedDateStats = stats.find(s => s.date === format(selectedCalendarDate || new Date(), 'yyyy-MM-dd'));

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col md:flex-row transition-colors duration-300 pb-20 md:pb-0">
      {/* Sidebar Navigation - Desktop */}
      <nav className="hidden md:flex w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-6 flex-col gap-8 z-20">
        <div className="flex items-center justify-between">
          <div className={cn("flex items-center gap-2", getAccentColor('text'))}>
            <div className={cn("p-2 rounded-xl text-white", getAccentColor('bg'))}>
              <Flame size={24} />
            </div>
            <span className="font-display font-bold text-2xl tracking-tight">Ignite</span>
          </div>
          <button 
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className={cn("p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 transition-all hover:text-indigo-600", `hover:${getAccentColor('text')}`)}
          >
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {[
            { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
            { id: 'tasks', icon: CheckCircle2, label: 'Daily Tasks' },
            { id: 'notes', icon: StickyNote, label: 'Quick Notes' },
            { id: 'stats', icon: TrendingUp, label: 'Analytics' },
            { id: 'calendar', icon: CalendarIcon, label: 'Calendar' },
            { id: 'settings', icon: Settings, label: 'Settings' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium",
                activeTab === item.id 
                  ? cn("bg-indigo-50 dark:bg-indigo-500/10 shadow-sm", getAccentColor('text')) 
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100"
              )}
            >
              <item.icon size={20} />
              {item.label}
            </button>
          ))}
        </div>

        <div 
          onClick={() => setIsRankModalOpen(true)}
          className={cn("mt-auto p-4 rounded-2xl text-white relative overflow-hidden group cursor-pointer transition-all", getAccentColor('bg'), `hover:${getAccentColor('bg').replace('600', '700')}`)}
        >
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all duration-500" />
          <div className="flex items-center justify-between mb-3">
            <Trophy className="text-indigo-200" size={24} />
            <span className="text-xs font-bold bg-white/20 px-2 py-0.5 rounded-full">LVL {userProfile.level}</span>
          </div>
          <h4 className="font-display font-semibold mb-1">Rank: {userProfile.rank}</h4>
          <p className="text-indigo-100 text-sm mb-3">{userProfile.totalXP} Total XP</p>
          <div className="w-full bg-indigo-900/30 rounded-full h-2">
            <div className="bg-white h-full rounded-full transition-all duration-500" style={{ width: `${(userProfile.totalXP % 1000) / 10}%` }} />
          </div>
        </div>
      </nav>

      {/* Bottom Navigation - Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-6 py-3 flex justify-between items-center z-50">
        {[
          { id: 'dashboard', icon: LayoutDashboard },
          { id: 'tasks', icon: CheckCircle2 },
          { id: 'notes', icon: StickyNote },
          { id: 'stats', icon: TrendingUp },
          { id: 'calendar', icon: CalendarIcon },
          { id: 'settings', icon: Settings },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id as any)}
            className={cn(
              "p-3 rounded-2xl transition-all duration-200",
              activeTab === item.id 
                ? cn("bg-indigo-50 dark:bg-indigo-500/10", getAccentColor('text')) 
                : "text-slate-400 dark:text-slate-500"
            )}
          >
            <item.icon size={24} />
          </button>
        ))}
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-slate-900 dark:text-white">
              {activeTab === 'dashboard' ? `Ignite your day, ${userProfile.name}` : activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </h1>
            <p className="text-slate-500 dark:text-slate-400">{format(new Date(), 'EEEE, MMMM do')}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 px-3 py-1.5 rounded-full font-bold">
              <Flame size={18} />
              <span>{userProfile.streak} Day Streak</span>
            </div>
            <button 
              onClick={() => setIsLogModalOpen(true)}
              className={cn("p-2 text-white rounded-full transition-all shadow-lg dark:shadow-none", getAccentColor('bg'), `hover:${getAccentColor('bg').replace('600', '700')}`, getAccentColor('shadow'))}
            >
              <Plus size={24} />
            </button>
          </div>
        </header>

        {/* Notification Toast */}
        <AnimatePresence>
          {notification && (
            <motion.div 
              initial={{ opacity: 0, y: -50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              className={cn(
                "fixed top-4 left-1/2 -translate-x-1/2 z-[100] px-6 py-3 rounded-2xl shadow-xl flex items-center gap-3 font-bold",
                notification.type === 'success' ? "bg-emerald-500 text-white" : "bg-indigo-600 text-white"
              )}
            >
              {notification.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
              {notification.message}
            </motion.div>
          )}
        </AnimatePresence>

        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard icon={Moon} label="Sleep" value={`${stats[stats.length-1].sleepHours}h`} trend="+12%" color="blue" />
              <StatCard icon={Zap} label="Energy" value={`${stats[stats.length-1].productivityScore}%`} trend="+5%" color="amber" />
              <StatCard icon={Droplets} label="Hydration" value={`${stats[stats.length-1].waterIntake}L`} trend="-2%" color="cyan" />
              <StatCard icon={Activity} label="Activity" value={`${(stats[stats.length-1].steps/1000).toFixed(1)}k`} trend="+18%" color="accent" accentColor={cn(getAccentColor('text'), getAccentColor('bg').replace('600', '500/10'))} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Productivity Chart */}
              <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="font-display font-bold text-xl dark:text-white">Performance Analytics</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Daily productivity vs activity levels</p>
                  </div>
                  <div className="flex gap-2">
                    <div className="flex items-center gap-1 text-xs font-bold text-indigo-500">
                      <div className="w-2 h-2 rounded-full bg-indigo-500" /> Score
                    </div>
                  </div>
                </div>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={stats}>
                      <defs>
                        <linearGradient id="colorProd" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#1e293b' : '#f1f5f9'} />
                      <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} dy={10} tickFormatter={(val) => val.split('-')[2]} />
                      <YAxis hide />
                      <Tooltip 
                        contentStyle={{ 
                          borderRadius: '12px', 
                          border: 'none', 
                          backgroundColor: theme === 'dark' ? '#0f172a' : '#fff',
                          boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' 
                        }}
                        itemStyle={{ fontWeight: 'bold' }}
                      />
                      <Area type="monotone" dataKey="productivityScore" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorProd)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Daily Motivation */}
              <div className="bg-indigo-900 text-white p-8 rounded-3xl shadow-xl relative overflow-hidden flex flex-col justify-between">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-3xl" />
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                      <Award className="text-indigo-300" size={24} />
                    </div>
                    <button 
                      onClick={generateMotivation}
                      disabled={isGenerating}
                      className="p-2 bg-white/10 rounded-xl hover:bg-white/20 transition-colors disabled:opacity-50"
                    >
                      <Sparkles size={18} className={cn(isGenerating && "animate-spin")} />
                    </button>
                  </div>
                  <h3 className="text-2xl font-display font-bold mb-4 leading-tight min-h-[100px]">
                    "{motivation}"
                  </h3>
                  <p className="text-indigo-300 font-medium">— Ignite AI Guide</p>
                </div>
                <div className="relative z-10 mt-8">
                  <div className="flex items-center justify-between mb-2">
                    <button 
                      onClick={() => setIsRankModalOpen(true)}
                      className="text-xs font-bold uppercase tracking-widest text-indigo-400 hover:text-indigo-200 transition-colors"
                    >
                      Rank: {userProfile.rank}
                    </button>
                    <span className="text-xs font-bold text-indigo-200">LVL {userProfile.level}</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-2">
                    <div className="bg-white h-full rounded-full" style={{ width: `${(userProfile.totalXP % 1000) / 10}%` }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Tasks & Quick Notes Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white dark:bg-slate-900 p-8 rounded-[32px] shadow-sm border border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-display font-bold text-xl dark:text-white">Today's Focus</h3>
                  <button 
                    onClick={() => setActiveTab('tasks')}
                    className={cn("text-sm font-semibold flex items-center gap-1 hover:gap-2 transition-all", getAccentColor('text'))}
                  >
                    View all <ChevronRight size={16} />
                  </button>
                </div>
                <div className="space-y-3">
                  {tasks.slice(0, 3).map(task => (
                    <div key={task.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl group hover:bg-indigo-50/50 dark:hover:bg-indigo-500/10 transition-colors">
                      <div className="flex items-center gap-3">
                        <button onClick={() => toggleTask(task.id)} className={getAccentColor('text')}>
                          {task.completed ? <CheckCircle2 size={22} /> : <Circle size={22} className="text-slate-300 dark:text-slate-600" />}
                        </button>
                        <div>
                          <span className={cn("font-medium block transition-all", task.completed ? "text-slate-400 line-through" : "text-slate-700 dark:text-slate-200")}>
                            {task.title}
                          </span>
                          {task.dueTime && (
                            <span className="text-[10px] text-slate-400 flex items-center gap-1">
                              <Clock size={10} /> {task.dueTime}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <PriorityBadge priority={task.priority} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 p-8 rounded-[32px] shadow-sm border border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-display font-bold text-xl dark:text-white">Quick Notes</h3>
                  <button 
                    onClick={() => setActiveTab('notes')}
                    className={cn("text-sm font-semibold flex items-center gap-1 hover:gap-2 transition-all", getAccentColor('text'))}
                  >
                    View all <ChevronRight size={16} />
                  </button>
                </div>
                <div className="space-y-4">
                  <div className="relative">
                    <textarea 
                      value={newNote.content}
                      onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                      placeholder="Jot something down..."
                      rows={2}
                      className={cn("w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-4 py-3 outline-none focus:ring-2 transition-all text-sm dark:text-white resize-none", getAccentColor('ring'))}
                    />
                    <button 
                      onClick={addNote}
                      className={cn("absolute bottom-3 right-3 p-2 text-white rounded-xl transition-all shadow-md", getAccentColor('bg'))}
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  <div className="space-y-2">
                    {notes.slice(0, 2).map(note => (
                      <div key={note.id} className={cn("p-4 rounded-2xl border border-slate-100 dark:border-slate-800", theme === 'dark' ? "bg-slate-800/50" : note.color)}>
                        <h4 className="text-xs font-bold dark:text-white mb-1 truncate">{note.title}</h4>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1">{note.content}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className="max-w-3xl mx-auto space-y-8">
            <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
              <form onSubmit={addTask} className="space-y-4 mb-8">
                <div className="flex gap-4">
                  <input 
                    type="text" 
                    value={newTask}
                    onChange={(e) => setNewTask(e.target.value)}
                    placeholder="What's your next peak goal?"
                    className="flex-1 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl px-6 py-4 outline-none focus:ring-2 ring-indigo-500/20 transition-all font-medium dark:text-white"
                  />
                  <button 
                    type="submit"
                    className="bg-indigo-600 text-white p-4 rounded-2xl hover:bg-indigo-700 shadow-lg shadow-indigo-200 dark:shadow-none transition-all active:scale-95"
                  >
                    <Plus size={24} />
                  </button>
                </div>
                <div className="flex flex-wrap gap-3">
                  <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/50 px-4 py-2 rounded-xl">
                    <Target size={16} className="text-slate-400" />
                    <select 
                      value={newPriority}
                      onChange={(e) => setNewPriority(e.target.value as Priority)}
                      className="bg-transparent border-none text-xs font-bold text-slate-600 dark:text-slate-300 outline-none"
                    >
                      <option value="low">Low Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="high">High Priority</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/50 px-4 py-2 rounded-xl">
                    <Clock size={16} className="text-slate-400" />
                    <input 
                      type="time" 
                      value={newDueTime}
                      onChange={(e) => setNewDueTime(e.target.value)}
                      className="bg-transparent border-none text-xs font-bold text-slate-600 dark:text-slate-300 outline-none"
                    />
                  </div>
                  <button 
                    type="button"
                    className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/50 px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors"
                  >
                    <Bell size={16} /> Reminder
                  </button>
                </div>
              </form>

              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Daily Progress</span>
                  <div className="w-32 bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      className="bg-indigo-600 h-full"
                    />
                  </div>
                  <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{Math.round(progress)}%</span>
                </div>
                <div className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                  {completedCount}/{tasks.length} Completed
                </div>
              </div>

              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {tasks.map(task => (
                    <motion.div 
                      key={task.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-800/30 rounded-2xl group hover:bg-white dark:hover:bg-slate-800 hover:shadow-md transition-all border border-transparent hover:border-slate-100 dark:hover:border-slate-700"
                    >
                      <div className="flex items-center gap-4">
                        <button 
                          onClick={() => toggleTask(task.id)}
                          className="transition-transform active:scale-90"
                        >
                          {task.completed ? 
                            <CheckCircle2 size={24} className="text-indigo-600 dark:text-indigo-400" /> : 
                            <Circle size={24} className="text-slate-300 dark:text-slate-600 group-hover:text-indigo-400" />
                          }
                        </button>
                        <div>
                          <span className={cn("font-semibold text-lg block transition-all", task.completed ? "text-slate-400 line-through" : "text-slate-700 dark:text-slate-200")}>
                            {task.title}
                          </span>
                          <div className="flex items-center gap-3 mt-1">
                            <PriorityBadge priority={task.priority} />
                            {task.dueTime && (
                              <span className="text-xs text-slate-400 flex items-center gap-1">
                                <Clock size={12} /> {task.dueTime}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-bold text-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 px-2 py-1 rounded-lg">
                          +{task.points} XP
                        </span>
                        <button 
                          onClick={() => deleteTask(task.id)}
                          className="text-slate-300 hover:text-red-500 p-2 opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="max-w-5xl mx-auto space-y-8 pb-12">
            <div className="bg-white dark:bg-slate-900 p-8 rounded-[32px] shadow-sm border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 mb-6">
                <div className={cn("p-2 rounded-lg text-white", getAccentColor('bg'))}>
                  <StickyNote size={20} />
                </div>
                <h3 className="font-display font-bold text-2xl dark:text-white">Quick Notes</h3>
              </div>
              
              <div className="space-y-4">
                <input 
                  type="text" 
                  value={newNote.title}
                  onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                  placeholder="Note Title..."
                  className={cn("w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-6 py-3 outline-none focus:ring-2 transition-all font-bold text-lg dark:text-white", getAccentColor('ring'))}
                />
                <textarea 
                  value={newNote.content}
                  onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                  placeholder="Start writing your thoughts..."
                  rows={4}
                  className={cn("w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 outline-none focus:ring-2 transition-all font-medium dark:text-white resize-none", getAccentColor('ring'))}
                />
                <div className="flex justify-end">
                  <button 
                    onClick={addNote}
                    className={cn("px-8 py-3 text-white rounded-2xl font-bold transition-all shadow-lg dark:shadow-none flex items-center gap-2", getAccentColor('bg'), `hover:${getAccentColor('bg').replace('600', '700')}`, getAccentColor('shadow'))}
                  >
                    <Plus size={20} /> Save Note
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence>
                {notes.map((note) => (
                  <motion.div
                    key={note.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className={cn(
                      "p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 relative group transition-all hover:shadow-md",
                      theme === 'dark' ? "bg-slate-900" : note.color
                    )}
                  >
                    <button 
                      onClick={() => deleteNote(note.id)}
                      className="absolute top-4 right-4 p-2 bg-white/50 dark:bg-slate-800 rounded-xl text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash size={16} />
                    </button>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                      {format(note.createdAt, 'MMM d, h:mm a')}
                    </div>
                    <h4 className="font-display font-bold text-lg mb-2 dark:text-white">{note.title}</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400 whitespace-pre-wrap leading-relaxed">
                      {note.content}
                    </p>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {notes.length === 0 && (
                <div className="col-span-full py-20 text-center">
                  <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                    <StickyNote size={32} className="text-slate-300" />
                  </div>
                  <h4 className="font-bold text-slate-400">No notes yet</h4>
                  <p className="text-sm text-slate-500">Capture your sparks of inspiration here.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="space-y-8 pb-12">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Performance Web Chart */}
              <div className="lg:col-span-1 bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
                <h3 className="font-display font-bold text-xl mb-2 dark:text-white">Performance Matrix</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 font-medium uppercase tracking-widest">Holistic daily balance</p>
                <div className="h-[300px] flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                      <PolarGrid stroke={theme === 'dark' ? '#334155' : '#e2e8f0'} />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 'bold' }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                      <Radar
                        name="Performance"
                        dataKey="A"
                        stroke={getAccentColor('fill')}
                        fill={getAccentColor('fill')}
                        fillOpacity={0.5}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-6 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Overall Balance</span>
                    <span className={cn("font-bold", getAccentColor('text'))}>
                      {Math.round(radarData.reduce((acc, curr) => acc + curr.A, 0) / radarData.length)}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className={cn("h-full rounded-full transition-all duration-1000", getAccentColor('bg'))} 
                      style={{ width: `${radarData.reduce((acc, curr) => acc + curr.A, 0) / radarData.length}%` }} 
                    />
                  </div>
                </div>
              </div>

              {/* Mood Correlation */}
              <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="font-display font-bold text-xl dark:text-white">Mood vs Productivity</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Correlation between emotional state and output</p>
                  </div>
                  <div className="flex gap-2">
                    <div className="flex items-center gap-1 text-xs font-bold text-slate-400">
                      <div className="w-2 h-2 rounded-full bg-indigo-500" /> Focused
                    </div>
                    <div className="flex items-center gap-1 text-xs font-bold text-slate-400">
                      <div className="w-2 h-2 rounded-full bg-emerald-500" /> Happy
                    </div>
                  </div>
                </div>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#1e293b' : '#f1f5f9'} />
                      <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} dy={10} tickFormatter={(val) => val.split('-')[2]} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                      <Tooltip 
                        cursor={{ fill: theme === 'dark' ? '#1e293b' : '#f8fafc', radius: 12 }}
                        contentStyle={{ 
                          borderRadius: '16px', 
                          border: 'none', 
                          backgroundColor: theme === 'dark' ? '#0f172a' : '#fff',
                          boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' 
                        }} 
                      />
                      <Bar dataKey="productivityScore" radius={[12, 12, 0, 0]} barSize={32}>
                        {stats.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.mood === 'happy' ? '#10b981' : entry.mood === 'focused' ? '#4f46e5' : entry.mood === 'calm' ? '#06b6d4' : '#94a3b8'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Sleep Trends */}
              <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="font-display font-bold text-xl dark:text-white">Sleep Consistency</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Rest patterns over the last 7 days</p>
                  </div>
                  <div className="p-3 bg-blue-50 dark:bg-blue-500/10 rounded-2xl text-blue-600">
                    <Moon size={24} />
                  </div>
                </div>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={stats}>
                      <defs>
                        <linearGradient id="colorSleep" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#1e293b' : '#f1f5f9'} />
                      <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} dy={10} tickFormatter={(val) => val.split('-')[2]} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                      <Tooltip 
                        contentStyle={{ 
                          borderRadius: '16px', 
                          border: 'none', 
                          backgroundColor: theme === 'dark' ? '#0f172a' : '#fff',
                          boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' 
                        }} 
                      />
                      <Area type="monotone" dataKey="sleepHours" stroke="#3b82f6" strokeWidth={4} fillOpacity={1} fill="url(#colorSleep)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Health Dashboard */}
              <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
                <h3 className="font-display font-bold text-xl mb-8 dark:text-white">Health Summary</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { label: 'Avg. Sleep', value: '7.6h', icon: Moon, color: 'text-blue-600 bg-blue-50 dark:bg-blue-500/10' },
                    { label: 'Total Steps', value: '52.4k', icon: Activity, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10' },
                    { label: 'Hydration', value: '52L', icon: Droplets, color: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-500/10' },
                    { label: 'Avg. Productivity', value: '84%', icon: Zap, color: 'text-amber-600 bg-amber-50 dark:bg-amber-500/10' },
                  ].map((stat, i) => (
                    <div key={i} className="flex items-center gap-4 p-6 bg-slate-50 dark:bg-slate-800/50 rounded-3xl group hover:scale-[1.02] transition-all">
                      <div className={cn("p-3 rounded-2xl", stat.color)}>
                        <stat.icon size={24} />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">{stat.label}</div>
                        <div className="text-2xl font-display font-bold dark:text-white">{stat.value}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'calendar' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between mb-8">
                <h3 className="font-display font-bold text-2xl dark:text-white">{format(currentMonth, 'MMMM yyyy')}</h3>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                    className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl hover:bg-slate-100 transition-colors dark:text-white"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button 
                    onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                    className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl hover:bg-slate-100 transition-colors dark:text-white"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-7 gap-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest py-2">{day}</div>
                ))}
                {calendarDays.map((date, i) => {
                  const isSel = selectedCalendarDate && isSameDay(date, selectedCalendarDate);
                  const hasStats = stats.some(s => s.date === format(date, 'yyyy-MM-dd'));
                  return (
                    <div 
                      key={i} 
                      onClick={() => setSelectedCalendarDate(date)}
                      className={cn(
                        "aspect-square rounded-2xl flex flex-col items-center justify-center relative transition-all cursor-pointer border-2",
                        isSel ? "bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-200" : "bg-slate-50 dark:bg-slate-800/50 border-transparent hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-300",
                        isToday(date) && !isSel && "border-indigo-400"
                      )}
                    >
                      <span className="text-sm font-bold">{format(date, 'd')}</span>
                      {hasStats && !isSel && (
                        <div className="absolute bottom-2 w-1 h-1 rounded-full bg-indigo-400" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
                <h4 className="font-display font-bold text-lg mb-4 dark:text-white">Day Summary</h4>
                {selectedCalendarDate && (
                  <div className="space-y-4">
                    <p className="text-sm font-bold text-slate-500 dark:text-slate-400">{format(selectedCalendarDate, 'MMMM do, yyyy')}</p>
                    {selectedDateStats ? (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                          <div className="flex items-center gap-2">
                            <Zap size={16} className="text-amber-500" />
                            <span className="text-sm font-bold dark:text-slate-200">Productivity</span>
                          </div>
                          <span className="text-sm font-bold text-indigo-600">{selectedDateStats.productivityScore}%</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                          <div className="flex items-center gap-2">
                            <Moon size={16} className="text-blue-500" />
                            <span className="text-sm font-bold dark:text-slate-200">Sleep</span>
                          </div>
                          <span className="text-sm font-bold text-blue-600">{selectedDateStats.sleepHours}h</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                          <div className="flex items-center gap-2">
                            <Smile size={16} className="text-emerald-500" />
                            <span className="text-sm font-bold dark:text-slate-200">Mood</span>
                          </div>
                          <span className="text-sm font-bold text-emerald-600 capitalize">{selectedDateStats.mood}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <p className="text-sm text-slate-400">No data logged for this day.</p>
                        <button 
                          onClick={() => setIsLogModalOpen(true)}
                          className="mt-4 text-indigo-600 font-bold text-sm"
                        >
                          Log Stats Now
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              <div className="bg-indigo-900 text-white p-6 rounded-3xl shadow-xl">
                <h4 className="font-display font-bold text-lg mb-2">Peak Insight</h4>
                <p className="text-xs text-indigo-200 leading-relaxed">
                  You tend to have higher productivity scores on days when you log a 'Focused' mood. Keep up the meditation!
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl mx-auto space-y-8 pb-12">
            {/* Profile Section */}
            <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-6 mb-8">
                <div className="w-24 h-24 bg-indigo-100 dark:bg-indigo-500/20 rounded-full flex items-center justify-center text-4xl shadow-inner">
                  {userProfile.avatar}
                </div>
                <div>
                  <h3 className="font-display font-bold text-2xl dark:text-white">{userProfile.name}</h3>
                  <p className="text-slate-500 dark:text-slate-400">Level {userProfile.level} • {userProfile.rank}</p>
                  <div className="flex gap-2 mt-3">
                    {['⚡', '🔥', '💎', '🚀', '🌟', '🍀'].map(emoji => (
                      <button 
                        key={emoji}
                        onClick={() => setUserProfile({ ...userProfile, avatar: emoji })}
                        className={cn(
                          "w-8 h-8 rounded-lg flex items-center justify-center transition-all",
                          userProfile.avatar === emoji ? "bg-indigo-600 text-white scale-110" : "bg-slate-50 dark:bg-slate-800 hover:bg-slate-100"
                        )}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Display Name</label>
                  <input 
                    type="text" 
                    value={userProfile.name}
                    onChange={(e) => setUserProfile({ ...userProfile, name: e.target.value })}
                    className="bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl px-6 py-4 outline-none focus:ring-2 ring-indigo-500/20 transition-all font-medium dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* Appearance & Theme */}
            <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
              <h3 className="font-display font-bold text-xl mb-6 dark:text-white">Appearance</h3>
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/30 rounded-2xl">
                  <div>
                    <h4 className="font-bold dark:text-white">Dark Mode</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Toggle application appearance</p>
                  </div>
                  <button 
                    onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                    className={cn(
                      "w-12 h-6 rounded-full transition-all relative",
                      theme === 'dark' ? "bg-indigo-600" : "bg-slate-300"
                    )}
                  >
                    <div className={cn(
                      "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                      theme === 'dark' ? "left-7" : "left-1"
                    )} />
                  </button>
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Accent Color</label>
                  <div className="flex gap-4">
                    {[
                      { id: 'indigo', color: 'bg-indigo-600' },
                      { id: 'rose', color: 'bg-rose-600' },
                      { id: 'emerald', color: 'bg-emerald-600' },
                      { id: 'amber', color: 'bg-amber-600' },
                      { id: 'cyan', color: 'bg-cyan-600' },
                    ].map(c => (
                      <button 
                        key={c.id}
                        onClick={() => setUserProfile({ ...userProfile, accentColor: c.id })}
                        className={cn(
                          "w-10 h-10 rounded-full transition-all border-4",
                          userProfile.accentColor === c.id ? "border-slate-200 dark:border-slate-700 scale-110" : "border-transparent",
                          c.color
                        )}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Daily Goals */}
            <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
              <h3 className="font-display font-bold text-xl mb-6 dark:text-white">Daily Goals</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Sleep (Hrs)</label>
                  <input 
                    type="number" 
                    value={userProfile.dailyGoals.sleep}
                    onChange={(e) => setUserProfile({ 
                      ...userProfile, 
                      dailyGoals: { ...userProfile.dailyGoals, sleep: parseFloat(e.target.value) } 
                    })}
                    className={cn("w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-4 py-3 outline-none dark:text-white focus:ring-2", getAccentColor('ring'))}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Water (L)</label>
                  <input 
                    type="number" 
                    value={userProfile.dailyGoals.water}
                    onChange={(e) => setUserProfile({ 
                      ...userProfile, 
                      dailyGoals: { ...userProfile.dailyGoals, water: parseFloat(e.target.value) } 
                    })}
                    className={cn("w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-4 py-3 outline-none dark:text-white focus:ring-2", getAccentColor('ring'))}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Steps</label>
                  <input 
                    type="number" 
                    value={userProfile.dailyGoals.steps}
                    onChange={(e) => setUserProfile({ 
                      ...userProfile, 
                      dailyGoals: { ...userProfile.dailyGoals, steps: parseInt(e.target.value) } 
                    })}
                    className={cn("w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-4 py-3 outline-none dark:text-white focus:ring-2", getAccentColor('ring'))}
                  />
                </div>
              </div>
            </div>

            {/* Notifications */}
            <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
              <h3 className="font-display font-bold text-xl mb-6 dark:text-white">Notifications</h3>
              <div className="space-y-4">
                {[
                  { id: 'tasks', label: 'Task Reminders', desc: 'Get notified about upcoming tasks' },
                  { id: 'streaks', label: 'Streak Alerts', desc: 'Don\'t let your streak die' },
                  { id: 'motivation', label: 'Daily Motivation', desc: 'AI-powered morning inspiration' },
                ].map(n => (
                  <div key={n.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/30 rounded-2xl">
                    <div>
                      <h4 className="font-bold dark:text-white">{n.label}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{n.desc}</p>
                    </div>
                    <button 
                      onClick={() => setUserProfile({ 
                        ...userProfile, 
                        notifications: { ...userProfile.notifications, [n.id]: !userProfile.notifications[n.id as keyof typeof userProfile.notifications] } 
                      })}
                      className={cn(
                        "w-12 h-6 rounded-full transition-all relative",
                        userProfile.notifications[n.id as keyof typeof userProfile.notifications] ? getAccentColor('bg') : "bg-slate-300"
                      )}
                    >
                      <div className={cn(
                        "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                        userProfile.notifications[n.id as keyof typeof userProfile.notifications] ? "left-7" : "left-1"
                      )} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Danger Zone */}
            <div className="bg-red-50 dark:bg-red-500/5 p-8 rounded-3xl border border-red-100 dark:border-red-500/20">
              <h3 className="font-display font-bold text-xl mb-4 text-red-600 dark:text-red-400">Danger Zone</h3>
              <p className="text-sm text-red-500 mb-6">Once you reset your data, there is no going back. Please be certain.</p>
              <button 
                onClick={() => {
                  if(confirm('Are you sure you want to reset all data? This cannot be undone.')) {
                    setTasks(INITIAL_TASKS);
                    setStats(MOCK_STATS);
                    setNotification({ message: 'All data reset.', type: 'info' });
                  }
                }}
                className="bg-red-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-red-700 transition-all"
              >
                Reset All Data
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Log Stats Modal */}
      <AnimatePresence>
        {isLogModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsLogModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[32px] shadow-2xl relative z-10 overflow-hidden"
            >
              <div className="p-8">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl font-display font-bold dark:text-white">Log Daily Stats</h3>
                  <button onClick={() => setIsLogModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                    <X size={24} />
                  </button>
                </div>

                <form onSubmit={handleLogStats} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Sleep (Hours)</label>
                      <input 
                        type="number" 
                        value={logData.sleep}
                        onChange={(e) => setLogData({ ...logData, sleep: parseFloat(e.target.value) })}
                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-4 py-3 outline-none dark:text-white"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Water (Liters)</label>
                      <input 
                        type="number" 
                        value={logData.water}
                        onChange={(e) => setLogData({ ...logData, water: parseFloat(e.target.value) })}
                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-4 py-3 outline-none dark:text-white"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Steps</label>
                    <input 
                      type="number" 
                      value={logData.steps}
                      onChange={(e) => setLogData({ ...logData, steps: parseInt(e.target.value) })}
                      className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-4 py-3 outline-none dark:text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Productivity (0-100)</label>
                    <input 
                      type="range" 
                      min="0" max="100"
                      value={logData.productivity}
                      onChange={(e) => setLogData({ ...logData, productivity: parseInt(e.target.value) })}
                      className="w-full accent-indigo-600"
                    />
                    <div className="text-right text-xs font-bold text-indigo-600">{logData.productivity}%</div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Mood</label>
                    <div className="flex justify-between gap-2">
                      {(Object.keys(MOOD_CONFIG) as Mood[]).map((mood) => {
                        const config = MOOD_CONFIG[mood];
                        const isSelected = selectedMood === mood;
                        return (
                          <button
                            key={mood}
                            type="button"
                            onClick={() => setSelectedMood(mood)}
                            className={cn(
                              "p-2 rounded-xl transition-all",
                              isSelected ? cn(getAccentColor('bg'), "text-white") : "bg-slate-100 dark:bg-slate-800 text-slate-400"
                            )}
                          >
                            <config.icon size={20} />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button 
                    type="submit"
                    className={cn("w-full text-white py-4 rounded-2xl font-bold transition-all shadow-lg dark:shadow-none", getAccentColor('bg'), `hover:${getAccentColor('bg').replace('600', '700')}`, getAccentColor('shadow'))}
                  >
                    Save Daily Log
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Rank Detail Modal */}
      <AnimatePresence>
        {isRankModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsRankModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[32px] shadow-2xl relative z-10 overflow-hidden max-h-[80vh] flex flex-col"
            >
              <div className={cn("p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-white", getAccentColor('bg'))}>
                <div>
                  <h3 className="text-2xl font-display font-bold">Ignite Ranks</h3>
                  <p className="text-white/80 text-sm">Your journey to peak potential</p>
                </div>
                <button onClick={() => setIsRankModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X size={24} />
                </button>
              </div>
              
              <div className="p-8 overflow-y-auto flex-1 space-y-6">
                <div className={cn("p-6 rounded-3xl border", getAccentColor('bg').replace('600', '500/10'), getAccentColor('border').replace('500', '500/20'))}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={cn("p-3 rounded-2xl text-white", getAccentColor('bg'))}>
                        <Trophy size={24} />
                      </div>
                      <div>
                        <h4 className="font-display font-bold text-xl dark:text-white">{userProfile.rank}</h4>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Current Standing</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={cn("text-2xl font-display font-bold", getAccentColor('text'))}>{userProfile.totalXP}</div>
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total XP</div>
                    </div>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
                    <div className={cn("h-full rounded-full transition-all duration-1000", getAccentColor('bg'))} style={{ width: `${(userProfile.totalXP % 1000) / 10}%` }} />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 text-center font-medium">
                    {1000 - (userProfile.totalXP % 1000)} XP until next level
                  </p>
                </div>

                <div className="space-y-4">
                  <h4 className="font-display font-bold text-lg dark:text-white">All Ranks</h4>
                  <div className="grid gap-3">
                    {RANKS.map((rank, idx) => {
                      const isUnlocked = userProfile.totalXP >= rank.minXP;
                      const isCurrent = userProfile.rank === rank.name;
                      return (
                        <div 
                          key={idx}
                          className={cn(
                            "flex items-center justify-between p-4 rounded-2xl border transition-all",
                            isCurrent ? cn(getAccentColor('border'), getAccentColor('bg').replace('600', '500/10')) : 
                            isUnlocked ? "border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-800/30" : 
                            "border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/10 opacity-60"
                          )}
                        >
                          <div className="flex items-center gap-4">
                            <div className={cn("p-2 rounded-xl", rank.bg)}>
                              <Award className={rank.color} size={20} />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className={cn("font-bold", rank.color)}>{rank.name}</span>
                                {isCurrent && <span className={cn("text-[10px] font-bold text-white px-2 py-0.5 rounded-full", getAccentColor('bg'))}>Current</span>}
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400">{rank.description}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-bold dark:text-slate-300">{rank.minXP} XP</span>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Required</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-display font-bold text-lg dark:text-white">Achievements</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {INITIAL_BADGES.map(badge => {
                      const isUnlocked = userProfile.badges.some(b => b.id === badge.id);
                      return (
                        <div 
                          key={badge.id}
                          className={cn(
                            "flex flex-col items-center text-center p-4 rounded-2xl border transition-all",
                            isUnlocked ? "bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 shadow-sm" : "bg-slate-50 dark:bg-slate-800/20 border-transparent grayscale opacity-40"
                          )}
                        >
                          <span className="text-3xl mb-2">{badge.icon}</span>
                          <span className="text-xs font-bold dark:text-white leading-tight">{badge.name}</span>
                          <p className="text-[8px] text-slate-500 dark:text-slate-400 mt-1">{badge.description}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, trend, color, accentColor }: any) {
  const colors: any = {
    blue: "text-blue-600 bg-blue-50 dark:bg-blue-500/10 dark:text-blue-400",
    amber: "text-amber-600 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-400",
    cyan: "text-cyan-600 bg-cyan-50 dark:bg-cyan-500/10 dark:text-cyan-400",
    emerald: "text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 dark:text-emerald-400",
    accent: accentColor,
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={cn("p-3 rounded-2xl", color === 'accent' ? accentColor : colors[color])}>
          <Icon size={24} />
        </div>
        <span className={cn(
          "text-xs font-bold px-2 py-1 rounded-lg",
          trend.startsWith('+') ? "text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 dark:text-emerald-400" : "text-red-600 bg-red-50 dark:bg-red-500/10 dark:text-red-400"
        )}>
          {trend}
        </span>
      </div>
      <div className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase tracking-widest mb-1">{label}</div>
      <div className="text-3xl font-display font-bold text-slate-900 dark:text-white">{value}</div>
    </div>
  );
}

function PriorityBadge({ priority }: { priority: Priority }) {
  const configs = {
    low: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
    medium: "bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
    high: "bg-red-100 text-red-600 dark:bg-red-500/10 dark:text-red-400",
  };
  return (
    <span className={cn("text-[10px] font-bold uppercase px-2 py-1 rounded-lg", configs[priority])}>
      {priority}
    </span>
  );
}
