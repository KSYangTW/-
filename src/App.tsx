/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useRef } from 'react';
import { 
  Users, 
  Settings2, 
  Shuffle, 
  Copy, 
  Check, 
  Trash2, 
  UserPlus, 
  ArrowRightLeft,
  LayoutGrid,
  UsersRound,
  RotateCcw,
  Sparkles,
  Upload
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type GroupingMode = 'count' | 'size';

interface Group {
  id: number;
  members: string[];
}

const TEST_NAMES = [
  '林曉明', '張美玲', '王大同', '陳淑芬', '李志成', 
  '趙曉華', '孫立德', '周美華', '吳志明', '鄭小芬',
  '馮志豪', '褚美琴', '衛立新', '蔣麗君', '沈建華',
  '韓曉娟', '朱德明', '秦曉玲', '尤立夫', '何美鳳'
];

export default function App() {
  const [namesText, setNamesText] = useState('');
  const [mode, setMode] = useState<GroupingMode>('count');
  const [value, setValue] = useState<number>(2);
  const [results, setResults] = useState<Group[]>([]);
  const [isCopied, setIsCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const namesCount = useMemo(() => {
    return namesText.split('\n').filter(n => n.trim() !== '').length;
  }, [namesText]);

  const shuffleArray = (array: string[]) => {
    const newArr = [...array];
    for (let i = newArr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
    }
    return newArr;
  };

  const handleGenerate = () => {
    const rawNames = namesText.split('\n').map(n => n.trim()).filter(n => n !== '');
    if (rawNames.length === 0) return;

    setIsGenerating(true);
    
    setTimeout(() => {
      const shuffled = shuffleArray(rawNames);
      const newGroups: Group[] = [];

      if (mode === 'count') {
        const groupCount = Math.min(value, shuffled.length);
        for (let i = 0; i < groupCount; i++) {
          newGroups.push({ id: i + 1, members: [] });
        }
        shuffled.forEach((name, index) => {
          newGroups[index % groupCount].members.push(name);
        });
      } else {
        const groupSize = Math.max(1, value);
        for (let i = 0; i < shuffled.length; i += groupSize) {
          newGroups.push({ 
            id: Math.floor(i / groupSize) + 1, 
            members: shuffled.slice(i, i + groupSize) 
          });
        }
      }

      setResults(newGroups);
      setIsGenerating(false);
    }, 400);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setNamesText(content);
      }
    };
    reader.readAsText(file);
    // Reset file input so same file can be uploaded again if needed
    e.target.value = '';
  };

  const loadTestNames = () => {
    setNamesText(TEST_NAMES.join('\n'));
  };

  const copyToClipboard = () => {
    const text = results.map(g => {
      return `【第 ${g.id} 組】\n${g.members.join('\n')}`;
    }).join('\n\n');
    
    navigator.clipboard.writeText(text).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    });
  };

  const clearInput = () => {
    if (confirm('確定要清空所有名單嗎？')) {
      setNamesText('');
      setResults([]);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-800 flex flex-col border-8 border-white overflow-x-hidden">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        className="hidden" 
        accept=".txt,.csv"
      />

      {/* Header Navigation */}
      <header className="h-16 flex items-center justify-between px-8 bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-sm flex items-center justify-center">
            <div className="w-4 h-4 bg-white opacity-90 transform rotate-45"></div>
          </div>
          <h1 className="text-xl font-black tracking-tight text-slate-900">智匯分組 <span className="text-slate-200 font-light mx-1">|</span> <span className="text-indigo-600 uppercase">Team Pro</span></h1>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 border border-slate-200 rounded-md text-xs font-bold text-slate-600 flex items-center gap-2 hover:bg-slate-50 hover:border-slate-300 transition-all active:scale-95 whitespace-nowrap"
          >
            <Upload size={14} />
            匯入名單
          </button>
          <button 
            onClick={clearInput}
            className="px-4 py-2 border border-slate-200 rounded-md text-xs font-bold text-slate-400 flex items-center gap-2 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 transition-all active:scale-95 whitespace-nowrap"
          >
            <RotateCcw size={14} />
            重置
          </button>
          <button 
            onClick={handleGenerate}
            disabled={namesCount === 0 || isGenerating}
            className="px-6 py-2 bg-indigo-600 text-white rounded-md text-xs font-bold border border-indigo-700 shadow-[0_2px_0_rgb(67,56,202)] hover:bg-indigo-700 hover:translate-y-[1px] hover:shadow-none transition-all disabled:opacity-50 disabled:shadow-none disabled:pointer-events-none flex items-center gap-2 active:translate-y-[2px] whitespace-nowrap"
          >
            <Shuffle size={14} className={isGenerating ? 'animate-spin' : ''} />
            {isGenerating ? '計算中' : '隨機分組'}
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Sidebar: Pool of Names */}
        <aside className="w-full lg:w-80 bg-white border-r border-slate-200 flex flex-col h-auto lg:h-[calc(100vh-104px)]">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <UserPlus size={14} className="text-slate-400" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">待分配名單 ({namesCount})</span>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-2 mb-4">
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="text-slate-600 text-[10px] font-bold flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-100 rounded border border-slate-200 hover:bg-slate-200 transition-all active:scale-95"
              >
                <Upload size={12} />
                上傳文件
              </button>
              <button 
                onClick={loadTestNames}
                className="text-indigo-600 text-[10px] font-bold flex items-center justify-center gap-1.5 px-3 py-2 bg-indigo-50 rounded border border-indigo-100 hover:bg-indigo-100 transition-all active:scale-95"
              >
                <Sparkles size={12} />
                測試名單
              </button>
              <button 
                onClick={clearInput}
                className="text-rose-600 text-[10px] font-bold flex items-center justify-center gap-1.5 px-3 py-2 bg-rose-50 rounded border border-rose-100 hover:bg-rose-100 transition-all active:scale-95"
              >
                <Trash2 size={12} />
                清空名單
              </button>
            </div>

            <textarea
              className="w-full h-80 lg:h-full lg:min-h-[400px] px-4 py-3 bg-white border border-slate-200 rounded text-sm focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all resize-none shadow-inner leading-relaxed placeholder:text-slate-300"
              placeholder="請輸入名單，每行一位成員..."
              value={namesText}
              onChange={(e) => setNamesText(e.target.value)}
            />
          </div>
          
          <div className="p-5 space-y-6 bg-white flex-1 overflow-y-auto">
            <div className="flex flex-col gap-3">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">分組模式 Settings</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => { setMode('count'); setValue(2); }}
                  className={`flex items-center justify-center border rounded-md py-3 gap-2 transition-all ${
                    mode === 'count' 
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-black shadow-[0_2px_0_rgba(79,70,229,0.1)]' 
                    : 'border-slate-200 bg-white text-slate-400 hover:border-slate-300'
                  }`}
                >
                  <LayoutGrid size={14} />
                  <span className="text-xs uppercase tracking-tight">按組數</span>
                </button>
                <button
                  onClick={() => { setMode('size'); setValue(2); }}
                  className={`flex items-center justify-center border rounded-md py-3 gap-2 transition-all ${
                    mode === 'size' 
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-black shadow-[0_2px_0_rgba(79,70,229,0.1)]' 
                    : 'border-slate-200 bg-white text-slate-400 hover:border-slate-300'
                  }`}
                >
                  <UsersRound size={14} />
                  <span className="text-xs uppercase tracking-tight">按人數</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                {mode === 'count' ? '組別總數 Total' : '每組人數 Size'}
              </span>
              <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-lg border border-slate-200">
                <button 
                  onClick={() => setValue(Math.max(1, value - 1))}
                  className="w-10 h-10 bg-white rounded-md border border-slate-200 text-slate-600 flex items-center justify-center hover:bg-slate-50 transition-all font-black active:scale-95 shadow-sm"
                >
                  -
                </button>
                <input 
                  type="number"
                  className="flex-1 text-center bg-transparent font-black text-slate-700 focus:outline-none text-lg"
                  value={value}
                  onChange={(e) => setValue(Number(e.target.value))}
                />
                <button 
                  onClick={() => setValue(value + 1)}
                  className="w-10 h-10 bg-white rounded-md border border-slate-200 text-slate-600 flex items-center justify-center hover:bg-slate-50 transition-all font-black active:scale-95 shadow-sm"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Viewport: Groups Grid */}
        <section className="flex-1 p-6 md:p-8 bg-slate-50 overflow-y-auto">
          {results.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-300 border-2 border-dashed border-slate-200 rounded-xl bg-white/50 p-12 text-center shadow-inner">
              <div className="w-16 h-16 bg-white rounded-xl border border-slate-100 shadow-sm flex items-center justify-center mb-6 transform -rotate-12 group hover:rotate-0 transition-transform">
                <Shuffle size={32} className="text-slate-400" />
              </div>
              <h3 className="text-lg font-black text-slate-500 mb-2 tracking-tight">智匯引擎 待命中</h3>
              <p className="text-xs text-slate-400 font-medium max-w-[280px] leading-relaxed">在左側輸入、測試或上傳名單後，點擊右上角的「隨機分組」啟動智匯分配引擎。</p>
            </div>
          ) : (
            <div className="flex flex-col h-full max-w-7xl mx-auto">
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                    <ArrowRightLeft size={24} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">分配結果 Summary</h2>
                    <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase mt-0.5">Success: Total {namesCount} people assigned to {results.length} clusters</p>
                  </div>
                </div>
                <button
                  onClick={copyToClipboard}
                  className="flex items-center justify-center gap-2 text-[10px] font-black py-3 px-6 rounded-md bg-slate-900 text-white hover:bg-slate-800 transition-all shadow-xl active:scale-95"
                >
                  {isCopied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                  {isCopied ? '已複製到剪貼簿' : '複制全部名單數據'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 auto-rows-min">
                <AnimatePresence mode="popLayout" initial={false}>
                  {results.map((group, idx) => (
                    <motion.div
                      key={`${group.id}-${idx}`}
                      layout
                      initial={{ opacity: 0, y: 30, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ 
                        delay: idx * 0.05, 
                        duration: 0.4, 
                        type: "spring", 
                        stiffness: 100,
                        damping: 15
                      }}
                      className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col group hover:shadow-xl hover:border-indigo-300 transition-all overflow-hidden"
                    >
                      <div className={`p-4 border-b flex justify-between items-center ${
                        idx % 3 === 0 ? 'bg-indigo-50/50 border-indigo-100' : 
                        idx % 3 === 1 ? 'bg-rose-50/50 border-rose-100' : 
                        'bg-emerald-50/50 border-emerald-100'
                      }`}>
                        <div className="flex items-center gap-3">
                          <span className={`w-8 h-8 rounded text-white text-xs flex items-center justify-center font-black shadow-sm ${
                            idx % 3 === 0 ? 'bg-indigo-600' : 
                            idx % 3 === 1 ? 'bg-rose-600' : 
                            'bg-emerald-600'
                          }`}>
                            {group.id.toString().padStart(2, '0')}
                          </span>
                          <h3 className="font-black text-slate-800 text-sm tracking-tight">第 {group.id} 組</h3>
                        </div>
                        <span className="text-[10px] font-mono font-black text-slate-500 bg-white px-2.5 py-1 rounded border border-slate-100 shadow-sm">
                          {group.members.length} USERS
                        </span>
                      </div>
                      <div className="p-4 flex-1">
                        <ul className="space-y-1.5 focus:outline-none">
                          {group.members.map((member, mIdx) => (
                            <motion.li 
                              key={mIdx}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: (idx * 0.05) + (mIdx * 0.03) }}
                              className="flex items-center gap-3 text-sm p-2.5 rounded-lg hover:bg-slate-50 transition-colors group/item border border-transparent hover:border-slate-100"
                            >
                              <div className={`w-8 h-8 rounded flex items-center justify-center font-black text-[10px] shadow-[0_2px_0_rgba(0,0,0,0.05)] transform group-hover/item:scale-110 group-hover/item:rotate-3 transition-all ${
                                idx % 3 === 0 ? 'bg-indigo-100 text-indigo-700' : 
                                idx % 3 === 1 ? 'bg-rose-100 text-rose-700' : 
                                'bg-emerald-100 text-emerald-700'
                              }`}>
                                {member.substring(0, 1)}
                              </div>
                              <span className="font-bold text-slate-700 tracking-tight">{member}</span>
                            </motion.li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}
        </section>
      </main>

      <footer className="h-10 bg-white border-t border-slate-200 px-8 flex items-center justify-between text-[9px] text-slate-400 uppercase tracking-[0.2em] font-black">
        <div className="flex gap-8">
          <span className="flex items-center gap-2">
            <div className={`w-1.5 h-1.5 rounded-full ${isGenerating ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`}></div>
            SYSTEM STATUS: {isGenerating ? 'PROCESSING' : 'IDLE'}
          </span>
          <span>MODE: {mode === 'count' ? 'TOTAL GROUPS' : 'MEMBERS PER GROUP'}</span>
        </div>
        <div className="flex gap-8">
          <span>© 智匯分組 TEAM GENERATOR</span>
          <span className="text-slate-200">|</span>
          <span className="text-indigo-400">V 2.5.0 DESIGNED FOR EFFICIENCY</span>
        </div>
      </footer>
    </div>
  );
}

