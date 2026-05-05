'use client'; 
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { myLibrary as mockLibrary } from '../lib/mockData'; 
import { Gamepad2, Search, Bell, Star, Loader2, Plus, X, Clock, ExternalLink, MessageSquare, Filter, LogIn, LogOut, Trash2 } from 'lucide-react';
import { createClient } from '../utils/supabase/client';
import toast, { Toaster } from 'react-hot-toast';
import Link from 'next/link';

// Animation Variants
const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export default function Home() {
  const [isSynced, setIsSynced] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [selectedGame, setSelectedGame] = useState(null);
  const [activeFilter, setActiveFilter] = useState('All');
  
  const [activePlatform, setActivePlatform] = useState('All');

  // Existing User State
  const [user, setUser] = useState(null);
  const [liveLibrary, setLiveLibrary] = useState([]);
  
  // State for the Global Social Feed
  const [liveFeed, setLiveFeed] = useState([]);
  
  // Search Engine States
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  
  const supabase = createClient();

  useEffect(() => {
    const checkUserAndFetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      if (user) fetchMyGames(user.id);
      
      // Always fetch the global feed, even if not logged in
      fetchGlobalFeed();
    };
    checkUserAndFetchData();
  }, [supabase.auth]);

  const fetchMyGames = async (userId) => {
    const { data, error } = await supabase
      .from('game_logs')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
      
    if (!error && data) {
      setLiveLibrary(data);
      // Auto-bypass the sync screen if the user already has data in the database
      if (data.length > 0) {
        setIsSynced(true);
      }
    }
  };

  const fetchGlobalFeed = async () => {
    const { data, error } = await supabase
      .from('game_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);
    if (!error && data) setLiveFeed(data);
  };

  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({ 
      provider: 'discord', 
      options: { redirectTo: `${window.location.origin}/` } 
    });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setLiveLibrary([]); 
    setIsSynced(false);
    toast.success('Logged out successfully', { style: { background: '#18181b', color: '#fff' } });
  };

