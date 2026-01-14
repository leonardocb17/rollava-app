import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { 
  Home, Trophy, Plus, BarChart3, Heart,
  BookOpen, Swords, Users, Target, TrendingUp,
  ChevronRight
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";

// Hexagonal chart component
const HexagonChart = ({ data }: { data: { label: string; value: number; color: string }[] }) => {
  const size = 120;
  const center = size / 2;
  const maxRadius = size / 2 - 10;

  const getPoint = (index: number, value: number) => {
    const angle = (Math.PI * 2 * index) / 6 - Math.PI / 2;
    const radius = (value / 100) * maxRadius;
    return {
      x: center + radius * Math.cos(angle),
      y: center + radius * Math.sin(angle),
    };
  };

  const points = data.map((d, i) => getPoint(i, d.value));
  const pathD = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ") + " Z";

  // Background hexagon
  const bgPoints = data.map((_, i) => getPoint(i, 100));
  const bgPathD = bgPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ") + " Z";

  return (
    <div className="relative">
      <svg width={size} height={size} className="mx-auto">
        {/* Background */}
        <path d={bgPathD} fill="none" stroke="var(--border)" strokeWidth="1" opacity="0.3" />
        {[20, 40, 60, 80].map(level => {
          const levelPoints = data.map((_, i) => getPoint(i, level));
          const levelPath = levelPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ") + " Z";
          return <path key={level} d={levelPath} fill="none" stroke="var(--border)" strokeWidth="0.5" opacity="0.2" />;
        })}
        
        {/* Data */}
        <motion.path
          d={pathD}
          fill="url(#hexGradient)"
          fillOpacity="0.3"
          stroke="url(#hexGradient)"
          strokeWidth="2"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        />
        
        {/* Points */}
        {points.map((p, i) => (
          <motion.circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="4"
            fill={data[i].color}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 * i }}
          />
        ))}
        
        <defs>
          <linearGradient id="hexGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--primary)" />
            <stop offset="100%" stopColor="var(--secondary)" />
          </linearGradient>
        </defs>
      </svg>
      
      {/* Labels */}
      <div className="absolute inset-0">
        {data.map((d, i) => {
          const angle = (Math.PI * 2 * i) / 6 - Math.PI / 2;
          const labelRadius = maxRadius + 25;
          const x = center + labelRadius * Math.cos(angle);
          const y = center + labelRadius * Math.sin(angle);
          return (
            <div
              key={i}
              className="absolute text-xs text-center"
              style={{
                left: x,
                top: y,
                transform: "translate(-50%, -50%)",
                width: "60px",
              }}
            >
              <p className="font-semibold" style={{ color: d.color }}>{d.value}%</p>
              <p className="text-muted-foreground text-[10px]">{d.label}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const TECHNIQUE_DATA = [
  { label: "Subs", value: 75, color: "#ef4444" },
  { label: "Sweeps", value: 60, color: "#3b82f6" },
  { label: "Dom Pos", value: 85, color: "#22c55e" },
  { label: "Escapes", value: 45, color: "#f59e0b" },
  { label: "Takedowns", value: 30, color: "#8b5cf6" },
  { label: "Passes", value: 55, color: "#ec4899" },
];

export default function Analytics() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("overview");

  // Sample data
  const techniquesLearned = 47;
  const totalTechniques = 447;
  const techniqueProgress = (techniquesLearned / totalTechniques) * 100;

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <div className="px-6 pt-8 pb-4">
        <h1 className="text-2xl font-bold mb-6">Analytics</h1>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full glass-card mb-6">
            <TabsTrigger value="overview" className="flex-1 data-[state=active]:bg-primary data-[state=active]:text-white">
              Overview
            </TabsTrigger>
            <TabsTrigger value="sparring" className="flex-1 data-[state=active]:bg-primary data-[state=active]:text-white">
              Sparring
            </TabsTrigger>
            <TabsTrigger value="partners" className="flex-1 data-[state=active]:bg-primary data-[state=active]:text-white">
              Partners
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: BookOpen, label: "Lessons", value: "24", trend: "+3 this week" },
                { icon: Swords, label: "Rolls", value: "156", trend: "+12 this week" },
                { icon: Target, label: "Submissions", value: "89", trend: "57% success" },
                { icon: TrendingUp, label: "Hours", value: "48", trend: "+6 this month" },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  className="glass-card rounded-xl p-4"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <stat.icon className="w-5 h-5 text-primary mb-2" />
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-xs text-green-500 mt-1">{stat.trend}</p>
                </motion.div>
              ))}
            </div>

            {/* Technique Success */}
            <motion.div
              className="glass-card rounded-xl p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <h3 className="font-bold mb-6 text-center">Technique Success Rate</h3>
              <div className="h-48 flex items-center justify-center">
                <HexagonChart data={TECHNIQUE_DATA} />
              </div>
            </motion.div>

            {/* Technique Database Progress */}
            <motion.div
              className="glass-card rounded-xl p-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="font-semibold">Technique Database</p>
                  <p className="text-sm text-muted-foreground">
                    {techniquesLearned} of {totalTechniques} learned
                  </p>
                </div>
                <button 
                  onClick={() => setLocation("/techniques")}
                  className="text-primary flex items-center gap-1"
                >
                  View All
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <Progress value={techniqueProgress} className="h-3" />
              <p className="text-right text-sm text-muted-foreground mt-2">
                {techniqueProgress.toFixed(1)}% complete
              </p>
            </motion.div>
          </TabsContent>

          {/* Sparring Tab */}
          <TabsContent value="sparring" className="space-y-4">
            <div className="glass-card rounded-xl p-4">
              <h3 className="font-semibold mb-4">Recent Performance</h3>
              <div className="space-y-4">
                {[
                  { date: "Today", wins: 3, losses: 1, draws: 2 },
                  { date: "Yesterday", wins: 2, losses: 2, draws: 1 },
                  { date: "Mon, Jan 13", wins: 4, losses: 0, draws: 1 },
                ].map((session, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                    <span className="text-muted-foreground">{session.date}</span>
                    <div className="flex gap-4 text-sm">
                      <span className="text-green-500">{session.wins}W</span>
                      <span className="text-red-500">{session.losses}L</span>
                      <span className="text-muted-foreground">{session.draws}D</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-xl p-4">
              <h3 className="font-semibold mb-4">Submission Breakdown</h3>
              <div className="space-y-3">
                {[
                  { name: "Armbar", count: 24, percentage: 27 },
                  { name: "Triangle", count: 18, percentage: 20 },
                  { name: "RNC", count: 15, percentage: 17 },
                  { name: "Guillotine", count: 12, percentage: 13 },
                  { name: "Kimura", count: 10, percentage: 11 },
                ].map((sub, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1">
                      <span>{sub.name}</span>
                      <span className="text-muted-foreground">{sub.count} ({sub.percentage}%)</span>
                    </div>
                    <Progress value={sub.percentage} className="h-2" />
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Partners Tab */}
          <TabsContent value="partners" className="space-y-4">
            <div className="glass-card rounded-xl p-4">
              <h3 className="font-semibold mb-4">Training Partners</h3>
              <div className="space-y-3">
                {[
                  { name: "Marcus Silva", rolls: 45, record: "23-15-7", belt: "purple" },
                  { name: "João Santos", rolls: 38, record: "18-12-8", belt: "brown" },
                  { name: "Pedro Oliveira", rolls: 32, record: "20-8-4", belt: "blue" },
                  { name: "Lucas Ferreira", rolls: 28, record: "15-10-3", belt: "white" },
                ].map((partner, i) => (
                  <motion.div
                    key={i}
                    className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/30 transition-colors"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      partner.belt === "purple" ? "bg-purple-600" :
                      partner.belt === "brown" ? "bg-amber-700" :
                      partner.belt === "blue" ? "bg-blue-600" : "bg-gray-200"
                    }`}>
                      <span className="text-white font-bold">{partner.name.charAt(0)}</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold">{partner.name}</p>
                      <p className="text-sm text-muted-foreground">{partner.rolls} rolls</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{partner.record}</p>
                      <p className="text-xs text-muted-foreground">W-L-D</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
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
                  : item.path === "/analytics"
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
