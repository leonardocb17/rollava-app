import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ChevronLeft, Search, Filter, BookOpen, Target,
  ChevronRight, Star, Clock, TrendingUp, X
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface Technique {
  id: number;
  title: string;
  category: string;
  aliases: string[];
  timesLearned: number;
  lastPracticed: string | null;
  masteryProgress: number;
  timesAttempted: number;
  timesSucceeded: number;
  successRate: number;
}

const CATEGORIES = [
  "All", "Submissions", "Sweeps", "Guard Passes", "Takedowns", 
  "Escapes", "Positions", "Transitions"
];

const SAMPLE_TECHNIQUES: Technique[] = [
  { id: 1, title: "Armbar from Guard", category: "Submissions", aliases: ["Juji Gatame"], timesLearned: 5, lastPracticed: "2025-01-12", masteryProgress: 35, timesAttempted: 24, timesSucceeded: 18, successRate: 75 },
  { id: 2, title: "Triangle Choke", category: "Submissions", aliases: ["Sankaku Jime"], timesLearned: 4, lastPracticed: "2025-01-10", masteryProgress: 28, timesAttempted: 20, timesSucceeded: 12, successRate: 60 },
  { id: 3, title: "Scissor Sweep", category: "Sweeps", aliases: [], timesLearned: 3, lastPracticed: "2025-01-08", masteryProgress: 22, timesAttempted: 15, timesSucceeded: 10, successRate: 67 },
  { id: 4, title: "Toreando Pass", category: "Guard Passes", aliases: ["Bullfighter Pass"], timesLearned: 6, lastPracticed: "2025-01-13", masteryProgress: 40, timesAttempted: 30, timesSucceeded: 22, successRate: 73 },
  { id: 5, title: "Double Leg Takedown", category: "Takedowns", aliases: [], timesLearned: 2, lastPracticed: "2025-01-05", masteryProgress: 15, timesAttempted: 12, timesSucceeded: 6, successRate: 50 },
  { id: 6, title: "Hip Escape", category: "Escapes", aliases: ["Shrimp"], timesLearned: 8, lastPracticed: "2025-01-14", masteryProgress: 45, timesAttempted: 40, timesSucceeded: 35, successRate: 88 },
  { id: 7, title: "Rear Naked Choke", category: "Submissions", aliases: ["RNC", "Mata Leão"], timesLearned: 4, lastPracticed: "2025-01-11", masteryProgress: 30, timesAttempted: 18, timesSucceeded: 14, successRate: 78 },
  { id: 8, title: "Kimura", category: "Submissions", aliases: ["Double Wristlock"], timesLearned: 3, lastPracticed: "2025-01-09", masteryProgress: 25, timesAttempted: 16, timesSucceeded: 9, successRate: 56 },
];

