'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Gamepad2, Loader2, Plus, ArrowLeft } from 'lucide-react';
import { createClient } from '../../utils/supabase/client';
import toast, { Toaster } from 'react-hot-toast';
import Link from 'next/link';

export default function DiscoverPage() {
  const [trendingGames, setTrendingGames] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const supabase = createClient();

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);

      try {
        const res = await fetch('/api/trending');
        const data = await res.json();
        
        if (Array.isArray(data)) {
          const formatted = data.map(game => ({
            id: game.id,
            name: game.name,
            released: game.first_release_date ? new Date(game.first_release_date * 1000).getFullYear() : "TBA",
            background_image: game.cover?.url ? `https:${game.cover.url.replace('t_thumb', 't_cover_big')}` : "https://placehold.co/400x600/1a1a1a/ffffff?text=No+Image"
          }));
          setTrendingGames(formatted);
        } else {
          toast.error("Invalid response from server.");
        }
      } catch (error) {
        toast.error("Failed to load trending games");
      }
      setIsLoading(false);
    };
    init();
  }, [supabase.auth]);

  const handleQuickAdd = async (game) => {
    if (!user) return toast.error("Please sign in to add games!");

    const newGameData = {
      user_id: user.id,
      title: game.name,
      platform: "Various",
      status: "Backlogged",
      rating: 0,
      hours: 0,
      review: "",
      img: game.background_image,
      user_name: user.user_metadata?.full_name || "A Gamer",
      user_avatar: user.user_metadata?.avatar_url || "https://placehold.co/100x100/1a1a1a/ffffff?text=U"
    };

    const { error } = await supabase.from('game_logs').insert([newGameData]);
    if (error) {
      toast.error("You might already have this game saved!");
    } else {
      toast.success(`${game.name} added to your backlog!`, { icon: '🔥', style: { background: '#18181b', color: '#fff', border: '1px solid #06b6d4' } });
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-900 via-zinc-950 to-black text-zinc-100 font-sans p-6 md:p-12 relative overflow-x-hidden">
      <Toaster position="bottom-right" />
      
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-12">
          <Link href="/" className="inline-flex items-center text-zinc-400 hover:text-cyan-400 transition font-semibold">
            <ArrowLeft className="w-5 h-5 mr-2" /> Back to Hub
          </Link>
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-gradient-to-br from-cyan-400 to-purple-500 rounded-lg shadow-[0_0_15px_rgba(34,211,238,0.3)]">
              <Gamepad2 size={20} className="text-black" />
            </div>
            <h1 className="text-3xl font-black tracking-tight text-white">Discover</h1>
          </div>
        </div>

        <div className="mb-10">
          <h2 className="text-2xl font-bold text-white mb-2">Top Rated Worldwide</h2>
          <p className="text-zinc-400">The highest-rated titles aggregated from across the globe.</p>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-32">
            <Loader2 className="animate-spin w-12 h-12 text-cyan-500" />
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {trendingGames.map((game, index) => (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                key={game.id} 
                className="group relative h-80 rounded-2xl overflow-hidden bg-zinc-900 border border-white/5 transition-all duration-500 hover:scale-[1.03] hover:border-cyan-500/50 hover:shadow-[0_0_30px_-5px_rgba(34,211,238,0.3)]"
              >
                <img src={game.background_image} alt={game.name} className="w-full h-full object-cover opacity-80 group-hover:opacity-40 transition-opacity duration-500" />
                
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <h3 className="text-xl font-bold text-white text-center mb-4 drop-shadow-lg">{game.name}</h3>
                  <button 
                    onClick={() => handleQuickAdd(game)}
                    className="bg-cyan-500 hover:bg-cyan-400 text-black px-6 py-2 rounded-xl font-bold transition flex items-center space-x-2 shadow-[0_0_20px_rgba(34,211,238,0.5)]"
                  >
                    <Plus size={18} /> <span>Add to Backlog</span>
                  </button>
                </div>
              </motion.div>
            ))}
            
            {!isLoading && trendingGames.length === 0 && (
              <div className="col-span-full text-center text-zinc-500 py-20">
                No trending games found right now.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}