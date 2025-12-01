
import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { Button } from './components/Button';
import { WardrobeItem, ItemCategory, AppState, BackgroundType, TimeOfDay, PoseType } from './types';
import { generateTryOnImage } from './services/geminiService';

// Simple ID generator
const generateId = () => Math.random().toString(36).substring(2, 9);

const App: React.FC = () => {
  // State
  const [personImage, setPersonImage] = useState<string | null>(null);
  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>([]);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [activeCategory, setActiveCategory] = useState<ItemCategory>(ItemCategory.TOPS);
  const [customPrompt, setCustomPrompt] = useState("");

  // New Environment States
  const [bgType, setBgType] = useState<BackgroundType>(BackgroundType.ORIGINAL);
  const [timeType, setTimeType] = useState<TimeOfDay>(TimeOfDay.ORIGINAL);
  const [poseType, setPoseType] = useState<PoseType>(PoseType.ORIGINAL);

  // Initial load simulation
  useEffect(() => {
    // Add some placeholder data
    const placeholders: WardrobeItem[] = [
      { id: '1', name: '牛仔夹克', category: ItemCategory.TOPS, image: 'https://picsum.photos/400/400?random=1' },
      { id: '2', name: '碎花裙', category: ItemCategory.DRESSES, image: 'https://picsum.photos/400/400?random=2' },
      { id: '3', name: '工装裤', category: ItemCategory.BOTTOMS, image: 'https://picsum.photos/400/400?random=3' },
    ];
    setWardrobe(placeholders);
  }, []);

  // Handlers
  const handlePersonUpload = (base64: string) => {
    setPersonImage(base64);
    setResultImage(null); // Reset result when person changes
  };

  const handleWardrobeUpload = (base64: string, file: File) => {
    // Determine category roughly or default to TOPS
    const newItem: WardrobeItem = {
      id: generateId(),
      name: file.name.split('.')[0] || '新衣物',
      category: activeCategory,
      image: base64
    };
    setWardrobe(prev => [newItem, ...prev]);
  };

  const handleDeleteItem = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setWardrobe(prev => prev.filter(item => item.id !== id));
    if (selectedItemId === id) setSelectedItemId(null);
  };

  const handleTryOn = async () => {
    if (!personImage || !selectedItemId) return;

    const selectedItem = wardrobe.find(item => item.id === selectedItemId);
    if (!selectedItem) return;

    setAppState(AppState.GENERATING);
    try {
      const generatedImage = await generateTryOnImage(
        personImage,
        selectedItem.image,
        selectedItem.category,
        customPrompt,
        bgType,
        timeType,
        poseType
      );
      setResultImage(generatedImage);
      setAppState(AppState.COMPLETE);
    } catch (error) {
      console.error(error);
      alert("生成试穿效果失败。请确保您的 API Key 已配置且网络连接正常。");
      setAppState(AppState.ERROR);
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-slate-200">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Person & Result (Main Stage) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Stage Area */}
          <div className="bg-card rounded-2xl p-6 border border-slate-700 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
                <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                模特与效果
              </h2>
              {resultImage && (
                <div className="flex gap-2">
                    <Button variant="secondary" size="sm" onClick={() => setResultImage(null)}>
                        重置
                    </Button>
                    <a href={resultImage} download="style-swap-result.png" className="bg-primary hover:bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center">
                        下载
                    </a>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[500px]">
              {/* Person Upload/Display */}
              <div className="relative h-full bg-dark/50 rounded-xl overflow-hidden border-2 border-dashed border-slate-700 hover:border-slate-500 transition-colors flex items-center justify-center group">
                {personImage ? (
                  <>
                    <img src={personImage} alt="Model" className="w-full h-full object-contain" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Button variant="secondary" onClick={() => setPersonImage(null)}>更换模特</Button>
                    </div>
                  </>
                ) : (
                  <div className="p-8 w-full">
                    <ImageUploader onImageUpload={handlePersonUpload} label="上传全身照" />
                  </div>
                )}
                <div className="absolute top-2 left-2 bg-black/50 backdrop-blur px-3 py-1 rounded-full text-xs font-mono text-slate-300">
                    原图
                </div>
              </div>

              {/* Result Display */}
              <div className="relative h-full bg-dark/50 rounded-xl overflow-hidden border border-slate-700 flex items-center justify-center">
                {appState === AppState.GENERATING ? (
                    <div className="flex flex-col items-center gap-4">
                        <div className="relative w-20 h-20">
                            <div className="absolute inset-0 border-4 border-slate-600 rounded-full"></div>
                            <div className="absolute inset-0 border-4 border-t-primary border-r-secondary border-b-transparent border-l-transparent rounded-full animate-spin"></div>
                        </div>
                        <p className="text-slate-400 animate-pulse">正在量身定制...</p>
                    </div>
                ) : resultImage ? (
                  <>
                    <img src={resultImage} alt="Result" className="w-full h-full object-contain" />
                    <div className="absolute top-2 left-2 bg-primary/80 backdrop-blur px-3 py-1 rounded-full text-xs font-mono text-white shadow-lg">
                        虚拟试穿
                    </div>
                    {bgType !== BackgroundType.ORIGINAL && (
                        <div className="absolute bottom-2 right-2 bg-black/50 backdrop-blur px-2 py-0.5 rounded text-[10px] text-slate-300">
                           {bgType} · {timeType}
                        </div>
                    )}
                  </>
                ) : (
                  <div className="text-center text-slate-500 p-8">
                    <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-3">
                        <svg className="w-8 h-8 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                        </svg>
                    </div>
                    <p>选择一位模特和一件单品，见证奇迹</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="bg-card rounded-xl p-4 border border-slate-700 flex flex-col gap-4">
             {/* Settings Grid */}
             <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-400">背景模拟</label>
                    <select 
                        value={bgType}
                        onChange={(e) => setBgType(e.target.value as BackgroundType)}
                        className="w-full bg-dark border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:ring-1 focus:ring-primary outline-none"
                    >
                        {Object.values(BackgroundType).map(t => (
                            <option key={t} value={t}>{t}</option>
                        ))}
                    </select>
                </div>
                <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-400">光照时间</label>
                    <select 
                        value={timeType}
                        onChange={(e) => setTimeType(e.target.value as TimeOfDay)}
                        className="w-full bg-dark border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:ring-1 focus:ring-primary outline-none"
                    >
                        {Object.values(TimeOfDay).map(t => (
                            <option key={t} value={t}>{t}</option>
                        ))}
                    </select>
                </div>
                <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-400">姿势参考</label>
                    <select 
                        value={poseType}
                        onChange={(e) => setPoseType(e.target.value as PoseType)}
                        className="w-full bg-dark border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:ring-1 focus:ring-primary outline-none"
                    >
                        {Object.values(PoseType).map(t => (
                            <option key={t} value={t}>{t}</option>
                        ))}
                    </select>
                </div>
             </div>

             {/* Prompt and Button */}
             <div className="flex flex-col md:flex-row gap-4 items-center">
                 <div className="flex-1 w-full md:w-auto">
                    <input 
                        type="text" 
                        placeholder="更多细节要求：例如 '稍微修身一点'，'衬衫塞进去'..." 
                        className="w-full bg-dark border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:ring-1 focus:ring-primary outline-none"
                        value={customPrompt}
                        onChange={(e) => setCustomPrompt(e.target.value)}
                    />
                 </div>
                 <Button 
                    size="lg" 
                    className="w-full md:w-auto min-h-[42px] px-8" 
                    onClick={handleTryOn}
                    disabled={!personImage || !selectedItemId || appState === AppState.GENERATING}
                    icon={
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                    }
                 >
                    {appState === AppState.GENERATING ? '生成中...' : '一键换装'}
                 </Button>
             </div>
          </div>
        </div>

        {/* Right Column: Wardrobe Library */}
        <div className="lg:col-span-4 bg-card rounded-2xl border border-slate-700 flex flex-col overflow-hidden h-[calc(100vh-8rem)] sticky top-24">
            <div className="p-4 border-b border-slate-700 bg-slate-800/50">
                <h2 className="text-lg font-semibold text-white mb-4">我的衣橱</h2>
                
                {/* Category Tabs */}
                <div className="flex gap-1 overflow-x-auto pb-2 scrollbar-hide">
                    {Object.values(ItemCategory).map(cat => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                                activeCategory === cat 
                                ? 'bg-primary text-white shadow-lg shadow-primary/25' 
                                : 'bg-slate-700/50 text-slate-400 hover:text-white hover:bg-slate-700'
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Grid */}
            <div className="flex-1 overflow-y-auto p-4">
                <div className="grid grid-cols-2 gap-3">
                    {/* Add New Item Card */}
                    <div className="aspect-square">
                        <ImageUploader 
                            compact 
                            onImageUpload={handleWardrobeUpload} 
                            label={`添加${activeCategory}`}
                        />
                    </div>

                    {/* Wardrobe Items */}
                    {wardrobe
                        .filter(item => item.category === activeCategory)
                        .map(item => (
                            <div 
                                key={item.id}
                                onClick={() => setSelectedItemId(item.id)}
                                className={`group relative aspect-square rounded-xl overflow-hidden cursor-pointer border-2 transition-all duration-200 ${
                                    selectedItemId === item.id 
                                    ? 'border-primary shadow-[0_0_0_2px_rgba(99,102,241,0.3)]' 
                                    : 'border-transparent hover:border-slate-500'
                                }`}
                            >
                                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                                    <div className="absolute bottom-2 left-2 right-2">
                                        <p className="text-xs font-medium text-white truncate">{item.name}</p>
                                    </div>
                                    <button 
                                        onClick={(e) => handleDeleteItem(e, item.id)}
                                        className="absolute top-2 right-2 p-1.5 bg-red-500/80 hover:bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all transform hover:scale-110"
                                    >
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                                {selectedItemId === item.id && (
                                    <div className="absolute top-2 left-2 bg-primary text-white text-[10px] px-2 py-0.5 rounded-full font-bold shadow-sm">
                                        已选择
                                    </div>
                                )}
                            </div>
                        ))
                    }
                </div>
                {wardrobe.filter(item => item.category === activeCategory).length === 0 && (
                    <div className="text-center py-8 text-slate-500 text-sm">
                        暂无该分类物品
                    </div>
                )}
            </div>
        </div>

      </main>
    </div>
  );
};

export default App;