const handleSync = async () => {
    if (!user) return toast.error("Sign in to sync!");
    setIsSyncing(true);
    
    // Simulate API connection
    setTimeout(async () => {
      setIsSyncing(false);
      setIsSynced(true);
      
      // ONLY seed data if their library is actually empty in Supabase
      if (liveLibrary.length === 0) {
        const seedData = mockLibrary.map(game => ({
          user_id: user.id, 
          title: game.title, 
          platform: game.platform, 
          status: game.status, 
          rating: game.rating, 
          hours: game.hours, 
          review: "Imported via Sync", 
          img: game.img,
          user_name: user.user_metadata?.full_name || "New Player",
          user_avatar: user.user_metadata?.avatar_url
        }));
        await supabase.from('game_logs').insert(seedData);
        fetchMyGames(user.id); 
        fetchGlobalFeed();
        toast.success('Found 4 games in your Steam ecosystem!', { icon: '✅' });
      } else {
        toast.success('Ecosystem already synced!', { icon: '☁️' });
      }
    }, 2000);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery) return;
    setIsSearching(true);
    try {
      const res = await fetch(`/api/games?q=${searchQuery}`);
      const data = await res.json();
      
      // Safety check to prevent .map() from crashing if the API returns an error object
      if (Array.isArray(data)) {
        const formattedResults = data.map(game => ({
          id: game.id, 
          name: game.name, 
          released: game.first_release_date ? new Date(game.first_release_date * 1000).getFullYear() : "TBA",
          background_image: game.cover?.url ? `https:${game.cover.url.replace('t_thumb', 't_cover_big')}` : "https://placehold.co/400x600/1a1a1a/ffffff?text=No+Image"
        }));
        setSearchResults(formattedResults);
      } else {
        toast.error("Invalid response from game database", { style: { background: '#18181b', color: '#fff' } });
      }
    } catch (error) {
      toast.error("Failed to search database", { style: { background: '#18181b', color: '#fff' } });
    }
    setIsSearching(false);
  };

  const handleAddNewGame = async (game) => {
    if (!user) return toast.error("Please sign in to add games!", { style: { background: '#18181b', color: '#fff' } });
    
    const exists = liveLibrary.find(g => g.title === game.name);
    if (exists) return toast.error(`${game.name} is already in your library!`, { style: { background: '#18181b', color: '#fff', border: '1px solid #ef4444' }});

    const newGameData = {
      user_id: user.id, 
      title: game.name, 
      platform: "PC", 
      status: "Backlogged", 
      rating: 0, 
      hours: 0, 
      review: "", 
      img: game.background_image,
      user_name: user.user_metadata?.full_name || user.user_metadata?.custom_claims?.global_name || "A Gamer",
      user_avatar: user.user_metadata?.avatar_url || "https://placehold.co/100x100/1a1a1a/ffffff?text=U"
    };

    const { error } = await supabase.from('game_logs').insert([newGameData]);
    if (!error) {
      setIsSearchOpen(false); 
      setSearchQuery(''); 
      setSearchResults([]); 
      fetchMyGames(user.id); 
      fetchGlobalFeed();
      toast.success(`${game.name} added to backlog!`, { icon: '🎮', style: { background: '#18181b', color: '#fff', border: '1px solid #06b6d4' } });
    }
  };

  const handleSaveLog = async () => {
    if (!user) return toast.error("Please sign in to log games!");

    const logData = {
      title: selectedGame.title, 
      platform: selectedGame.platform, 
      status: selectedGame.status, 
      rating: selectedGame.rating, 
      hours: selectedGame.hours, 
      review: selectedGame.review, 
      img: selectedGame.img,
      user_name: user.user_metadata?.full_name || user.user_metadata?.custom_claims?.global_name || "A Gamer",
      user_avatar: user.user_metadata?.avatar_url || "https://placehold.co/100x100/1a1a1a/ffffff?text=U"
    };

    const { error } = await supabase
      .from('game_logs')
      .update(logData)
      .eq('id', selectedGame.id) 
      .eq('user_id', user.id);

    if (error) {
      toast.error("Failed to save changes.", { style: { background: '#18181b', color: '#fff' } });
    } else {
      toast.success('Log updated successfully!', { style: { background: '#18181b', color: '#fff', border: '1px solid #22c55e' } });
      setSelectedGame(null); 
      fetchMyGames(user.id); 
      fetchGlobalFeed();
    }
  };

  const handleDeleteLog = async (gameId) => {
    const confirmDelete = window.confirm("Are you sure you want to remove this game from your library?");
    if (!confirmDelete) return;

    const { error } = await supabase.from('game_logs').delete().eq('id', gameId).eq('user_id', user.id);
    
    if (error) {
      toast.error("Failed to delete game.", { style: { background: '#18181b', color: '#fff' } });
    } else {
      toast.success('Game removed from library.', { icon: '🗑️', style: { background: '#18181b', color: '#fff' } });
      setSelectedGame(null);
      fetchMyGames(user.id);
      fetchGlobalFeed();
    }
  };

