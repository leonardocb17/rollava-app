import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Home, Trophy, Plus, BarChart3, Heart,
  PlusCircle, Calendar, TrendingDown, TrendingUp,
  AlertTriangle, CheckCircle, X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";

const BODY_PARTS = [
  "Neck", "Shoulder", "Elbow", "Wrist", "Hand/Fingers",
  "Ribs", "Lower Back", "Hip", "Knee", "Ankle", "Foot/Toes"
];

const INJURY_TYPES = [
  "Strain", "Sprain", "Bruise", "Dislocation", "Fracture",
  "Tendinitis", "Bursitis", "Tear", "Other"
];

const SEVERITY_LEVELS = [
  { value: "mild", label: "Mild", color: "text-yellow-500", bg: "bg-yellow-500/20" },
  { value: "moderate", label: "Moderate", color: "text-orange-500", bg: "bg-orange-500/20" },
  { value: "severe", label: "Severe", color: "text-red-500", bg: "bg-red-500/20" },
];

interface Injury {
  id: number;
  bodyPart: string;
  type: string;
  severity: string;
  occurredAt: string;
  isHealed: boolean;
  painLevel: number;
  notes: string;
}

const SAMPLE_INJURIES: Injury[] = [
  { id: 1, bodyPart: "Knee", type: "Strain", severity: "moderate", occurredAt: "2025-01-10", isHealed: false, painLevel: 4, notes: "Twisted during takedown" },
  { id: 2, bodyPart: "Shoulder", type: "Bruise", severity: "mild", occurredAt: "2025-01-08", isHealed: true, painLevel: 0, notes: "Impact from guard pass" },
];

