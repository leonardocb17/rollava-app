import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ChevronLeft, User, School, Award, Swords, Shirt, Brain } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

const AGE_RANGES = [
  "18 under", "18-24", "25-29", "30-34", "35-39", 
  "40-44", "45-49", "50-54", "55-59", "60+"
];

const TRAINING_TIME = [
  { value: "less_6_months", label: "Less than 6 months" },
  { value: "6_12_months", label: "6-12 months" },
  { value: "1_2_years", label: "1-2 years" },
  { value: "2_5_years", label: "2-5 years" },
  { value: "5_plus_years", label: "5+ years" },
  { value: "10_plus_years", label: "10+ years" },
];

const ADULT_BELTS = ["White", "Blue", "Purple", "Brown", "Black"];
const JUVENILE_BELTS = ["White", "Grey", "Yellow", "Orange", "Green"];

const STRIPES = ["No stripe", "1st", "2nd", "3rd", "4th"];

const FREQUENCY = [
  { value: "1_2", label: "1-2 times/week" },
  { value: "3_4", label: "3-4 times/week" },
  { value: "5_plus", label: "5+ times/week" },
];

const COMPETITION = [
  { value: "often", label: "Yes, often" },
  { value: "sometimes", label: "Sometimes" },
  { value: "want_to", label: "Not yet, but I want to" },
  { value: "not_for_me", label: "Not for me" },
];

const COACH_PERSONALITIES = [
  { 
    value: "sensei", 
    label: "80s Tough Love Sensei",
    description: "Johnny Lawrence style - Cobra Kai vibes"
  },
  { 
    value: "technical", 
    label: "Technical Master",
    description: "John Danaher style - Pure technique focus"
  },
  { 
    value: "british", 
    label: "British Savage Uncle",
    description: "Brutal honesty with a dash of hope"
  },
];

