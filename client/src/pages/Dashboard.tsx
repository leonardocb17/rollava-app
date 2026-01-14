import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { 
  Home, Trophy, Plus, BarChart3, Heart, 
  ChevronRight, Target, BookOpen, History, Users,
  Flame, Star, Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

interface Mission {
  id: number;
  title: string;
  description: string;
  progress: number;
  target: number;
  xp: number;
  category: "core" | "belt" | "specialist";
}

const SAMPLE_MISSIONS: Mission[] = [
  { id: 1, title: "First Steps", description: "Log your first training session", progress: 0, target: 1, xp: 50, category: "core" },
  { id: 2, title: "Consistency", description: "Train 3 times this week", progress: 0, target: 3, xp: 100, category: "core" },
  { id: 3, title: "Submission Hunter", description: "Land 5 submissions", progress: 0, target: 5, xp: 150, category: "specialist" },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("home");

  // Sample data - would come from API
  const weeklyData = [false, true, false, true, true, false, false];
  const xpProgress = 65;
  const currentXp = 1250;
  const nextLevelXp = 2000;

  const getBeltColor = (belt: string) => {
    const colors: Record<string, string> = {
      white: "bg-white",
      blue: "bg-blue-600",
      purple: "bg-purple-600",
      brown: "bg-amber-700",
      black: "bg-gray-900",
    };
    return colors[belt] || "bg-white";
  };

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <div className="px-6 pt-8 pb-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div 
              className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center cursor-pointer"
              onClick={() => setLocation("/profile")}
            >
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt="" className="w-full h-full rounded-full object-cover" />
              ) : (
                <span className="text-xl font-bold text-white">
                  {user?.name?.charAt(0) || "U"}
                </span>
              )}
            </div>
            <div>
              <p className="text-muted-foreground text-sm">Welcome back,</p>
              <h1 className="text-xl font-bold">{user?.name || "Athlete"}</h1>
            </div>
          </div>
          <div className="glass-card rounded-xl px-4 py-2 flex items-center gap-2">
            <Flame className="w-5 h-5 text-primary" />
            <span className="font-bold">{currentXp}</span>
            <span className="text-muted-foreground text-sm">XP</span>
          </div>
        </div>

        {/* XP Progress */}
        <motion.div 
          className="glass-card rounded-2xl p-4 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-primary" />
              <span className="font-semibold">Level Progress</span>
            </div>
            <span className="text-sm text-muted-foreground">{currentXp} / {nextLevelXp} XP</span>
          </div>
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full xp-bar-fill rounded-full"
              style={{ "--xp-progress": `${xpProgress}%` } as React.CSSProperties}
              initial={{ width: 0 }}
              animate={{ width: `${xpProgress}%` }}
              transition={{ duration: 1, delay: 0.3 }}
            />
          </div>
        </motion.div>

        {/* Belt Display */}
        <motion.div 
          className="glass-card rounded-2xl p-4 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm mb-1">Current Rank</p>
              <p className="font-bold text-lg capitalize">{user?.currentBelt || "White"} Belt</p>
            </div>
            <div className="flex items-center gap-1">
              <div className={`w-20 h-6 ${getBeltColor(user?.currentBelt || "white")} rounded-sm relative overflow-hidden`}>
                {/* Stripes */}
                <div className="absolute right-1 top-0 bottom-0 flex items-center gap-0.5">
                  {[...Array(user?.stripes || 0)].map((_, i) => (
                    <div key={i} className="w-1 h-4 bg-black/30" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Weekly Summary */}
        <motion.div 
          className="glass-card rounded-2xl p-4 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center justify-between mb-4">
            <span className="font-semibold">This Week</span>
            <span className="text-sm text-muted-foreground">
              {weeklyData.filter(Boolean).length} sessions
            </span>
          </div>
          <div className="flex justify-between">
            {DAYS.map((day, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <div 
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                    weeklyData[i] 
                      ? "bg-primary text-white glow-red" 
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {weeklyData[i] && <Star className="w-4 h-4" />}
                </div>
                <span className="text-xs text-muted-foreground">{day}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Missions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg">Missions for XP</h2>
            <Button variant="ghost" size="sm" className="text-primary">
              View All
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
          <div className="space-y-3">
            {SAMPLE_MISSIONS.map((mission, i) => (
              <motion.div
                key={mission.id}
                className="glass-card rounded-xl p-4"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.1 }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                      <Target className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold">{mission.title}</p>
                      <p className="text-sm text-muted-foreground">{mission.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary">+{mission.xp}</p>
                    <p className="text-xs text-muted-foreground">XP</p>
                  </div>
                </div>
                <Progress value={(mission.progress / mission.target) * 100} className="h-2" />
                <p className="text-xs text-muted-foreground mt-1 text-right">
                  {mission.progress} / {mission.target}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Discover Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8"
        >
          <h2 className="font-bold text-lg mb-4">Discover</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: BookOpen, label: "Techniques", path: "/techniques", color: "text-primary" },
              { icon: History, label: "Lessons", path: "/analytics", color: "text-secondary" },
              { icon: Trophy, label: "Sparring", path: "/analytics", color: "text-primary" },
              { icon: Users, label: "Refer Friend", path: "/profile", color: "text-secondary" },
            ].map((item, i) => (
              <motion.div
                key={item.label}
                className="glass-card rounded-xl p-4 cursor-pointer hover:border-primary transition-all"
                onClick={() => setLocation(item.path)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <item.icon className={`w-6 h-6 ${item.color} mb-2`} />
                <p className="font-semibold">{item.label}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bottom-nav-gradient pt-8 pb-6 px-6">
        <div className="glass-card rounded-2xl p-2 flex justify-around items-center max-w-md mx-auto">
          {[
            { icon: Home, label: "Home", path: "/dashboard" },
            { icon: Trophy, label: "Rankings", path: "/rankings" },
            { icon: Plus, label: "Log", path: "/log", isMain: true },
            { icon: BarChart3, label: "Analytics", path: "/analytics" },
            { icon: Heart, label: "Injuries", path: "/injuries" },
          ].map((item) => (
            <button
              key={item.label}
              onClick={() => setLocation(item.path)}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
                item.isMain 
                  ? "bg-primary text-white -mt-8 p-4 rounded-full glow-red" 
                  : item.path === "/dashboard"
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <item.icon className={item.isMain ? "w-7 h-7" : "w-5 h-5"} />
              {!item.isMain && <span className="text-xs">{item.label}</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