export default function TechniqueDatabase() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedTechnique, setSelectedTechnique] = useState<Technique | null>(null);

  const totalTechniques = 447;
  const learnedTechniques = SAMPLE_TECHNIQUES.filter(t => t.timesLearned > 0).length;

  const filteredTechniques = SAMPLE_TECHNIQUES.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.aliases.some(a => a.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === "All" || t.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getMasteryColor = (progress: number) => {
    if (progress >= 40) return "text-green-500";
    if (progress >= 20) return "text-yellow-500";
    return "text-red-500";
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
          <h1 className="text-2xl font-bold">Techniques</h1>
        </div>

        {/* Progress Overview */}
        <motion.div
          className="glass-card rounded-xl p-4 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="font-semibold">Database Progress</p>
              <p className="text-sm text-muted-foreground">
                {learnedTechniques} of {totalTechniques} techniques learned
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-primary">
                {((learnedTechniques / totalTechniques) * 100).toFixed(1)}%
              </p>
            </div>
          </div>
          <Progress value={(learnedTechniques / totalTechniques) * 100} className="h-3" />
        </motion.div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search techniques..."
            className="glass-input pl-10"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          )}
        </div>

        {/* Category Filter */}
        <div className="flex gap-2 overflow-x-auto pb-4 -mx-6 px-6 mb-4">
          {CATEGORIES.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full text-sm whitespace-nowrap transition-all ${
                selectedCategory === category
                  ? "bg-primary text-white"
                  : "glass-button"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Techniques List */}
        <div className="space-y-3">
          {filteredTechniques.map((technique, i) => (
            <motion.div
              key={technique.id}
              className="glass-card rounded-xl p-4 cursor-pointer hover:border-primary transition-all"
              onClick={() => setSelectedTechnique(technique)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-semibold">{technique.title}</h3>
                  {technique.aliases.length > 0 && (
                    <p className="text-xs text-muted-foreground">
                      Also: {technique.aliases.join(", ")}
                    </p>
                  )}
                </div>
                <span className="px-2 py-1 rounded-full text-xs bg-muted">
                  {technique.category}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4 mt-3">
                <div>
                  <p className="text-xs text-muted-foreground">Mastery</p>
                  <p className={`font-bold ${getMasteryColor(technique.masteryProgress)}`}>
                    {technique.masteryProgress}/50
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Success</p>
                  <p className="font-bold text-primary">{technique.successRate}%</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Attempts</p>
                  <p className="font-bold">{technique.timesAttempted}</p>
                </div>
              </div>

              <div className="mt-3">
                <Progress value={technique.masteryProgress * 2} className="h-1.5" />
              </div>
            </motion.div>
          ))}
        </div>

        {filteredTechniques.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No techniques found</p>
          </div>
        )}
      </div>

      {/* Technique Detail Modal */}
      <Dialog open={!!selectedTechnique} onOpenChange={() => setSelectedTechnique(null)}>
        <DialogContent className="glass-card border-border/50 max-w-md">
          {selectedTechnique && (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl">{selectedTechnique.title}</DialogTitle>
                {selectedTechnique.aliases.length > 0 && (
                  <p className="text-sm text-muted-foreground">
                    Also known as: {selectedTechnique.aliases.join(", ")}
                  </p>
                )}
              </DialogHeader>

              <div className="space-y-6 mt-4">
                {/* Learning Progress */}
                <div className="glass-card rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-4">
                    <BookOpen className="w-5 h-5 text-primary" />
                    <span className="font-semibold">Learning Progress</span>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Times Learned</p>
                      <p className="text-xl font-bold">{selectedTechnique.timesLearned}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Last Practiced</p>
                      <p className="text-sm font-medium">
                        {selectedTechnique.lastPracticed 
                          ? new Date(selectedTechnique.lastPracticed).toLocaleDateString()
                          : "Never"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Mastery</p>
                      <p className={`text-xl font-bold ${getMasteryColor(selectedTechnique.masteryProgress)}`}>
                        {selectedTechnique.masteryProgress}/50
                      </p>
                    </div>
                  </div>
                  <Progress value={selectedTechnique.masteryProgress * 2} className="h-2 mt-3" />
                </div>

                {/* Sparring Progress */}
                <div className="glass-card rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-4">
                    <Target className="w-5 h-5 text-secondary" />
                    <span className="font-semibold">Sparring Progress</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Attempts</p>
                      <p className="text-xl font-bold">{selectedTechnique.timesAttempted}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Successes</p>
                      <p className="text-xl font-bold text-green-500">{selectedTechnique.timesSucceeded}</p>
                    </div>
                  </div>
                  <div className="mt-4 p-3 rounded-lg bg-primary/10 flex items-center justify-between">
                    <span className="text-sm">Success Rate</span>
                    <span className="text-2xl font-bold text-primary">{selectedTechnique.successRate}%</span>
                  </div>
                </div>

                {/* User Notes Placeholder */}
                <div className="glass-card rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Star className="w-5 h-5 text-yellow-500" />
                    <span className="font-semibold">Your Notes</span>
                  </div>
                  <p className="text-sm text-muted-foreground italic">
                    No notes yet. Add notes during your training sessions!
                  </p>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
