import { ExternalBlob, Gender, Orientation } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PERSONALITY_TAGS } from "@/data/fakeMatches";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { useSavePersistentProfile } from "@/hooks/useQueries";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Mic,
  Sparkles,
  Upload,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";

const STEPS = ["Basic Info", "Personality", "Your Story", "Photo & Voice"];

interface FormState {
  name: string;
  age: string;
  gender: Gender | "";
  orientation: Orientation | "";
  tags: string[];
  question1: string;
  question2: string;
  question3: string;
  photoFile: File | null;
  photoPreview: string | null;
}

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const { identity } = useInternetIdentity();
  const { mutateAsync: saveProfile, isPending } = useSavePersistentProfile();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<FormState>({
    name: "",
    age: "",
    gender: "",
    orientation: "",
    tags: [],
    question1: "",
    question2: "",
    question3: "",
    photoFile: null,
    photoPreview: null,
  });

  const update = (field: keyof FormState, value: FormState[typeof field]) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const toggleTag = (tag: string) => {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter((t) => t !== tag)
        : prev.tags.length < 8
          ? [...prev.tags, tag]
          : prev.tags,
    }));
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    update("photoFile", file);
    const reader = new FileReader();
    reader.onload = (ev) => update("photoPreview", ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const canProceed = () => {
    if (step === 0)
      return form.name.trim() && form.age && form.gender && form.orientation;
    if (step === 1) return form.tags.length >= 3;
    if (step === 2)
      return (
        form.question1.trim() && form.question2.trim() && form.question3.trim()
      );
    return true;
  };

  const handleSubmit = async () => {
    if (!identity) return;
    try {
      let photoBlob = ExternalBlob.fromBytes(new Uint8Array(0));
      if (form.photoFile) {
        const arrayBuffer = await form.photoFile.arrayBuffer();
        photoBlob = ExternalBlob.fromBytes(new Uint8Array(arrayBuffer));
      }
      const voiceBlob = ExternalBlob.fromBytes(new Uint8Array(0));
      await saveProfile({
        id: BigInt(Date.now()),
        name: form.name.trim(),
        age: BigInt(Number.parseInt(form.age, 10)),
        gender: form.gender as Gender,
        orientation: form.orientation as Orientation,
        bio: `${form.tags.slice(0, 3).join(", ")} — ${form.question3.trim()}`,
        personalityTags: form.tags,
        questionAnswers: {
          question1: form.question1.trim(),
          question2: form.question2.trim(),
          question3: form.question3.trim(),
        },
        media: { photoVault: photoBlob, voiceIntro: voiceBlob },
        principal: identity.getPrincipal(),
      });
      toast.success("Profile created! Welcome to BlindSpark ✨");
    } catch (err) {
      toast.error("Something went wrong. Please try again.");
      console.error(err);
    }
  };

  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <Sparkles className="w-6 h-6 text-coral" />
          <span className="font-display font-bold text-2xl">
            <span className="text-foreground">Blind</span>
            <span className="text-coral">Spark</span>
          </span>
        </div>

        {/* Progress */}
        <div className="mb-8" data-ocid="onboarding.progress.panel">
          <div className="flex justify-between mb-2">
            {STEPS.map((s, i) => (
              <span
                key={s}
                className={`text-xs font-medium transition-colors ${
                  i <= step ? "text-coral" : "text-muted-foreground"
                }`}
              >
                {s}
              </span>
            ))}
          </div>
          <Progress value={progress} className="h-1.5" />
        </div>

        {/* Card */}
        <div className="card-surface p-8 relative overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {step === 0 && <StepBasic form={form} update={update} />}
              {step === 1 && (
                <StepTags tags={form.tags} toggleTag={toggleTag} />
              )}
              {step === 2 && <StepQuestions form={form} update={update} />}
              {step === 3 && (
                <StepMedia
                  form={form}
                  fileInputRef={fileInputRef}
                  handlePhotoChange={handlePhotoChange}
                />
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex justify-between mt-8">
            <Button
              variant="ghost"
              onClick={() => setStep((s) => s - 1)}
              disabled={step === 0}
              data-ocid="onboarding.back.button"
              className="gap-1"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </Button>
            {step < STEPS.length - 1 ? (
              <Button
                onClick={() => setStep((s) => s + 1)}
                disabled={!canProceed()}
                data-ocid="onboarding.next.button"
                className="pill bg-coral hover:bg-coral-light text-white border-0 gap-1"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={isPending}
                data-ocid="onboarding.submit.button"
                className="pill bg-coral hover:bg-coral-light text-white border-0 gap-1"
              >
                {isPending ? (
                  "Saving..."
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Start Sparking
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StepBasic({
  form,
  update,
}: {
  form: FormState;
  update: (f: keyof FormState, v: FormState[keyof FormState]) => void;
}) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-bold text-foreground mb-1">
          The basics
        </h2>
        <p className="text-sm text-muted-foreground">
          We keep it simple to start.
        </p>
      </div>
      <div className="space-y-4">
        <div>
          <Label htmlFor="name" className="text-sm font-medium mb-1.5 block">
            Your first name
          </Label>
          <Input
            id="name"
            placeholder="e.g. Jordan"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            data-ocid="onboarding.name.input"
            className="bg-secondary border-navy-border focus:border-coral"
            autoComplete="given-name"
          />
        </div>
        <div>
          <Label htmlFor="age" className="text-sm font-medium mb-1.5 block">
            Age
          </Label>
          <Input
            id="age"
            type="number"
            placeholder="e.g. 26"
            value={form.age}
            onChange={(e) => update("age", e.target.value)}
            data-ocid="onboarding.age.input"
            min="18"
            max="99"
            className="bg-secondary border-navy-border focus:border-coral"
          />
        </div>
        <div>
          <Label className="text-sm font-medium mb-1.5 block">Gender</Label>
          <Select
            value={form.gender}
            onValueChange={(v) => update("gender", v as Gender)}
          >
            <SelectTrigger
              data-ocid="onboarding.gender.select"
              className="bg-secondary border-navy-border"
            >
              <SelectValue placeholder="Select gender" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-navy-border">
              <SelectItem value={Gender.man}>Man</SelectItem>
              <SelectItem value={Gender.woman}>Woman</SelectItem>
              <SelectItem value={Gender.nonbinary}>Non-binary</SelectItem>
              <SelectItem value={Gender.notDisclosed}>
                Prefer not to say
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-sm font-medium mb-1.5 block">
            Orientation
          </Label>
          <Select
            value={form.orientation}
            onValueChange={(v) => update("orientation", v as Orientation)}
          >
            <SelectTrigger
              data-ocid="onboarding.orientation.select"
              className="bg-secondary border-navy-border"
            >
              <SelectValue placeholder="Select orientation" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-navy-border">
              <SelectItem value={Orientation.straight}>Straight</SelectItem>
              <SelectItem value={Orientation.gay}>Gay / Lesbian</SelectItem>
              <SelectItem value={Orientation.bisexual}>Bisexual</SelectItem>
              <SelectItem value={Orientation.asexual}>Asexual</SelectItem>
              <SelectItem value={Orientation.other}>Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}

function StepTags({
  tags,
  toggleTag,
}: {
  tags: string[];
  toggleTag: (t: string) => void;
}) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-bold text-foreground mb-1">
          Your personality
        </h2>
        <p className="text-sm text-muted-foreground">
          Pick up to 8 tags that feel most like you.
          <span className="text-coral ml-1">{tags.length}/8 selected</span>
        </p>
      </div>
      <div className="flex flex-wrap gap-2" data-ocid="onboarding.tags.panel">
        {PERSONALITY_TAGS.map((tag) => {
          const selected = tags.includes(tag);
          return (
            <button
              type="button"
              key={tag}
              onClick={() => toggleTag(tag)}
              data-ocid="onboarding.tag.toggle"
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                selected
                  ? "bg-coral text-white shadow-glow scale-105"
                  : "bg-secondary text-muted-foreground hover:bg-coral/10 hover:text-coral border border-navy-border"
              }`}
            >
              {selected && <Check className="w-3 h-3 inline mr-1" />}
              {tag}
            </button>
          );
        })}
      </div>
      {tags.length < 3 && (
        <p className="text-xs text-muted-foreground italic">
          Select at least 3 tags to continue.
        </p>
      )}
    </div>
  );
}

function StepQuestions({
  form,
  update,
}: {
  form: FormState;
  update: (f: keyof FormState, v: FormState[keyof FormState]) => void;
}) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-bold text-foreground mb-1">
          Your story
        </h2>
        <p className="text-sm text-muted-foreground">
          Three windows into who you are.
        </p>
      </div>
      <div className="space-y-4">
        <div>
          <Label className="text-sm font-medium mb-1.5 block">
            What's your ideal Sunday?
          </Label>
          <Textarea
            placeholder="Be specific. The details say everything."
            value={form.question1}
            onChange={(e) => update("question1", e.target.value)}
            data-ocid="onboarding.question1.textarea"
            rows={3}
            className="bg-secondary border-navy-border focus:border-coral resize-none"
          />
        </div>
        <div>
          <Label className="text-sm font-medium mb-1.5 block">
            What quality do you value most in a partner?
          </Label>
          <Textarea
            placeholder="Beyond the obvious answers..."
            value={form.question2}
            onChange={(e) => update("question2", e.target.value)}
            data-ocid="onboarding.question2.textarea"
            rows={3}
            className="bg-secondary border-navy-border focus:border-coral resize-none"
          />
        </div>
        <div>
          <Label className="text-sm font-medium mb-1.5 block">
            Describe yourself in 3 words
          </Label>
          <Input
            placeholder="e.g. Curious, loud, kind"
            value={form.question3}
            onChange={(e) => update("question3", e.target.value)}
            data-ocid="onboarding.question3.input"
            className="bg-secondary border-navy-border focus:border-coral"
          />
        </div>
      </div>
    </div>
  );
}

interface StepMediaProps {
  form: FormState;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  handlePhotoChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

function StepMedia({ form, fileInputRef, handlePhotoChange }: StepMediaProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-foreground mb-1">
          Your photo vault
        </h2>
        <p className="text-sm text-muted-foreground">
          Your photo stays hidden until your match earns the reveal. We verify
          you're real — that's it.
        </p>
      </div>

      {/* Photo Upload */}
      <div>
        <Label className="text-sm font-medium mb-2 block">
          Profile photo (vault) — optional
        </Label>
        <p className="text-xs text-muted-foreground mb-2">
          You can always add a photo later
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoChange}
          className="hidden"
          id="photo-upload"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          data-ocid="onboarding.photo.dropzone"
          className="w-full border-2 border-dashed border-navy-border rounded-2xl p-8 text-center cursor-pointer hover:border-coral/40 hover:bg-coral/5 transition-all duration-200 group"
        >
          {form.photoPreview ? (
            <div className="flex flex-col items-center gap-3">
              <img
                src={form.photoPreview}
                alt="Preview"
                className="w-20 h-20 rounded-full object-cover ring-2 ring-coral"
              />
              <p className="text-sm text-coral font-medium">
                Photo added to vault ✓
              </p>
              <p className="text-xs text-muted-foreground">Click to change</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-coral/10 flex items-center justify-center group-hover:bg-coral/20 transition-colors">
                <Upload className="w-5 h-5 text-coral" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  Upload your photo
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Stays locked until mutual reveal
                </p>
              </div>
            </div>
          )}
        </button>
        <Button
          variant="ghost"
          size="sm"
          data-ocid="onboarding.photo.upload_button"
          onClick={() => fileInputRef.current?.click()}
          className="mt-2 text-coral hover:text-coral-light w-full"
        >
          <Upload className="w-3.5 h-3.5 mr-1" />
          {form.photoFile ? "Change photo" : "Choose photo"}
        </Button>
      </div>

      {/* Voice Intro */}
      <div>
        <Label className="text-sm font-medium mb-2 block">
          Voice intro (optional)
        </Label>
        <div className="border border-navy-border rounded-2xl p-5 flex items-center gap-4">
          <button
            type="button"
            data-ocid="onboarding.voice.button"
            className="w-12 h-12 rounded-full bg-coral/10 flex items-center justify-center hover:bg-coral/20 transition-colors cursor-not-allowed"
            disabled
            title="Voice recording coming soon"
          >
            <Mic className="w-5 h-5 text-coral" />
          </button>
          <div>
            <p className="text-sm font-medium text-foreground">
              Record a 60-second intro
            </p>
            <p className="text-xs text-muted-foreground">
              Voice recording coming soon
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
