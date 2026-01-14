import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Home, Trophy, Plus, BarChart3, Heart,
  Mic, MicOff, ChevronDown, ChevronUp, Clock,
  Save, X, Search, Timer, Users, Swords
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

const BELTS = ["White", "Blue", "Purple", "Brown", "Black"];

interface Counter {
  submissions: number;
  sweeps: number;
  passes: number;
  takedowns: number;
  escapes: number;
  dominantPositions: number;
}

export default function TrainingLog() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("lesson");
  const [isRecording, setIsRecording] = useState(false);
  const [sessionExpanded, setSessionExpanded] = useState(true);
  
  // Session info
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().split("T")[0]);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [modality, setModality] = useState("gi");
  
  // Lesson
  const [techniqueSearch, setTechniqueSearch] = useState("");
  const [lessonNotes, setLessonNotes] = useState("");
  const [goldenTips, setGoldenTips] = useState("");
  
  // Sparring
  const [rollDuration, setRollDuration] = useState(5);
  const [partnerName, setPartnerName] = useState("");
  const [partnerBelt, setPartnerBelt] = useState("");
  const [myCounters, setMyCounters] = useState<Counter>({
    submissions: 0, sweeps: 0, passes: 0, takedowns: 0, escapes: 0, dominantPositions: 0
  });
  const [theirCounters, setTheirCounters] = useState<Counter>({
    submissions: 0, sweeps: 0, passes: 0, takedowns: 0, escapes: 0, dominantPositions: 0
  });
  const [rolls, setRolls] = useState<any[]>([]);

  const toggleRecording = () => {
    if (!isRecording) {
      setIsRecording(true);
      toast.info("Recording started...");
    } else {
      setIsRecording(false);
      toast.success("Recording saved!");
    }
  };

  const updateCounter = (
    type: "my" | "their",
    field: keyof Counter,
    delta: number
  ) => {
    if (type === "my") {
      setMyCounters(prev => ({
        ...prev,
        [field]: Math.max(0, prev[field] + delta)
      }));
    } else {
      setTheirCounters(prev => ({
        ...prev,
        [field]: Math.max(0, prev[field] + delta)
      }));
    }
  };

  const saveRoll = () => {
    const roll = {
      id: Date.now(),
      duration: rollDuration,
      partner: partnerName || "Anonymous",
      belt: partnerBelt,
      my: { ...myCounters },
      their: { ...theirCounters }
    };
    setRolls(prev => [...prev, roll]);
    
    // Reset
    setPartnerName("");
    setPartnerBelt("");
    setMyCounters({ submissions: 0, sweeps: 0, passes: 0, takedowns: 0, escapes: 0, dominantPositions: 0 });
    setTheirCounters({ submissions: 0, sweeps: 0, passes: 0, takedowns: 0, escapes: 0, dominantPositions: 0 });
    
    toast.success("Roll saved!");
  };

  const finishSession = () => {
    toast.success("Session logged! Analyzing...");
    setTimeout(() => setLocation("/dashboard"), 1500);
  };

  const CounterRow = ({ 
    label, 
    field, 
    myValue, 
    theirValue 
  }: { 
    label: string; 
    field: keyof Counter; 
    myValue: number; 
    theirValue: number;
  }) => (
    <div className="flex items-center justify-between py-2 border-b border-border/50">
      <button
        onClick={() => updateCounter("my", field, -1)}
        className="w-8 h-8 rounded-full glass-button flex items-center justify-center text-lg"
      >
        -
      </button>
      <span className="w-8 text-center font-bold text-primary">{myValue}</span>
      <span className="flex-1 text-center text-sm">{label}</span>
      <span className="w-8 text-center font-bold text-secondary">{theirValue}</span>
      <button
        onClick={() => updateCounter("their", field, 1)}
        className="w-8 h-8 rounded-full glass-button flex items-center justify-center text-lg"
      >
        +
      </button>
    </div>
  );

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <div className="px-6 pt-8 pb-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Log Training</h1>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation("/dashboard")}
          >
            <X className="w-6 h-6" />
          </Button>
        </div>

        {/* Session Info */}
        <motion.div 
          className="glass-card rounded-xl overflow-hidden mb-6"
          layout
        >
          <button
            onClick={() => setSessionExpanded(!sessionExpanded)}
            className="w-full p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-primary" />
              <span className="font-semibold">Session Info</span>
            </div>
            {sessionExpanded ? (
              <ChevronUp className="w-5 h-5" />
            ) : (
              <ChevronDown className="w-5 h-5" />
            )}
          </button>
          
          <AnimatePresence>
            {sessionExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="px-4 pb-4 space-y-4"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Date</Label>
                    <Input
                      type="date"
                      value={sessionDate}
                      onChange={(e) => setSessionDate(e.target.value)}
                      className="glass-input mt-1"
                    />
                  </div>
                  <div>
                    <Label>Modality</Label>
                    <Select value={modality} onValueChange={setModality}>
                      <SelectTrigger className="glass-input mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gi">Gi</SelectItem>
                        <SelectItem value="nogi">No-Gi</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Start Time</Label>
                    <Input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="glass-input mt-1"
                    />
                  </div>
                  <div>
                    <Label>End Time</Label>
                    <Input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="glass-input mt-1"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full glass-card mb-6">
            <TabsTrigger value="lesson" className="flex-1 data-[state=active]:bg-primary data-[state=active]:text-white">
              Lesson
            </TabsTrigger>
            <TabsTrigger value="sparring" className="flex-1 data-[state=active]:bg-primary data-[state=active]:text-white">
              Sparring
            </TabsTrigger>
          </TabsList>

          {/* Lesson Tab */}
          <TabsContent value="lesson" className="space-y-4">
            {/* Voice Input */}
            <div className="glass-card rounded-xl p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="font-semibold">Voice Input</p>
                  <p className="text-sm text-muted-foreground">Describe what you learned</p>
                </div>
                <Button
                  onClick={toggleRecording}
                  className={`rounded-full w-14 h-14 ${
                    isRecording ? "bg-red-500 animate-pulse" : "bg-primary"
                  }`}
                >
                  {isRecording ? (
                    <MicOff className="w-6 h-6" />
                  ) : (
                    <Mic className="w-6 h-6" />
                  )}
                </Button>
              </div>
              {isRecording && (
                <div className="flex items-center gap-2 text-red-500">
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-sm">Recording...</span>
                </div>
              )}
            </div>

            {/* Manual Input */}
            <div className="glass-card rounded-xl p-4 space-y-4">
              <div>
                <Label>Search Technique</Label>
                <div className="relative mt-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    value={techniqueSearch}
                    onChange={(e) => setTechniqueSearch(e.target.value)}
                    placeholder="e.g., Armbar from guard"
                    className="glass-input pl-10"
                  />
                </div>
              </div>

              <div>
                <Label>General Notes</Label>
                <Textarea
                  value={lessonNotes}
                  onChange={(e) => setLessonNotes(e.target.value)}
                  placeholder="What did you learn today?"
                  className="glass-input mt-1 min-h-[100px]"
                />
              </div>

              <div>
                <Label>Golden Tips & Concepts</Label>
                <Textarea
                  value={goldenTips}
                  onChange={(e) => setGoldenTips(e.target.value)}
                  placeholder="Key details to remember..."
                  className="glass-input mt-1 min-h-[80px]"
                />
              </div>
            </div>
          </TabsContent>

          {/* Sparring Tab */}
          <TabsContent value="sparring" className="space-y-4">
            {/* Voice Input */}
            <div className="glass-card rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">Voice Log</p>
                  <p className="text-sm text-muted-foreground">Describe your rolls</p>
                </div>
                <Button
                  onClick={toggleRecording}
                  className={`rounded-full w-12 h-12 ${
                    isRecording ? "bg-red-500 animate-pulse" : "bg-primary"
                  }`}
                >
                  {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </Button>
              </div>
            </div>

            {/* Roll Duration */}
            <div className="glass-card rounded-xl p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Timer className="w-5 h-5 text-primary" />
                  <span className="font-semibold">Roll Duration</span>
                </div>
                <span className="text-lg font-bold">{rollDuration} min</span>
              </div>
              <input
                type="range"
                min="1"
                max="15"
                value={rollDuration}
                onChange={(e) => setRollDuration(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>

            {/* Partner Info */}
            <div className="glass-card rounded-xl p-4 space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-5 h-5 text-secondary" />
                <span className="font-semibold">Partner</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Name (optional)</Label>
                  <Input
                    value={partnerName}
                    onChange={(e) => setPartnerName(e.target.value)}
                    placeholder="Partner name"
                    className="glass-input mt-1"
                  />
                </div>
                <div>
                  <Label>Belt</Label>
                  <Select value={partnerBelt} onValueChange={setPartnerBelt}>
                    <SelectTrigger className="glass-input mt-1">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      {BELTS.map(belt => (
                        <SelectItem key={belt} value={belt.toLowerCase()}>{belt}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Counters */}
            <div className="glass-card rounded-xl p-4">
              <div className="flex items-center gap-2 mb-4">
                <Swords className="w-5 h-5 text-primary" />
                <span className="font-semibold">Score</span>
              </div>
              
              <div className="flex justify-between text-sm font-semibold mb-2 px-10">
                <span className="text-primary">By Me</span>
                <span className="text-secondary">Against Me</span>
              </div>

              <CounterRow label="Submissions" field="submissions" myValue={myCounters.submissions} theirValue={theirCounters.submissions} />
              <CounterRow label="Sweeps" field="sweeps" myValue={myCounters.sweeps} theirValue={theirCounters.sweeps} />
              <CounterRow label="Passes" field="passes" myValue={myCounters.passes} theirValue={theirCounters.passes} />
              <CounterRow label="Takedowns" field="takedowns" myValue={myCounters.takedowns} theirValue={theirCounters.takedowns} />
              <CounterRow label="Escapes" field="escapes" myValue={myCounters.escapes} theirValue={theirCounters.escapes} />
              <CounterRow label="Dominant Pos" field="dominantPositions" myValue={myCounters.dominantPositions} theirValue={theirCounters.dominantPositions} />
            </div>

            <Button onClick={saveRoll} className="w-full h-12 glass-button border-primary">
              <Save className="w-5 h-5 mr-2" />
              Save Roll
            </Button>

            {/* Saved Rolls */}
            {rolls.length > 0 && (
              <div className="space-y-2">
                <p className="font-semibold">Saved Rolls ({rolls.length})</p>
                {rolls.map((roll, i) => (
                  <div key={roll.id} className="glass-card rounded-lg p-3 flex items-center justify-between">
                    <div>
                      <p className="font-medium">Roll #{i + 1} - {roll.partner}</p>
                      <p className="text-sm text-muted-foreground">{roll.duration} min • {roll.belt || "Unknown"} belt</p>
                    </div>
                    <div className="text-right">
                      <p className="text-primary font-bold">{roll.my.submissions} subs</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Finish Button */}
        <Button 
          onClick={finishSession}
          className="w-full h-14 mt-6 bg-primary hover:bg-primary/90 glow-red"
        >
          Finish & Analyze Session
        </Button>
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
                  : item.path === "/log"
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
