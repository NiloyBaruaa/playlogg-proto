'use client'; 
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { myLibrary, socialFeed } from '../lib/mockData';
import { Gamepad2, Search, Bell, Star, Loader2, Plus, X, Clock, ExternalLink, MessageSquare, Filter, ChevronRight } from 'lucide-react';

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

  const handleSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      setIsSynced(true);
    }, 2000);
  };

  const filteredLibrary = myLibrary.filter(game => {
    if (activeFilter === 'All') return true;
    return game.status === activeFilter;
  });

  return (
    // Premium dark gradient background
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-900 via-zinc-950 to-black text-zinc-100 font-sans relative overflow-x-hidden">
      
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
          <div className="hidden md:flex items-center space-x-8 text-sm font-semibold text-zinc-400">
            <a href="#" className="text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.3)] transition">Library</a>
            <a href="#" className="hover:text-white transition">Discover</a>
            <a href="#" className="hover:text-white transition">Community</a>
          </div>
          <div className="flex items-center space-x-5">
            <Search className="w-5 h-5 text-zinc-400 cursor-pointer hover:text-white transition" />
            <Bell className="w-5 h-5 text-zinc-400 cursor-pointer hover:text-white transition" />
            <div className="w-10 h-10 rounded-full bg-cover bg-center border-2 border-white/10 cursor-pointer hover:border-cyan-400 transition" style={{backgroundImage: "url('https://placehold.co/100x100/1a1a1a/ffffff?text=NB')"}}></div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 xl:grid-cols-4 gap-12">
        
        {/* Main Content Area */}
        <section className="xl:col-span-3 space-y-8">
          {!isSynced ? (
            // Premium Empty State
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
                Connect your platforms to initiate a seamless migration of your game libraries, achievements, and hours played.
              </p>
              <button 
                onClick={handleSync}
                disabled={isSyncing}
                className="relative inline-flex h-14 items-center justify-center overflow-hidden rounded-xl bg-cyan-500 px-8 font-bold text-black transition-all hover:scale-105 hover:bg-cyan-400 hover:shadow-[0_0_40px_-10px_rgba(34,211,238,0.8)] disabled:pointer-events-none disabled:opacity-70"
              >
                {isSyncing ? <Loader2 className="animate-spin w-5 h-5 mr-3" /> : <Plus className="w-5 h-5 mr-3" />}
                <span className="text-lg">{isSyncing ? "Establishing Connection..." : "Sync Platforms"}</span>
              </button>
            </motion.div>
          ) : (
            // Populated Library
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <h1 className="text-4xl font-black tracking-tight">Unified Library</h1>
                  <div className="flex items-center space-x-2 mt-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                    <span className="text-sm font-medium text-green-400/80">API Active & Synced</span>
                  </div>
                </div>
                
                {/* Sleek Filter Pills */}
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
              
              {/* Animated Grid */}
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
                    
                    {/* Glass Tag */}
                    <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-lg text-[10px] uppercase tracking-widest font-bold text-cyan-400">
                      {game.platform}
                    </div>

                    {/* Gradient Info Box */}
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
              </motion.div>
            </div>
          )}
        </section>

        {/* Premium Social Sidebar */}
        <aside className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-white/5">
             <h2 className="text-lg font-bold tracking-wide">Activity Feed</h2>
             <span className="text-xs font-semibold text-cyan-400 bg-cyan-400/10 px-2 py-1 rounded-md">Live</span>
          </div>
          <div className="flex flex-col space-y-4">
            {socialFeed.map((post) => (
              <div key={post.id} className="group p-4 rounded-2xl bg-zinc-900/30 backdrop-blur-sm border border-white/5 hover:bg-white/5 transition-colors cursor-pointer">
                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex-shrink-0 shadow-lg shadow-purple-500/20"></div>
                  <div className="flex-1">
                    <p className="text-sm leading-relaxed text-zinc-300">
                      <span className="font-bold text-white">{post.user}</span>{' '}
                      {post.action}{' '}
                      <span className="font-bold text-cyan-400">{post.game}</span>
                    </p>
                    <p className="text-xs text-zinc-500 mt-2 font-medium">{post.time}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </main>

      {/* Premium Glassmorphic Modal */}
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
                    <span className="text-xs font-bold text-cyan-400 border border-cyan-400/20 bg-cyan-400/10 px-3 py-1.5 rounded-lg shadow-inner">
                      {selectedGame.platform}
                    </span>
                    <span className="text-xs font-semibold text-zinc-300 flex items-center bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                      <Clock size={14} className="mr-2 text-zinc-500" /> {selectedGame.hours} hours logged
                    </span>
                  </div>
                  
                  <h2 className="text-4xl font-black text-white mb-6 tracking-tight">{selectedGame.title}</h2>
                  
                  <div className="mb-8">
                    <div className="flex text-cyan-400 space-x-1 cursor-pointer">
                      {[...Array(5)].map((_, i) => (
                         <motion.div whileHover={{ scale: 1.2 }} key={i}>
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
                      defaultValue={selectedGame.review}
                    ></textarea>
                  </div>
                </div>

                <div className="flex space-x-4">
                  <button className="flex-1 bg-white hover:bg-zinc-200 text-black font-black py-4 rounded-xl transition-colors shadow-lg">
                    Save Log
                  </button>
                  <button className="flex items-center justify-center px-6 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-xl transition-colors border border-white/5 group" title="Affiliate Link">
                    <span className="mr-2 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform">Store</span>
                    <ExternalLink size={18} className="text-zinc-400 group-hover:text-cyan-400 transition-colors" />
                  </button>
                </div>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}