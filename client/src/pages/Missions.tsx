import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { 
  ChevronLeft, Target, Flame, Award, Star,
  Lock, CheckCircle, Clock, Zap
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Mission {
  id: number;
  title: string;
  description: string;
  category: "core" | "belt" | "specialist";
  xpReward: number;
  targetCount: number;
  currentCount: number;
  completed: boolean;
  icon: string;
}

const SAMPLE_MISSIONS: Mission[] = [
  // Core Missions
  { id: 1, title: "First Roll", description: "Complete your first sparring session", category: "core", xpReward: 100, targetCount: 1, currentCount: 1, completed: true, icon: "🥋" },
  { id: 2, title: "Weekly Warrior", description: "Train 3 times in one week", category: "core", xpReward: 200, targetCount: 3, currentCount: 2, completed: false, icon: "🔥" },
  { id: 3, title: "Consistency King", description: "Train 5 days in a row", category: "core", xpReward: 500, targetCount: 5, currentCount: 3, completed: false, icon: "👑" },
  { id: 4, title: "Technique Collector", description: "Learn 10 different techniques", category: "core", xpReward: 300, targetCount: 10, currentCount: 7, completed: false, icon: "📚" },
  
  // Belt Missions
  { id: 5, title: "White Belt Journey", description: "Complete 50 training sessions", category: "belt", xpReward: 1000, targetCount: 50, currentCount: 24, completed: false, icon: "⬜" },
  { id: 6, title: "Blue Belt Path", description: "Achieve 100 submissions", category: "belt", xpReward: 2000, targetCount: 100, currentCount: 45, completed: false, icon: "🔵" },
  { id: 7, title: "Purple Belt Quest", description: "Master 50 techniques", category: "belt", xpReward: 3000, targetCount: 50, currentCount: 12, completed: false, icon: "🟣" },
  
  // Specialist Missions
  { id: 8, title: "Submission Hunter", description: "Land 10 submissions in one week", category: "specialist", xpReward: 400, targetCount: 10, currentCount: 6, completed: false, icon: "🎯" },
  { id: 9, title: "Guard Master", description: "Execute 20 sweeps", category: "specialist", xpReward: 350, targetCount: 20, currentCount: 8, completed: false, icon: "🛡️" },
  { id: 10, title: "Escape Artist", description: "Escape 30 bad positions", category: "specialist", xpReward: 300, targetCount: 30, currentCount: 15, completed: false, icon: "🏃" },
];

export default function Missions() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("core");

  const coreMissions = SAMPLE_MISSIONS.filter(m => m.category === "core");
  const beltMissions = SAMPLE_MISSIONS.filter(m => m.category === "belt");
  const specialistMissions = SAMPLE_MISSIONS.filter(m => m.category === "specialist");

  const completedCount = SAMPLE_MISSIONS.filter(m => m.completed).length;
  const totalXpEarned = SAMPLE_MISSIONS.filter(m => m.completed).reduce((sum, m) => sum + m.xpReward, 0);

  const MissionCard = ({ mission }: { mission: Mission }) => {
    const progress = (mission.currentCount / mission.targetCount) * 100;
    
    return (
      <motion.div
        className={`glass-card rounded-xl p-4 ${mission.completed ? "border-green-500/50" : ""}`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ scale: 1.02 }}
      >
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${
            mission.completed ? "bg-green-500/20" : "bg-primary/20"
          }`}>
            {mission.completed ? <CheckCircle className="w-6 h-6 text-green-500" /> : mission.icon}
          </div>
          
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <h3 className={`font-semibold ${mission.completed ? "text-green-500" : ""}`}>
                {mission.title}
              </h3>
              <div className="flex items-center gap-1 text-primary">
                <Zap className="w-4 h-4" />
                <span className="text-sm font-bold">{mission.xpReward} XP</span>
              </div>
            </div>
            
            <p className="text-sm text-muted-foreground mb-3">{mission.description}</p>
            
            <div className="flex items-center gap-3">
              <Progress value={progress} className="flex-1 h-2" />
              <span className="text-sm font-medium">
                {mission.currentCount}/{mission.targetCount}
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen pb-8">
      {/* Header */}
      <div className="px-6 pt-8 pb-4">
        <div className="flex items-center gap-4 mb-6">
          <button 
            onClick={() => setLocation("/dashboard")}
            className="text-muted-foreground"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-bold">Missions</h1>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <motion.div
            className="glass-card rounded-xl p-4"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{completedCount}</p>
                <p className="text-sm text-muted-foreground">Completed</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="glass-card rounded-xl p-4"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalXpEarned.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">XP Earned</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full glass-card mb-6">
            <TabsTrigger 
              value="core" 
              className="flex-1 data-[state=active]:bg-primary data-[state=active]:text-white"
            >
              <Target className="w-4 h-4 mr-2" />
              Core
            </TabsTrigger>
            <TabsTrigger 
              value="belt" 
              className="flex-1 data-[state=active]:bg-primary data-[state=active]:text-white"
            >
              <Award className="w-4 h-4 mr-2" />
              Belt
            </TabsTrigger>
            <TabsTrigger 
              value="specialist" 
              className="flex-1 data-[state=active]:bg-primary data-[state=active]:text-white"
            >
              <Star className="w-4 h-4 mr-2" />
              Specialist
            </TabsTrigger>
          </TabsList>

          <TabsContent value="core" className="space-y-4">
            <p className="text-sm text-muted-foreground mb-4">
              Essential missions for every practitioner
            </p>
            {coreMissions.map((mission, i) => (
              <motion.div
                key={mission.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <MissionCard mission={mission} />
              </motion.div>
            ))}
          </TabsContent>

          <TabsContent value="belt" className="space-y-4">
            <p className="text-sm text-muted-foreground mb-4">
              Long-term goals aligned with belt progression
            </p>
            {beltMissions.map((mission, i) => (
              <motion.div
                key={mission.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <MissionCard mission={mission} />
              </motion.div>
            ))}
          </TabsContent>

          <TabsContent value="specialist" className="space-y-4">
            <p className="text-sm text-muted-foreground mb-4">
              Specialized challenges for specific skills
            </p>
            {specialistMissions.map((mission, i) => (
              <motion.div
                key={mission.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <MissionCard mission={mission} />
              </motion.div>
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