const filteredLibrary = liveLibrary.filter(game => {
    const statusMatch = activeFilter === 'All' || game.status === activeFilter;
    const platformMatch = activePlatform === 'All' || game.platform === activePlatform;
    return statusMatch && platformMatch;
  });
  const platforms = ['All', ...new Set(liveLibrary.map(g => g.platform))];

  const getActionText = (game) => {
    if (game.rating === 5) return "rated 5 stars on";
    if (game.status === "Completed") return "just finished";
    if (game.status === "Playing") return "is currently playing";
    return "logged";
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-900 via-zinc-950 to-black text-zinc-100 font-sans relative overflow-x-hidden">
      
      <Toaster position="bottom-right" reverseOrder={false} />

      {/* Glassmorphic Navigation */}
      <nav className="border-b border-white/5 bg-black/40 sticky top-0 z-50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-br from-cyan-400 to-purple-500 p-2 rounded-xl shadow-[0_0_20px_rgba(34,211,238,0.3)]">
              <Gamepad2 size={24} className="text-black" />
            </div>
            <span className="text-2xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-zinc-400">PlayLogg</span>
            <span className="ml-2 px-2.5 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-400 text-[10px] uppercase font-bold tracking-widest hidden sm:block">Pro</span>
          </div>
          
          {/* UPDATED: Working Next.js Links */}
          <div className="hidden md:flex items-center space-x-8 text-sm font-semibold text-zinc-400">
            <Link href="/" className="text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.3)] transition">Library</Link>
            <Link href="/discover" className="hover:text-white transition">Discover</Link>
            <Link href="#" className="hover:text-white transition cursor-not-allowed opacity-50" title="Coming in V2">Community</Link>
          </div>
          
          <div className="flex items-center space-x-5">
            <Search 
              className="w-5 h-5 text-zinc-400 cursor-pointer hover:text-white transition" 
              onClick={() => setIsSearchOpen(true)} 
            />
            <Bell className="w-5 h-5 text-zinc-400 cursor-pointer hover:text-white transition" />
            
            {user ? (
              <div className="flex items-center space-x-4">
                <Link href="/profile">
                  <div 
                    className="w-10 h-10 rounded-full bg-cover bg-center border-2 border-cyan-500/50 cursor-pointer hover:shadow-[0_0_15px_rgba(34,211,238,0.5)] transition-all" 
                    style={{backgroundImage: `url('${user.user_metadata?.avatar_url || 'https://placehold.co/100x100/1a1a1a/ffffff?text=U'}')`}}
                    title="View Profile"
                  ></div>
                </Link>
                <button onClick={handleLogout} className="text-zinc-400 hover:text-red-400 transition" title="Log Out">
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <button 
                onClick={handleLogin}
                className="flex items-center space-x-2 bg-white/10 hover:bg-white/20 border border-white/10 px-4 py-2 rounded-xl text-sm font-bold transition backdrop-blur-md"
              >
                <LogIn size={16} />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 xl:grid-cols-4 gap-12">
        
        {/* Main Content Area */}
        <section className="xl:col-span-3 space-y-8">
          {!isSynced ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center h-[65vh] bg-zinc-900/30 backdrop-blur-md border border-white/5 rounded-3xl relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition duration-1000"></div>
              <Gamepad2 size={72} className="text-zinc-700 mb-8" />
              <h2 className="text-4xl font-black mb-4 text-transparent bg-clip-text bg-gradient-to-r from-white to-zinc-500">
                Awaiting Ecosystems
              </h2>
              <p className="text-zinc-400 mb-10 text-center max-w-lg text-lg leading-relaxed">
                Connect your platforms to initiate a seamless migration of your game libraries.
              </p>
              <button 
                onClick={handleSync}
                disabled={isSyncing || !user}
                className="relative inline-flex h-14 items-center justify-center overflow-hidden rounded-xl bg-cyan-500 px-8 font-bold text-black transition-all hover:scale-105 hover:bg-cyan-400 hover:shadow-[0_0_40px_-10px_rgba(34,211,238,0.8)] disabled:pointer-events-none disabled:opacity-50"
              >
                {isSyncing ? <Loader2 className="animate-spin w-5 h-5 mr-3" /> : <Plus className="w-5 h-5 mr-3" />}
                <span className="text-lg">{!user ? "Sign In to Sync" : isSyncing ? "Establishing Connection..." : "Sync Platforms"}</span>
              </button>
            </motion.div>
          ) : (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <h1 className="text-4xl font-black tracking-tight">Unified Library</h1>
                  <div className="flex items-center space-x-2 mt-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                    <span className="text-sm font-medium text-green-400/80">Connected to Supabase</span>
                  </div>
                </div>
                
                <div className="flex items-center p-1.5 bg-black/40 backdrop-blur-md rounded-xl border border-white/5 shadow-inner">
                  {['All', 'Playing', 'Completed', 'Backlogged'].map((status) => (
                    <button
                      key={status}
                      onClick={() => setActiveFilter(status)}
                      className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${
                        activeFilter === status 
                          ? 'bg-white text-black shadow-md' 
                          : 'text-zinc-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
              
              <motion.div 
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {filteredLibrary.map((game) => (
                  <motion.div 
                    variants={itemVariants}
                    key={game.id} 
                    onClick={() => setSelectedGame(game)}
                    className="group relative h-96 rounded-2xl overflow-hidden bg-zinc-900 cursor-pointer border border-white/5 transition-all duration-500 hover:scale-[1.03] hover:border-cyan-500/50 hover:shadow-[0_0_30px_-5px_rgba(34,211,238,0.3)]"
                  >
                    <img src={game.img} alt={game.title} className="w-full h-full object-cover opacity-60 transition-opacity duration-700 group-hover:opacity-100" />
                    
                    <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-lg text-[10px] uppercase tracking-widest font-bold text-cyan-400">
                      {game.platform}
                    </div>

                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent flex flex-col justify-end p-6 translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                      <p className="text-xs font-semibold text-purple-400 mb-2 uppercase tracking-wider">{game.status}</p>
                      <h3 className="text-2xl font-bold text-white mb-3 drop-shadow-md">{game.title}</h3>
                      <div className="flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100">
                         <div className="flex text-cyan-400">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} size={16} className={i < game.rating ? "fill-current" : "text-white/20"} />
                          ))}
                        </div>
                        <span className="text-xs font-medium bg-white/10 px-2 py-1 rounded backdrop-blur-md text-white">
                          {game.hours} hrs
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}

                {/* Visual affordance for empty state */}
                {filteredLibrary.length === 0 && (
                  <div className="col-span-full py-20 flex flex-col items-center justify-center border border-dashed border-white/10 rounded-2xl bg-white/5">
                    <Search className="w-12 h-12 text-zinc-600 mb-4" />
                    <p className="text-zinc-400 text-lg">No games found.</p>
                    <button onClick={() => setIsSearchOpen(true)} className="mt-4 text-cyan-400 hover:text-cyan-300 font-semibold flex items-center">
                      <Plus size={16} className="mr-1" /> Add your first game
                    </button>
                  </div>
                )}
              </motion.div>
            </div>
          )}
        </section>

        {/* Live Global Social Feed */}
        <aside className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-white/5">
             <h2 className="text-lg font-bold tracking-wide">Global Feed</h2>
             <div className="flex items-center space-x-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
                </span>
               <span className="text-xs font-semibold text-cyan-400 bg-cyan-400/10 px-2 py-1 rounded-md">Live</span>
             </div>
          </div>
          
          <div className="flex flex-col space-y-4">
            {liveFeed.length > 0 ? liveFeed.map((post) => (
              <motion.div 
                initial={{ opacity: 0, x: 20 }} 
                animate={{ opacity: 1, x: 0 }} 
                key={post.id} 
                className="group p-4 rounded-2xl bg-zinc-900/30 backdrop-blur-sm border border-white/5 hover:bg-white/5 transition-colors cursor-pointer relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-24 h-full bg-gradient-to-l from-black/80 to-transparent z-0"></div>
                <img src={post.img} alt="cover" className="absolute top-0 right-0 w-24 h-full object-cover opacity-20 group-hover:opacity-40 transition-opacity z-0" />
                
                <div className="flex items-start space-x-4 relative z-10">
                  <div 
                    className="w-10 h-10 rounded-full bg-cover bg-center flex-shrink-0 shadow-lg border border-white/10" 
                    style={{backgroundImage: `url('${post.user_avatar || 'https://placehold.co/100/1a1a1a/fff?text=U'}')`}}
                  ></div>
                  <div className="flex-1">
                    <p className="text-sm leading-relaxed text-zinc-300 drop-shadow-md">
                      <span className="font-bold text-white">{post.user_name || "A Gamer"}</span>{' '}
                      {getActionText(post)}{' '}
                      <span className="font-bold text-cyan-400">{post.title}</span>
                    </p>
                    <p className="text-xs text-zinc-500 mt-2 font-medium">
                      {new Date(post.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit' })}
                    </p>
                  </div>
                </div>
              </motion.div>
            )) : (
              <div className="text-center py-8 text-zinc-500 text-sm">Waiting for global activity...</div>
            )}
          </div>
        </aside>
      </main>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedGame && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div 
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-zinc-900 border border-white/10 rounded-3xl w-full max-w-4xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] flex flex-col md:flex-row relative"
            >
              
              <button 
                onClick={() => setSelectedGame(null)}
                className="absolute top-4 right-4 z-20 bg-black/40 backdrop-blur-md p-2 rounded-full border border-white/10 text-zinc-400 hover:text-white hover:bg-white/10 transition-all"
              >
                <X size={20} />
              </button>

              {/* Left Side: Cinematic Image */}
              <div className="w-full md:w-5/12 h-64 md:h-auto relative">
                <img src={selectedGame.img} alt={selectedGame.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 to-transparent md:bg-gradient-to-r md:from-transparent md:to-zinc-900"></div>
              </div>

              {/* Right Side: Data & Interaction */}
              <div className="w-full md:w-7/12 p-8 sm:p-10 flex flex-col justify-between relative bg-zinc-900">
                <div>
                  
                  <div className="flex flex-wrap items-center gap-3 mb-4">
                    <select 
                      value={selectedGame.status}
                      onChange={(e) => setSelectedGame({...selectedGame, status: e.target.value})}
                      className="text-xs font-bold text-cyan-400 border border-cyan-400/20 bg-cyan-400/10 px-3 py-1.5 rounded-lg shadow-inner focus:outline-none focus:ring-1 focus:ring-cyan-500 appearance-none cursor-pointer"
                    >
                      <option value="Playing" className="bg-zinc-900 text-white">Playing</option>
                      <option value="Completed" className="bg-zinc-900 text-white">Completed</option>
                      <option value="Backlogged" className="bg-zinc-900 text-white">Backlogged</option>
                    </select>
                    
                    <div className="flex items-center text-xs font-semibold text-zinc-300 bg-white/5 px-3 py-1 rounded-lg border border-white/5">
                      <Clock size={14} className="mr-2 text-zinc-500" />
                      <input 
                        type="number" 
                        value={selectedGame.hours} 
                        onChange={(e) => setSelectedGame({...selectedGame, hours: parseInt(e.target.value) || 0})}
                        className="w-12 bg-transparent text-white focus:outline-none text-center"
                      /> hrs
                    </div>
                  </div>
                  
                  <h2 className="text-4xl font-black text-white mb-6 tracking-tight">{selectedGame.title}</h2>
                  
                  <div className="mb-8">
                    <div className="flex text-cyan-400 space-x-1 cursor-pointer">
                      {[...Array(5)].map((_, i) => (
                         <motion.div whileHover={{ scale: 1.2 }} key={i} onClick={() => setSelectedGame({...selectedGame, rating: i + 1})}>
                           <Star size={28} className={i < selectedGame.rating ? "fill-current drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]" : "text-zinc-700"} />
                         </motion.div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3 mb-8">
                    <label className="text-sm font-semibold text-zinc-400 flex items-center">
                      <MessageSquare size={16} className="mr-2" /> Log Note / Review
                    </label>
                    <textarea 
                      className="w-full bg-black/50 border border-white/10 rounded-xl p-4 text-sm text-zinc-300 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all resize-none shadow-inner"
                      rows="3"
                      value={selectedGame.review}
                      onChange={(e) => setSelectedGame({...selectedGame, review: e.target.value})}
                      placeholder="Write your review here..."
                    ></textarea>
                  </div>
                </div>

                <div className="flex space-x-3">
                  <button onClick={handleSaveLog} className="flex-1 bg-white hover:bg-zinc-200 text-black font-black py-4 rounded-xl transition-colors shadow-lg">
                    Save Update
                  </button>
                  <button onClick={() => handleDeleteLog(selectedGame.id)} className="px-4 bg-red-500/10 hover:bg-red-500/20 text-red-500 font-bold rounded-xl transition-colors border border-red-500/20" title="Delete Game">
                    <Trash2 size={20} />
                  </button>
                  <button className="flex items-center justify-center px-4 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-xl transition-colors border border-white/5" title="Affiliate Link">
                    <ExternalLink size={18} className="text-zinc-400 hover:text-cyan-400 transition-colors" />
                  </button>
                </div>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Search Modal */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-xl flex flex-col items-center pt-24 p-4">
            <div className="w-full max-w-2xl relative">
              <button onClick={() => setIsSearchOpen(false)} className="absolute -top-12 right-0 text-zinc-400 hover:text-white transition"><X size={24} /></button>
              
              <form onSubmit={handleSearch} className="relative mb-8">
                <Search className="absolute left-4 top-4 text-zinc-500" size={24} />
                <input 
                  type="text" 
                  autoFocus
                  placeholder="Search any game in the world..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-zinc-900 border border-white/10 rounded-2xl py-4 pl-14 pr-4 text-xl text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 shadow-[0_0_30px_rgba(0,0,0,0.5)]"
                />
                <button type="submit" className="hidden">Search</button>
              </form>

              {isSearching ? (
                <div className="flex justify-center py-12"><Loader2 className="animate-spin text-cyan-500" size={40} /></div>
              ) : (
                <div className="space-y-4">
                  {searchResults.map((game) => (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      key={game.id} 
                      className="flex items-center justify-between p-4 bg-zinc-900/50 border border-white/5 rounded-xl hover:bg-zinc-800 transition group"
                    >
                      <div className="flex items-center space-x-4">
                        <img src={game.background_image} alt={game.name} className="w-16 h-16 object-cover rounded-lg" />
                        <div>
                          <h3 className="font-bold text-white text-lg">{game.name}</h3>
                          <p className="text-xs text-zinc-400">Released: {game.released || "TBA"}</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleAddNewGame(game)}
                        className="bg-white/10 hover:bg-cyan-500 hover:text-black text-white px-4 py-2 rounded-lg font-bold transition flex items-center space-x-2"
                      >
                        <Plus size={16} /> <span>Add</span>
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