export default function Injuries() {
  const [, setLocation] = useLocation();
  const [injuries, setInjuries] = useState<Injury[]>(SAMPLE_INJURIES);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedInjury, setSelectedInjury] = useState<Injury | null>(null);
  
  // New injury form
  const [newInjury, setNewInjury] = useState({
    bodyPart: "",
    type: "",
    severity: "mild",
    occurredAt: new Date().toISOString().split("T")[0],
    notes: "",
  });

  const activeInjuries = injuries.filter(i => !i.isHealed);
  const healedInjuries = injuries.filter(i => i.isHealed);

  const addInjury = () => {
    const injury: Injury = {
      id: Date.now(),
      ...newInjury,
      isHealed: false,
      painLevel: 5,
    };
    setInjuries(prev => [injury, ...prev]);
    setShowAddModal(false);
    setNewInjury({
      bodyPart: "",
      type: "",
      severity: "mild",
      occurredAt: new Date().toISOString().split("T")[0],
      notes: "",
    });
    toast.success("Injury logged");
  };

  const markAsHealed = (id: number) => {
    setInjuries(prev => prev.map(i => 
      i.id === id ? { ...i, isHealed: true, painLevel: 0 } : i
    ));
    toast.success("Marked as healed!");
  };

  const getSeverityStyle = (severity: string) => {
    const level = SEVERITY_LEVELS.find(l => l.value === severity);
    return level || SEVERITY_LEVELS[0];
  };

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <div className="px-6 pt-8 pb-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Injuries</h1>
          <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
            <DialogTrigger asChild>
              <Button className="bg-primary">
                <PlusCircle className="w-5 h-5 mr-2" />
                Log Injury
              </Button>
            </DialogTrigger>
            <DialogContent className="glass-card border-border/50">
              <DialogHeader>
                <DialogTitle>Log New Injury</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <Label>Body Part</Label>
                  <Select 
                    value={newInjury.bodyPart} 
                    onValueChange={(v) => setNewInjury(prev => ({ ...prev, bodyPart: v }))}
                  >
                    <SelectTrigger className="glass-input mt-1">
                      <SelectValue placeholder="Select body part" />
                    </SelectTrigger>
                    <SelectContent>
                      {BODY_PARTS.map(part => (
                        <SelectItem key={part} value={part}>{part}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Injury Type</Label>
                  <Select 
                    value={newInjury.type} 
                    onValueChange={(v) => setNewInjury(prev => ({ ...prev, type: v }))}
                  >
                    <SelectTrigger className="glass-input mt-1">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {INJURY_TYPES.map(type => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Severity</Label>
                  <div className="flex gap-2 mt-2">
                    {SEVERITY_LEVELS.map(level => (
                      <button
                        key={level.value}
                        onClick={() => setNewInjury(prev => ({ ...prev, severity: level.value }))}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                          newInjury.severity === level.value
                            ? `${level.bg} ${level.color} border-2 border-current`
                            : "glass-button"
                        }`}
                      >
                        {level.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>Date Occurred</Label>
                  <Input
                    type="date"
                    value={newInjury.occurredAt}
                    onChange={(e) => setNewInjury(prev => ({ ...prev, occurredAt: e.target.value }))}
                    className="glass-input mt-1"
                  />
                </div>

                <div>
                  <Label>Notes</Label>
                  <Textarea
                    value={newInjury.notes}
                    onChange={(e) => setNewInjury(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="How did it happen?"
                    className="glass-input mt-1"
                  />
                </div>

                <Button 
                  onClick={addInjury}
                  disabled={!newInjury.bodyPart || !newInjury.type}
                  className="w-full bg-primary"
                >
                  Save Injury
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Active Injuries */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            <h2 className="font-semibold">Active Injuries ({activeInjuries.length})</h2>
          </div>

          {activeInjuries.length === 0 ? (
            <div className="glass-card rounded-xl p-8 text-center">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <p className="text-muted-foreground">No active injuries. Keep training safe!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeInjuries.map((injury, i) => {
                const severity = getSeverityStyle(injury.severity);
                return (
                  <motion.div
                    key={injury.id}
                    className="glass-card rounded-xl p-4"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{injury.bodyPart}</h3>
                          <span className={`px-2 py-0.5 rounded-full text-xs ${severity.bg} ${severity.color}`}>
                            {severity.label}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{injury.type}</p>
                      </div>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        {new Date(injury.occurredAt).toLocaleDateString()}
                      </div>
                    </div>

                    {/* Pain Level */}
                    <div className="mb-3">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-muted-foreground">Pain Level</span>
                        <span className="font-medium">{injury.painLevel}/10</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${
                            injury.painLevel > 7 ? "bg-red-500" :
                            injury.painLevel > 4 ? "bg-orange-500" : "bg-yellow-500"
                          }`}
                          style={{ width: `${injury.painLevel * 10}%` }}
                        />
                      </div>
                    </div>

                    {injury.notes && (
                      <p className="text-sm text-muted-foreground mb-3">{injury.notes}</p>
                    )}

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 glass-button border-0"
                        onClick={() => toast.info("Daily log coming soon")}
                      >
                        <TrendingDown className="w-4 h-4 mr-1" />
                        Log Today
                      </Button>
                      <Button
                        size="sm"
                        className="flex-1 bg-green-600 hover:bg-green-700"
                        onClick={() => markAsHealed(injury.id)}
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Mark Healed
                      </Button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Healed Injuries */}
        {healedInjuries.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <h2 className="font-semibold">Healed ({healedInjuries.length})</h2>
            </div>

            <div className="space-y-2">
              {healedInjuries.map((injury, i) => (
                <motion.div
                  key={injury.id}
                  className="glass-card rounded-xl p-3 opacity-60"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.6 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <div>
                        <p className="font-medium">{injury.bodyPart} - {injury.type}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(injury.occurredAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Treatment Tips */}
        <motion.div
          className="glass-card rounded-xl p-4 mt-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="font-semibold mb-3">Recovery Tips</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              Rest the injured area and avoid aggravating movements
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              Apply ice for 15-20 minutes every 2-3 hours
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              Consult a professional for persistent pain
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              Gradually return to training when pain-free
            </li>
          </ul>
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
                  : item.path === "/injuries"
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
