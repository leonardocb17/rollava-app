import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { 
  ChevronLeft, Camera, Award, Flame, Clock, Calendar,
  Trophy, LogOut, Trash2, Share2, Settings, ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

interface Achievement {
  id: number;
  title: string;
  description: string;
  unlockedAt: string;
  icon: string;
}

const SAMPLE_ACHIEVEMENTS: Achievement[] = [
  { id: 1, title: "First Roll", description: "Complete your first sparring session", unlockedAt: "2025-01-05", icon: "🥋" },
  { id: 2, title: "Consistency", description: "Train 3 days in a row", unlockedAt: "2025-01-08", icon: "🔥" },
  { id: 3, title: "Submission Hunter", description: "Land 10 submissions", unlockedAt: "2025-01-12", icon: "🎯" },
];

export default function Profile() {
  const [, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const [currentMonth] = useState(new Date().getMonth());
  const [currentYear] = useState(new Date().getFullYear());

  // Sample training calendar data
  const trainingDays = [3, 5, 7, 10, 12, 14, 17, 19, 21, 24];
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();

  const getBeltColor = (belt: string) => {
    const colors: Record<string, string> = {
      white: "bg-white text-black",
      blue: "bg-blue-600",
      purple: "bg-purple-600",
      brown: "bg-amber-700",
      black: "bg-gray-900",
    };
    return colors[belt] || "bg-white text-black";
  };

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  const handleDeleteAccount = () => {
    toast.error("Account deletion requires confirmation via email");
  };

  return (
    <div className="min-h-screen pb-8">
      {/* Header */}
      <div className="px-6 pt-8 pb-4">
        <div className="flex items-center justify-between mb-6">
          <button 
            onClick={() => setLocation("/dashboard")}
            className="flex items-center gap-2 text-muted-foreground"
          >
            <ChevronLeft className="w-5 h-5" />
            Back
          </button>
          <button className="text-muted-foreground">
            <Settings className="w-5 h-5" />
          </button>
        </div>

        {/* Profile Header */}
        <motion.div
          className="flex flex-col items-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="relative mb-4">
            <Avatar className="w-24 h-24 border-4 border-primary">
              <AvatarImage src={user?.avatarUrl || undefined} />
              <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-3xl text-white">
                {user?.name?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
            <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary flex items-center justify-center">
              <Camera className="w-4 h-4 text-white" />
            </button>
          </div>
          <h1 className="text-2xl font-bold">{user?.name || "Athlete"}</h1>
          <p className="text-muted-foreground">{user?.email}</p>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          {[
            { 
              icon: Award, 
              label: "BJJ Rank", 
              value: user?.currentBelt || "White", 
              sub: `${user?.stripes || 0} stripes`,
              color: getBeltColor(user?.currentBelt || "white")
            },
            { 
              icon: Flame, 
              label: "App Rank", 
              value: `${user?.totalXp || 0}`, 
              sub: "Total XP",
              color: "bg-primary"
            },
            { 
              icon: Calendar, 
              label: "Sessions", 
              value: `${user?.totalSessions || 0}`, 
              sub: "Total logged",
              color: "bg-secondary"
            },
            { 
              icon: Clock, 
              label: "Hours", 
              value: `${user?.totalHours?.toFixed(1) || 0}`, 
              sub: "On the mats",
              color: "bg-green-600"
            },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              className="glass-card rounded-xl p-4"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
            >
              <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center mb-3`}>
                <stat.icon className="w-5 h-5 text-white" />
              </div>
              <p className="text-2xl font-bold capitalize">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.sub}</p>
            </motion.div>
          ))}
        </div>

        {/* Training Calendar */}
        <motion.div
          className="glass-card rounded-xl p-4 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Training Calendar</h3>
            <span className="text-sm text-muted-foreground">
              {MONTHS[currentMonth]} {currentYear}
            </span>
          </div>

          {/* Days of week */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {["S", "M", "T", "W", "T", "F", "S"].map((day, i) => (
              <div key={i} className="text-center text-xs text-muted-foreground py-1">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-1">
            {/* Empty cells for days before month starts */}
            {[...Array(firstDayOfMonth)].map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square" />
            ))}
            
            {/* Days of month */}
            {[...Array(daysInMonth)].map((_, i) => {
              const day = i + 1;
              const isTrained = trainingDays.includes(day);
              const isToday = day === new Date().getDate() && 
                currentMonth === new Date().getMonth() &&
                currentYear === new Date().getFullYear();
              
              return (
                <div
                  key={day}
                  className={`aspect-square rounded-lg flex items-center justify-center text-sm transition-all ${
                    isTrained 
                      ? "bg-primary text-white" 
                      : isToday
                        ? "border-2 border-primary"
                        : "bg-muted/30"
                  }`}
                >
                  {day}
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/50">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-primary" />
                <span className="text-sm text-muted-foreground">Training</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-muted" />
                <span className="text-sm text-muted-foreground">Rest</span>
              </div>
            </div>
            <p className="text-sm">
              <span className="font-bold text-primary">{trainingDays.length}</span>
              <span className="text-muted-foreground"> days this month</span>
            </p>
          </div>
        </motion.div>

        {/* Achievements */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Achievements</h3>
            <button className="text-primary text-sm flex items-center gap-1">
              View All
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            {SAMPLE_ACHIEVEMENTS.map((achievement, i) => (
              <motion.div
                key={achievement.id}
                className="glass-card rounded-xl p-4 flex items-center gap-4"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + i * 0.1 }}
              >
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center text-2xl">
                  {achievement.icon}
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{achievement.title}</p>
                  <p className="text-sm text-muted-foreground">{achievement.description}</p>
                </div>
                <p className="text-xs text-muted-foreground">
                  {new Date(achievement.unlockedAt).toLocaleDateString()}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Refer a Friend */}
        <motion.div
          className="glass-card rounded-xl p-4 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center">
              <Share2 className="w-6 h-6 text-secondary" />
            </div>
            <div className="flex-1">
              <p className="font-semibold">Refer a Friend</p>
              <p className="text-sm text-muted-foreground">Earn 500 XP for each referral</p>
            </div>
            <Button size="sm" className="bg-secondary">
              Share
            </Button>
          </div>
        </motion.div>

        {/* Account Actions */}
        <div className="space-y-3">
          <Button
            variant="outline"
            className="w-full h-12 glass-button border-0 justify-start"
            onClick={handleLogout}
          >
            <LogOut className="w-5 h-5 mr-3" />
            Sign Out
          </Button>

          <Button
            variant="outline"
            className="w-full h-12 glass-button border-0 justify-start text-red-500 hover:text-red-400"
            onClick={handleDeleteAccount}
          >
            <Trash2 className="w-5 h-5 mr-3" />
            Delete Account
          </Button>
        </div>
      </div>
    </div>
  );
}
