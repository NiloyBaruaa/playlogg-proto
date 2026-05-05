'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { createClient } from '../../utils/supabase/client';
import { Gamepad2, ArrowLeft, Trophy, Clock, Star, Zap, Loader2, Award, PieChart as PieIcon, BarChart3 } from 'lucide-react';
import Link from 'next/link';
// NEW: Import Recharts for data visualization
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ totalHours: 0, completed: 0, avgRating: 0, totalGames: 0 });
  const [chartData, setChartData] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  // Color palette for the chart
  const COLORS = ['#22d3ee', '#a855f7', '#ec4899', '#f59e0b', '#10b981'];

  useEffect(() => {
    const fetchProfileData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);

      if (user) {
        const { data } = await supabase.from('game_logs').select('*').eq('user_id', user.id);
        if (data && data.length > 0) {
          // Calculate Core Stats
          const totalHours = data.reduce((acc, game) => acc + (game.hours || 0), 0);
          const completed = data.filter(game => game.status === 'Completed').length;
          const ratedGames = data.filter(game => game.rating > 0);
          const avgRating = ratedGames.length > 0 
            ? (ratedGames.reduce((acc, game) => acc + game.rating, 0) / ratedGames.length).toFixed(1) 
            : 0;

          setStats({ totalHours, completed, avgRating, totalGames: data.length });

          // Calculate Platform Distribution for Chart
          const platformMap = data.reduce((acc, game) => {
            acc[game.platform] = (acc[game.platform] || 0) + 1;
            return acc;
          }, {});
          
          const formattedChartData = Object.keys(platformMap).map(key => ({
            name: key,
            value: platformMap[key]
          }));
          setChartData(formattedChartData);

          // Achievements Logic
          const badges = [];
          if (data.length >= 1) badges.push({ name: "Initiate", desc: "First Game Logged", icon: <Zap size={20}/>, color: "text-blue-400" });
          if (completed >= 5) badges.push({ name: "Finisher", desc: "5+ Games Beaten", icon: <Trophy size={20}/>, color: "text-yellow-400" });
          if (totalHours >= 100) badges.push({ name: "Veteran", desc: "100+ Hours Playtime", icon: <Clock size={20}/>, color: "text-purple-400" });
          if (data.length >= 15) badges.push({ name: "Collector", desc: "15+ Titles Owned", icon: <Award size={20}/>, color: "text-cyan-400" });
          setAchievements(badges);
        }
      }
      setIsLoading(false);
    };
    fetchProfileData();
  }, [supabase.auth]);

  if (isLoading) return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center"><Loader2 className="animate-spin text-cyan-500" /></div>
  );

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-900 via-zinc-950 to-black text-zinc-100 font-sans p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        <Link href="/" className="inline-flex items-center text-zinc-500 hover:text-white transition mb-12 group">
          <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" /> Back to Library
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Profile Card & Achievements */}
          <div className="lg:col-span-1 space-y-8">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-zinc-900/40 border border-white/10 rounded-3xl p-8 text-center relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-cyan-500 via-purple-500 to-cyan-500"></div>
              <img src={user.user_metadata.avatar_url} className="w-24 h-24 rounded-full mx-auto border-4 border-zinc-800 mb-4 shadow-xl" />
              <h1 className="text-2xl font-black">{user.user_metadata.full_name}</h1>
              <p className="text-zinc-500 text-sm mb-6">@{user.user_metadata.custom_claims?.global_name || 'player_one'}</p>
              <div className="flex justify-center space-x-2">
                 <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest text-cyan-400">Verified Player</span>
              </div>
            </motion.div>

            <div className="bg-zinc-900/20 border border-white/5 rounded-3xl p-6">
              <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-500 mb-6 flex items-center">
                <Trophy size={16} className="mr-2" /> Milestones
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {achievements.length > 0 ? achievements.map((badge, i) => (
                  <div key={i} className="bg-black/40 border border-white/5 p-3 rounded-2xl flex flex-col items-center justify-center">
                    <div className={`${badge.color} mb-2`}>{badge.icon}</div>
                    <span className="text-[10px] font-bold text-white uppercase">{badge.name}</span>
                  </div>
                )) : <p className="text-xs text-zinc-600 col-span-2 text-center py-4">Keep playing to unlock badges</p>}
              </div>
            </div>
          </div>

          {/* Right Column: Stats & Charts */}
          <div className="lg:col-span-2 space-y-8">
            <div className="grid grid-cols-3 gap-4">
               {[
                 { label: 'Hours', val: stats.totalHours, icon: <Clock size={16}/>, color: 'text-cyan-400' },
                 { label: 'Finished', val: stats.completed, icon: <Trophy size={16}/>, color: 'text-purple-400' },
                 { label: 'Rating', val: stats.avgRating, icon: <Star size={16}/>, color: 'text-yellow-400' }
               ].map((s, i) => (
                 <div key={i} className="bg-zinc-900/40 border border-white/5 p-6 rounded-3xl">
                   <div className={`${s.color} mb-2`}>{s.icon}</div>
                   <p className="text-2xl font-black text-white">{s.val}</p>
                   <p className="text-[10px] font-bold uppercase text-zinc-500 tracking-tighter">{s.label}</p>
                 </div>
               ))}
            </div>

            {/* Platform Distribution Chart */}
            <div className="bg-zinc-900/40 border border-white/10 rounded-3xl p-8 relative overflow-hidden">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-bold flex items-center"><PieIcon className="mr-2 text-cyan-400" /> Platform DNA</h2>
                <div className="text-[10px] font-bold text-zinc-500 uppercase bg-white/5 px-2 py-1 rounded">Based on {stats.totalGames} Titles</div>
              </div>
              
              <div className="h-64 w-full">
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '12px', fontSize: '12px' }}
                        itemStyle={{ color: '#fff' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-zinc-600 text-sm italic">Add more games to see your DNA</div>
                )}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap justify-center gap-4 mt-4">
                {chartData.map((entry, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase">{entry.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}