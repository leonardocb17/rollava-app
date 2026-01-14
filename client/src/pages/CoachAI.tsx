import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ChevronLeft, Send, Bot, User, Sparkles,
  Swords, BookOpen, Brain
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Streamdown } from "streamdown";

type Personality = "sensei" | "technical" | "british";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const PERSONALITIES = {
  sensei: {
    name: "Sensei Tanaka",
    subtitle: "80s Tough Love",
    icon: "🥋",
    color: "from-red-600 to-orange-600",
    description: "Old-school wisdom with tough love. Expects discipline and dedication.",
    greeting: "Ah, young warrior! Ready to train? Remember: *Pain is weakness leaving the body!* Now, tell me about your training. Don't hold back - I've seen it all since 1985!",
  },
  technical: {
    name: "Professor Silva",
    subtitle: "Technical Analyst",
    icon: "📊",
    color: "from-blue-600 to-cyan-600",
    description: "Data-driven analysis with precise technical breakdowns.",
    greeting: "Good to see you! I've been analyzing your recent training data. Let's break down your performance metrics and identify areas for optimization. What aspect of your game would you like to analyze today?",
  },
  british: {
    name: "Uncle Nigel",
    subtitle: "British Savage",
    icon: "🎩",
    color: "from-purple-600 to-pink-600",
    description: "Brutally honest with dry British wit. No sugar-coating.",
    greeting: "Right then, let's have a look at your training, shall we? I must warn you - I don't do participation trophies. If you've been slacking, I *will* tell you. Now, what's the damage?",
  },
};

export default function CoachAI() {
  const [, setLocation] = useLocation();
  const [personality, setPersonality] = useState<Personality | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const selectPersonality = (p: Personality) => {
    setPersonality(p);
    setMessages([{
      id: 1,
      role: "assistant",
      content: PERSONALITIES[p].greeting,
      timestamp: new Date(),
    }]);
  };

  const sendMessage = async () => {
    if (!input.trim() || !personality) return;

    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    // Simulate AI response (in production, this would call the LLM)
    setTimeout(() => {
      const responses: Record<Personality, string[]> = {
        sensei: [
          "Hmm, I see. In my dojo in the 80s, we would drill this technique 1000 times before moving on. Have you considered **more repetition**?",
          "Your spirit is strong, but your technique needs work. Remember: *A black belt is just a white belt who never gave up!*",
          "Back in my day, we didn't have fancy apps. We just trained until our gi was soaked with sweat! But I like your dedication.",
        ],
        technical: [
          "Based on your data, I notice a **23% success rate** on submissions from guard. Let's focus on improving your hip movement and grip control.",
          "Interesting. Your sweep-to-pass ratio is 1.3:1, which is above average. However, your takedown success rate could use improvement.",
          "I've analyzed your training patterns. You're most effective in the **first 3 minutes** of rolling. Let's work on your conditioning.",
        ],
        british: [
          "Oh dear, that's rather... *ambitious* of you, isn't it? Perhaps we should start with something you can actually execute?",
          "Right, so you've been training for how long and you still can't finish an armbar? Brilliant. Absolutely brilliant.",
          "Well, at least you're consistent - consistently mediocre. But don't worry, we'll sort you out. Eventually.",
        ],
      };

      const randomResponse = responses[personality][Math.floor(Math.random() * responses[personality].length)];
      
      setMessages(prev => [...prev, {
        id: Date.now(),
        role: "assistant",
        content: randomResponse,
        timestamp: new Date(),
      }]);
      setIsTyping(false);
    }, 1500);
  };

  if (!personality) {
    return (
      <div className="min-h-screen pb-8">
        <div className="px-6 pt-8 pb-4">
          <div className="flex items-center gap-4 mb-8">
            <button 
              onClick={() => setLocation("/dashboard")}
              className="text-muted-foreground"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <h1 className="text-2xl font-bold">AI Coach</h1>
          </div>

          <div className="text-center mb-8">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-secondary mx-auto mb-4 flex items-center justify-center">
              <Brain className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-xl font-bold mb-2">Choose Your Coach</h2>
            <p className="text-muted-foreground">
              Select a personality to guide your training journey
            </p>
          </div>

          <div className="space-y-4">
            {(Object.keys(PERSONALITIES) as Personality[]).map((p, i) => {
              const coach = PERSONALITIES[p];
              return (
                <motion.button
                  key={p}
                  onClick={() => selectPersonality(p)}
                  className="w-full glass-card rounded-xl p-4 text-left hover:border-primary transition-all"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${coach.color} flex items-center justify-center text-2xl`}>
                      {coach.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold">{coach.name}</h3>
                      <p className="text-sm text-primary">{coach.subtitle}</p>
                      <p className="text-sm text-muted-foreground mt-1">{coach.description}</p>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const currentCoach = PERSONALITIES[personality];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <div className="px-6 pt-8 pb-4 border-b border-border/50">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setPersonality(null)}
            className="text-muted-foreground"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${currentCoach.color} flex items-center justify-center text-lg`}>
            {currentCoach.icon}
          </div>
          <div>
            <h1 className="font-bold">{currentCoach.name}</h1>
            <p className="text-sm text-muted-foreground">{currentCoach.subtitle}</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        <AnimatePresence>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : ""}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                message.role === "user" 
                  ? "bg-primary" 
                  : `bg-gradient-to-br ${currentCoach.color}`
              }`}>
                {message.role === "user" ? (
                  <User className="w-4 h-4 text-white" />
                ) : (
                  <span className="text-sm">{currentCoach.icon}</span>
                )}
              </div>
              <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                message.role === "user"
                  ? "bg-primary text-white rounded-tr-none"
                  : "glass-card rounded-tl-none"
              }`}>
                {message.role === "assistant" ? (
                  <Streamdown>{message.content}</Streamdown>
                ) : (
                  <p>{message.content}</p>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isTyping && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-3"
          >
            <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${currentCoach.color} flex items-center justify-center`}>
              <span className="text-sm">{currentCoach.icon}</span>
            </div>
            <div className="glass-card rounded-2xl rounded-tl-none px-4 py-3">
              <div className="flex gap-1">
                <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions */}
      <div className="px-6 py-2 flex gap-2 overflow-x-auto">
        {[
          { icon: Swords, label: "Analyze last roll" },
          { icon: BookOpen, label: "Review techniques" },
          { icon: Sparkles, label: "Weekly summary" },
        ].map((action, i) => (
          <button
            key={i}
            onClick={() => setInput(action.label)}
            className="glass-button px-3 py-2 rounded-full text-sm flex items-center gap-2 whitespace-nowrap"
          >
            <action.icon className="w-4 h-4" />
            {action.label}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="px-6 py-4 border-t border-border/50">
        <div className="flex gap-3">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Ask your coach..."
            className="glass-input"
          />
          <Button
            onClick={sendMessage}
            disabled={!input.trim() || isTyping}
            className="bg-primary"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
