import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { 
  Home, Trophy, Plus, BarChart3, Heart,
  Crown, Medal, Award, Flame, TrendingUp
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface RankingUser {
  id: number;
  name: string;
  avatar?: string;
  xp: number;
  belt: string;
  metric: number;
}

const SAMPLE_RANKINGS: RankingUser[] = [
  { id: 1, name: "Marcus Silva", xp: 5420, belt: "purple", metric: 45 },
  { id: 2, name: "João Santos", xp: 4890, belt: "brown", metric: 42 },
  { id: 3, name: "Pedro Oliveira", xp: 4650, belt: "blue", metric: 38 },
  { id: 4, name: "Lucas Ferreira", xp: 4200, belt: "purple", metric: 35 },
  { id: 5, name: "Rafael Costa", xp: 3980, belt: "blue", metric: 32 },
  { id: 6, name: "Bruno Almeida", xp: 3750, belt: "white", metric: 28 },
  { id: 7, name: "Carlos Lima", xp: 3500, belt: "blue", metric: 25 },
  { id: 8, name: "Diego Souza", xp: 3200, belt: "white", metric: 22 },
];

const TIME_FILTERS = ["This Week", "This Month", "All Time"];
const METRIC_FILTERS = ["Total XP", "Subs/Roll", "Submissions", "Sweeps"];

export default function Rankings() {
  const [, setLocation] = useLocation();
  const [timeFilter, setTimeFilter] = useState("This Week");
  const [metricFilter, setMetricFilter] = useState("Total XP");

  const top3 = SAMPLE_RANKINGS.slice(0, 3);
  const rest = SAMPLE_RANKINGS.slice(3);

  const getBeltColor = (belt: string) => {
    const colors: Record<string, string> = {
      white: "border-white",
      blue: "border-blue-500",
      purple: "border-purple-500",
      brown: "border-amber-700",
      black: "border-gray-800",
    };
    return colors[belt] || "border-white";
  };

  const getMetricValue = (user: RankingUser) => {
    if (metricFilter === "Total XP") return `${user.xp.toLocaleString()} XP`;
    if (metricFilter === "Subs/Roll") return `${(user.metric / 10).toFixed(1)}`;
    return user.metric.toString();
  };

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <div className="px-6 pt-8 pb-4">
        <h1 className="text-2xl font-bold mb-6">Rankings</h1>

        {/* Time Filter */}
        <Tabs value={timeFilter} onValueChange={setTimeFilter} className="mb-4">
          <TabsList className="w-full glass-card">
            {TIME_FILTERS.map(filter => (
              <TabsTrigger 
                key={filter} 
                value={filter}
                className="flex-1 data-[state=active]:bg-primary data-[state=active]:text-white"
              >
                {filter}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {/* Metric Filter */}
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-6 px-6">
          {METRIC_FILTERS.map(filter => (
            <button
              key={filter}
              onClick={() => setMetricFilter(filter)}
              className={`px-4 py-2 rounded-full text-sm whitespace-nowrap transition-all ${
                metricFilter === filter
                  ? "bg-primary text-white"
                  : "glass-button"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Podium */}
      <div className="px-6 mb-8">
        <div className="flex items-end justify-center gap-4">
          {/* 2nd Place */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col items-center"
          >
            <div className={`w-16 h-16 rounded-full border-4 ${getBeltColor(top3[1]?.belt)} overflow-hidden mb-2`}>
              <Avatar className="w-full h-full">
                <AvatarImage src={top3[1]?.avatar} />
                <AvatarFallback className="bg-secondary text-white text-lg">
                  {top3[1]?.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
            </div>
            <Medal className="w-6 h-6 text-gray-400 mb-1" />
            <p className="font-semibold text-sm text-center">{top3[1]?.name.split(" ")[0]}</p>
            <p className="text-xs text-muted-foreground">{getMetricValue(top3[1])}</p>
            <div className="w-20 h-20 glass-card rounded-t-xl mt-2 flex items-center justify-center">
              <span className="text-2xl font-bold text-muted-foreground">2</span>
            </div>
          </motion.div>

          {/* 1st Place */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-col items-center -mt-8"
          >
            <div className={`w-20 h-20 rounded-full border-4 ${getBeltColor(top3[0]?.belt)} overflow-hidden mb-2 glow-red`}>
              <Avatar className="w-full h-full">
                <AvatarImage src={top3[0]?.avatar} />
                <AvatarFallback className="bg-primary text-white text-xl">
                  {top3[0]?.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
            </div>
            <Crown className="w-8 h-8 text-yellow-500 mb-1" />
            <p className="font-bold text-center">{top3[0]?.name.split(" ")[0]}</p>
            <p className="text-sm text-primary font-semibold">{getMetricValue(top3[0])}</p>
            <div className="w-24 h-28 bg-gradient-to-t from-primary/30 to-primary/10 rounded-t-xl mt-2 flex items-center justify-center border border-primary/30">
              <span className="text-3xl font-bold text-primary">1</span>
            </div>
          </motion.div>

          {/* 3rd Place */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col items-center"
          >
            <div className={`w-14 h-14 rounded-full border-4 ${getBeltColor(top3[2]?.belt)} overflow-hidden mb-2`}>
              <Avatar className="w-full h-full">
                <AvatarImage src={top3[2]?.avatar} />
                <AvatarFallback className="bg-amber-600 text-white">
                  {top3[2]?.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
            </div>
            <Award className="w-5 h-5 text-amber-600 mb-1" />
            <p className="font-semibold text-sm text-center">{top3[2]?.name.split(" ")[0]}</p>
            <p className="text-xs text-muted-foreground">{getMetricValue(top3[2])}</p>
            <div className="w-18 h-16 glass-card rounded-t-xl mt-2 flex items-center justify-center">
              <span className="text-xl font-bold text-muted-foreground">3</span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Rest of Rankings */}
      <div className="px-6">
        <div className="space-y-3">
          {rest.map((user, i) => (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + i * 0.05 }}
              className="glass-card rounded-xl p-4 flex items-center gap-4"
            >
              <span className="w-8 text-center font-bold text-muted-foreground">
                {i + 4}
              </span>
              <div className={`w-12 h-12 rounded-full border-2 ${getBeltColor(user.belt)} overflow-hidden`}>
                <Avatar className="w-full h-full">
                  <AvatarImage src={user.avatar} />
                  <AvatarFallback className="bg-muted text-foreground">
                    {user.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
              </div>
              <div className="flex-1">
                <p className="font-semibold">{user.name}</p>
                <p className="text-sm text-muted-foreground capitalize">{user.belt} Belt</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-primary">{getMetricValue(user)}</p>
                <div className="flex items-center gap-1 text-xs text-green-500">
                  <TrendingUp className="w-3 h-3" />
                  <span>+{Math.floor(Math.random() * 100)}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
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
                  : item.path === "/rankings"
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