interface OnboardingData {
  name: string;
  ageRange: string;
  sex: string;
  weight: string;
  weightUnit: string;
  schoolName: string;
  schoolAddress: string;
  trainingTime: string;
  belt: string;
  stripes: string;
  frequency: string;
  competition: string;
  modality: string;
  coachPersonality: string;
  weeklyReview: boolean;
}

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [data, setData] = useState<OnboardingData>({
    name: user?.name || "",
    ageRange: "",
    sex: "",
    weight: "",
    weightUnit: "kg",
    schoolName: "",
    schoolAddress: "",
    trainingTime: "",
    belt: "",
    stripes: "No stripe",
    frequency: "",
    competition: "",
    modality: "both",
    coachPersonality: "technical",
    weeklyReview: true,
  });
  const [isLoading, setIsLoading] = useState(false);

  const totalSteps = 6;
  const isJuvenile = data.ageRange === "18 under";
  const belts = isJuvenile ? JUVENILE_BELTS : ADULT_BELTS;

  const updateData = (field: keyof OnboardingData, value: string | boolean) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const nextStep = () => {
    if (step < totalSteps) setStep(step + 1);
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const completeOnboarding = async () => {
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    setLocation("/dashboard");
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                <User className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Personal Info</h2>
                <p className="text-muted-foreground text-sm">Tell us about yourself</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={data.name}
                  onChange={(e) => updateData("name", e.target.value)}
                  placeholder="Your name"
                  className="glass-input mt-2"
                />
              </div>

              <div>
                <Label>Age Range</Label>
                <Select value={data.ageRange} onValueChange={(v) => updateData("ageRange", v)}>
                  <SelectTrigger className="glass-input mt-2">
                    <SelectValue placeholder="Select age range" />
                  </SelectTrigger>
                  <SelectContent>
                    {AGE_RANGES.map(age => (
                      <SelectItem key={age} value={age}>{age}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Sex</Label>
                <RadioGroup
                  value={data.sex}
                  onValueChange={(v) => updateData("sex", v)}
                  className="flex gap-4 mt-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="male" id="male" />
                    <Label htmlFor="male">Male</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="female" id="female" />
                    <Label htmlFor="female">Female</Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <Label htmlFor="weight">Weight</Label>
                  <Input
                    id="weight"
                    type="number"
                    value={data.weight}
                    onChange={(e) => updateData("weight", e.target.value)}
                    placeholder="Weight"
                    className="glass-input mt-2"
                  />
                </div>
                <div className="w-24">
                  <Label>Unit</Label>
                  <Select value={data.weightUnit} onValueChange={(v) => updateData("weightUnit", v)}>
                    <SelectTrigger className="glass-input mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="kg">kg</SelectItem>
                      <SelectItem value="lbs">lbs</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center">
                <School className="w-6 h-6 text-secondary" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Your School</h2>
                <p className="text-muted-foreground text-sm">Where do you train?</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="schoolName">School Name</Label>
                <Input
                  id="schoolName"
                  value={data.schoolName}
                  onChange={(e) => updateData("schoolName", e.target.value)}
                  placeholder="e.g., Gracie Barra"
                  className="glass-input mt-2"
                />
              </div>

              <div>
                <Label htmlFor="schoolAddress">Address (optional)</Label>
                <Input
                  id="schoolAddress"
                  value={data.schoolAddress}
                  onChange={(e) => updateData("schoolAddress", e.target.value)}
                  placeholder="City, Country"
                  className="glass-input mt-2"
                />
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                <Award className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold">BJJ History</h2>
                <p className="text-muted-foreground text-sm">Your journey so far</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label>Training Time</Label>
                <Select value={data.trainingTime} onValueChange={(v) => updateData("trainingTime", v)}>
                  <SelectTrigger className="glass-input mt-2">
                    <SelectValue placeholder="How long have you trained?" />
                  </SelectTrigger>
                  <SelectContent>
                    {TRAINING_TIME.map(t => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Current Belt</Label>
                <Select value={data.belt} onValueChange={(v) => updateData("belt", v)}>
                  <SelectTrigger className="glass-input mt-2">
                    <SelectValue placeholder="Select your belt" />
                  </SelectTrigger>
                  <SelectContent>
                    {belts.map(belt => (
                      <SelectItem key={belt} value={belt.toLowerCase()}>{belt}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Stripes</Label>
                <Select value={data.stripes} onValueChange={(v) => updateData("stripes", v)}>
                  <SelectTrigger className="glass-input mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STRIPES.map(s => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Weekly Frequency</Label>
                <Select value={data.frequency} onValueChange={(v) => updateData("frequency", v)}>
                  <SelectTrigger className="glass-input mt-2">
                    <SelectValue placeholder="How often do you train?" />
                  </SelectTrigger>
                  <SelectContent>
                    {FREQUENCY.map(f => (
                      <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center">
                <Swords className="w-6 h-6 text-secondary" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Competition</h2>
                <p className="text-muted-foreground text-sm">Do you compete?</p>
              </div>
            </div>

            <div className="space-y-4">
              <RadioGroup
                value={data.competition}
                onValueChange={(v) => updateData("competition", v)}
                className="space-y-3"
              >
                {COMPETITION.map(c => (
                  <div 
                    key={c.value}
                    className={`glass-card rounded-xl p-4 cursor-pointer transition-all ${
                      data.competition === c.value ? "border-primary glow-red" : ""
                    }`}
                    onClick={() => updateData("competition", c.value)}
                  >
                    <div className="flex items-center space-x-3">
                      <RadioGroupItem value={c.value} id={c.value} />
                      <Label htmlFor={c.value} className="cursor-pointer">{c.label}</Label>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                <Shirt className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Modality</h2>
                <p className="text-muted-foreground text-sm">What do you train?</p>
              </div>
            </div>

            <RadioGroup
              value={data.modality}
              onValueChange={(v) => updateData("modality", v)}
              className="space-y-3"
            >
              {[
                { value: "gi", label: "Gi", desc: "Traditional kimono training" },
                { value: "nogi", label: "No-Gi", desc: "Submission grappling" },
                { value: "both", label: "Both", desc: "I train everything!" },
              ].map(m => (
                <div 
                  key={m.value}
                  className={`glass-card rounded-xl p-4 cursor-pointer transition-all ${
                    data.modality === m.value ? "border-primary glow-red" : ""
                  }`}
                  onClick={() => updateData("modality", m.value)}
                >
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value={m.value} id={m.value} />
                    <div>
                      <Label htmlFor={m.value} className="cursor-pointer font-semibold">{m.label}</Label>
                      <p className="text-muted-foreground text-sm">{m.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </RadioGroup>
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center">
                <Brain className="w-6 h-6 text-secondary" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Your AI Coach</h2>
                <p className="text-muted-foreground text-sm">Choose your coaching style</p>
              </div>
            </div>

            <RadioGroup
              value={data.coachPersonality}
              onValueChange={(v) => updateData("coachPersonality", v)}
              className="space-y-3"
            >
              {COACH_PERSONALITIES.map(c => (
                <div 
                  key={c.value}
                  className={`glass-card rounded-xl p-4 cursor-pointer transition-all ${
                    data.coachPersonality === c.value ? "border-primary glow-red" : ""
                  }`}
                  onClick={() => updateData("coachPersonality", c.value)}
                >
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value={c.value} id={c.value} />
                    <div>
                      <Label htmlFor={c.value} className="cursor-pointer font-semibold">{c.label}</Label>
                      <p className="text-muted-foreground text-sm">{c.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </RadioGroup>

            <div className="glass-card rounded-xl p-4 mt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">Weekly Coach Review</p>
                  <p className="text-muted-foreground text-sm">Get weekly insights and tips</p>
                </div>
                <Button
                  variant={data.weeklyReview ? "default" : "outline"}
                  size="sm"
                  onClick={() => updateData("weeklyReview", !data.weeklyReview)}
                >
                  {data.weeklyReview ? "Enabled" : "Disabled"}
                </Button>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col px-6 py-8">
      {/* Progress bar */}
      <div className="mb-8">
        <div className="flex justify-between text-sm text-muted-foreground mb-2">
          <span>Step {step} of {totalSteps}</span>
          <span>{Math.round((step / totalSteps) * 100)}%</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-primary"
            initial={{ width: 0 }}
            animate={{ width: `${(step / totalSteps) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <div className="flex gap-4 mt-8">
        {step > 1 && (
          <Button
            variant="outline"
            onClick={prevStep}
            className="flex-1 h-14 glass-button border-0"
          >
            <ChevronLeft className="w-5 h-5 mr-2" />
            Back
          </Button>
        )}
        
        {step < totalSteps ? (
          <Button
            onClick={nextStep}
            className="flex-1 h-14 bg-primary hover:bg-primary/90"
          >
            Continue
            <ChevronRight className="w-5 h-5 ml-2" />
          </Button>
        ) : (
          <Button
            onClick={completeOnboarding}
            disabled={isLoading}
            className="flex-1 h-14 bg-primary hover:bg-primary/90 glow-red"
          >
            {isLoading ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                Start Training
                <ChevronRight className="w-5 h-5 ml-2" />
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
