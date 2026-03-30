import { AbstractAvatar } from "@/components/AbstractAvatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FAKE_MATCHES, type FakeMatch, ICE_BREAKERS } from "@/data/fakeMatches";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { useCallerPersistentProfile } from "@/hooks/useQueries";
import {
  ChevronLeft,
  Compass,
  Eye,
  EyeOff,
  Heart,
  LogOut,
  MessageSquare,
  Send,
  Sparkles,
  User,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

type Tab = "discover" | "matches" | "profile";

interface ChatMessage {
  id: string;
  content: string;
  from: "user" | "match";
  timestamp: number;
}

interface MatchState {
  matchId: string;
  status: "chatting" | "reveal_requested" | "revealed";
  lastMessage: string;
  messageCount: number;
  userRequestedReveal: boolean;
  matchRequestedReveal: boolean;
}

const REVEAL_THRESHOLD = 50;
const MATCH_REPLY_DELAY = 1200;

const MATCH_REPLIES: Record<string, string[]> = {
  match_emma: [
    "That's such a good question 😊",
    "Honestly I hadn't thought about it that way before...",
    "Tell me more about what you mean!",
    "Okay that's actually hilarious",
    "You seem really interesting",
    "I love that answer",
    "Same honestly, same.",
  ],
  match_james: [
    "Hmm. I need a moment to actually think about that.",
    "That's a surprisingly deep take",
    "I've been asking myself the same thing lately",
    "You read a lot, don't you?",
    "I appreciate the thoughtfulness there",
    "Okay I wasn't expecting that answer",
    "Tell me everything.",
  ],
  match_sofia: [
    "OMG yes!!! 🔥",
    "Okay I'm obsessed with this conversation already",
    "Wait we need to talk about this more",
    "That's literally so valid",
    "Okay stop, I feel seen",
    "I was literally just thinking about this",
    "You're different, I like it ✨",
  ],
  match_liam: [
    "100%. No notes.",
    "Okay that's actually a solid perspective",
    "Ha — fair point",
    "I respect that",
    "Bold take, I'm here for it",
    "Okay now I'm curious about you",
    "Good answer. No really, good answer.",
  ],
  match_zara: [
    "Oh that's so good I might steal it",
    "Yes! Finally someone who gets it",
    "Okay but first — have you eaten today?",
    "That's giving main character energy",
    "I feel like we'd get along very well",
    "Okay I laughed out loud at that",
    "More. Tell me more.",
  ],
};

function getStoredMatches(): MatchState[] {
  try {
    const raw = localStorage.getItem("blindspark_matches");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveStoredMatches(matches: MatchState[]) {
  localStorage.setItem("blindspark_matches", JSON.stringify(matches));
}

function getStoredMessages(matchId: string): ChatMessage[] {
  try {
    const raw = localStorage.getItem(`blindspark_chat_${matchId}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveStoredMessages(matchId: string, messages: ChatMessage[]) {
  localStorage.setItem(`blindspark_chat_${matchId}`, JSON.stringify(messages));
}

function getSeenToday(): string[] {
  try {
    const key = `blindspark_seen_${new Date().toDateString()}`;
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function addSeenToday(id: string) {
  const key = `blindspark_seen_${new Date().toDateString()}`;
  const seen = getSeenToday();
  if (!seen.includes(id)) {
    localStorage.setItem(key, JSON.stringify([...seen, id]));
  }
}

function calcCompatibility(userTags: string[], matchTags: string[]): number {
  const shared = userTags.filter((t) => matchTags.includes(t)).length;
  const total = new Set([...userTags, ...matchTags]).size;
  return total === 0 ? 55 : Math.max(40, Math.round((shared / total) * 100));
}

export default function MainApp() {
  const [tab, setTab] = useState<Tab>("discover");
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [revealMatchId, setRevealMatchId] = useState<string | null>(null);
  const [matches, setMatches] = useState<MatchState[]>(getStoredMatches);
  const { data: profile } = useCallerPersistentProfile();
  const { clear } = useInternetIdentity();

  const seenToday = getSeenToday();
  const likedIds = matches.map((m) => m.matchId);
  const passedIds: string[] = JSON.parse(
    localStorage.getItem("blindspark_passed") || "[]",
  );

  const sparkStack = FAKE_MATCHES.filter(
    (m) =>
      !likedIds.includes(m.id) &&
      !passedIds.includes(m.id) &&
      !seenToday.includes(m.id),
  ).slice(0, 7);

  const userTags = profile?.personalityTags ?? [];

  const handleLike = (match: FakeMatch) => {
    addSeenToday(match.id);
    const compat = calcCompatibility(userTags, match.tags);
    const newMatch: MatchState = {
      matchId: match.id,
      status: "chatting",
      lastMessage: "You matched! Say hello 👋",
      messageCount: 0,
      userRequestedReveal: false,
      matchRequestedReveal: false,
    };
    const updated = [...matches, newMatch];
    setMatches(updated);
    saveStoredMatches(updated);
    toast.success(`It's a match with ${match.name}! (${compat}% spark)`, {
      icon: "✨",
    });
    setTab("matches");
  };

  const handlePass = (match: FakeMatch) => {
    addSeenToday(match.id);
    const passed = JSON.parse(
      localStorage.getItem("blindspark_passed") || "[]",
    );
    localStorage.setItem(
      "blindspark_passed",
      JSON.stringify([...passed, match.id]),
    );
    toast("Passed.", { description: "Maybe next time." });
  };

  const updateMatch = (matchId: string, update: Partial<MatchState>) => {
    setMatches((prev) => {
      const updated = prev.map((m) =>
        m.matchId === matchId ? { ...m, ...update } : m,
      );
      saveStoredMatches(updated);
      return updated;
    });
  };

  const handleRevealRequest = (matchId: string) => {
    const matchData = FAKE_MATCHES.find((m) => m.id === matchId);
    const matchState = matches.find((m) => m.matchId === matchId);
    if (!matchState || !matchData) return;

    const bothRevealed = matchState.matchRequestedReveal;
    if (bothRevealed) {
      updateMatch(matchId, { status: "revealed", userRequestedReveal: true });
      setRevealMatchId(matchId);
    } else {
      updateMatch(matchId, {
        userRequestedReveal: true,
        status: "reveal_requested",
      });
      toast(`Reveal requested! Waiting for ${matchData.name}...`, {
        icon: "👁️",
      });
      // Simulate match accepting after short delay
      setTimeout(() => {
        updateMatch(matchId, {
          matchRequestedReveal: true,
          status: "revealed",
        });
        setRevealMatchId(matchId);
      }, 2500);
    }
  };

  if (revealMatchId) {
    const matchData = FAKE_MATCHES.find((m) => m.id === revealMatchId)!;
    return (
      <RevealCeremony
        match={matchData}
        onClose={() => {
          setRevealMatchId(null);
          setActiveChatId(revealMatchId);
        }}
      />
    );
  }

  if (activeChatId) {
    const matchData = FAKE_MATCHES.find((m) => m.id === activeChatId)!;
    const matchState = matches.find((m) => m.matchId === activeChatId)!;
    return (
      <ChatView
        match={matchData}
        matchState={matchState}
        userTags={userTags}
        onBack={() => setActiveChatId(null)}
        onRevealRequest={() => handleRevealRequest(activeChatId)}
        onUpdateMatch={(update) => updateMatch(activeChatId, update)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header
        className="sticky top-0 z-50 border-b border-navy-border h-14 flex items-center px-4"
        style={{
          background: "oklch(0.14 0.030 258 / 0.98)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-coral" />
          <span className="font-display font-bold">
            <span className="text-foreground">Blind</span>
            <span className="text-coral">Spark</span>
          </span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Badge
            variant="outline"
            className="text-xs border-coral/30 text-coral hidden sm:flex"
          >
            Free Plan
          </Badge>
          <Button
            variant="ghost"
            size="sm"
            onClick={clear}
            data-ocid="app.logout.button"
            className="text-muted-foreground hover:text-foreground gap-1.5"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Sign out</span>
          </Button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {tab === "discover" && (
            <motion.div
              key="discover"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="h-full"
            >
              <DiscoverTab
                matches={sparkStack}
                userTags={userTags}
                onLike={handleLike}
                onPass={handlePass}
              />
            </motion.div>
          )}
          {tab === "matches" && (
            <motion.div
              key="matches"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <MatchesTab
                matchStates={matches}
                userTags={userTags}
                onOpenChat={setActiveChatId}
              />
            </motion.div>
          )}
          {tab === "profile" && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <ProfileTab profile={profile ?? null} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Nav */}
      <nav
        className="sticky bottom-0 border-t border-navy-border flex"
        style={{ background: "oklch(0.14 0.030 258)" }}
        data-ocid="app.bottom_nav.panel"
      >
        {(
          [
            { id: "discover" as Tab, icon: Compass, label: "Discover" },
            {
              id: "matches" as Tab,
              icon: MessageSquare,
              label: "Matches",
              count: matches.length,
            },
            { id: "profile" as Tab, icon: User, label: "Profile" },
          ] as {
            id: Tab;
            icon: typeof Compass;
            label: string;
            count?: number;
          }[]
        ).map(({ id, icon: Icon, label, count }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            data-ocid={`app.nav.${id}.tab`}
            type="button"
            className={`flex-1 flex flex-col items-center justify-center py-3 gap-1 transition-colors ${
              tab === id
                ? "text-coral"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <div className="relative">
              <Icon className="w-5 h-5" />
              {count !== undefined && count > 0 && (
                <span className="absolute -top-1 -right-1.5 w-4 h-4 rounded-full bg-coral text-white text-xs flex items-center justify-center font-bold">
                  {count}
                </span>
              )}
            </div>
            <span className="text-xs font-medium">{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

// ─── Discover Tab ─────────────────────────────────────────────────────────────

function DiscoverTab({
  matches,
  userTags,
  onLike,
  onPass,
}: {
  matches: FakeMatch[];
  userTags: string[];
  onLike: (m: FakeMatch) => void;
  onPass: (m: FakeMatch) => void;
}) {
  const [current, setCurrent] = useState(0);

  const handleLike = () => {
    if (current >= matches.length) return;
    onLike(matches[current]);
    setCurrent((c) => c + 1);
  };

  const handlePass = () => {
    if (current >= matches.length) return;
    onPass(matches[current]);
    setCurrent((c) => c + 1);
  };

  if (matches.length === 0 || current >= matches.length) {
    return (
      <div
        className="flex flex-col items-center justify-center h-full py-24 px-6 text-center"
        data-ocid="discover.empty_state"
      >
        <Sparkles className="w-12 h-12 text-coral mb-4 opacity-50" />
        <h3 className="font-display text-xl font-bold text-foreground mb-2">
          All caught up!
        </h3>
        <p className="text-muted-foreground text-sm">
          Your Spark Stack refreshes daily. Check back tomorrow for new matches.
        </p>
      </div>
    );
  }

  const match = matches[current];
  const compat = calcCompatibility(userTags, match.tags);

  return (
    <div className="max-w-sm mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-muted-foreground">
          <span className="text-foreground font-medium">
            {matches.length - current}
          </span>{" "}
          in your Spark Stack
        </p>
        <Badge className="text-xs border-coral/30 text-coral bg-coral/10 border">
          Today's picks
        </Badge>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={match.id}
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: -20 }}
          transition={{ duration: 0.3 }}
          className="card-surface overflow-hidden"
          data-ocid="discover.match.card"
        >
          {/* Avatar section */}
          <div
            className="h-52 flex items-center justify-center relative"
            style={{
              background: `linear-gradient(135deg, ${match.gradientFrom}, ${match.gradientTo})`,
            }}
          >
            <div
              className="absolute inset-0"
              style={{ background: "oklch(0 0 0 / 0.2)" }}
            />
            <div className="relative flex flex-col items-center gap-3">
              <AbstractAvatar
                name={match.name}
                tags={match.tags}
                size={80}
                gradientFrom={match.gradientFrom}
                gradientTo={match.gradientTo}
                gradientVia={match.gradientVia}
                className="ring-4 ring-white/20 rounded-full"
              />
              <div className="flex items-center gap-2 bg-black/30 rounded-full px-3 py-1">
                <EyeOff className="w-3 h-3 text-white/70" />
                <span className="text-xs text-white/70">Photo locked</span>
              </div>
            </div>
            <div
              className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-bold text-white"
              style={{ background: "oklch(0.62 0.22 18 / 0.9)" }}
            >
              {compat}% spark
            </div>
          </div>

          {/* Info section */}
          <div className="p-5">
            <div className="flex items-baseline gap-2 mb-1">
              <h3 className="font-display text-xl font-bold text-foreground">
                {match.name}
              </h3>
              <span className="text-muted-foreground text-sm">{match.age}</span>
            </div>
            <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
              {match.bio}
            </p>
            <div className="flex flex-wrap gap-1.5 mb-4">
              {match.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2.5 py-1 rounded-full bg-secondary border border-navy-border text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
            <div className="border-t border-navy-border pt-4">
              <p className="text-xs text-muted-foreground mb-1 font-medium">
                On their ideal Sunday:
              </p>
              <p className="text-sm text-foreground/80 italic line-clamp-2">
                "{match.question1Answer}"
              </p>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Action buttons */}
      <div className="flex justify-center gap-6 mt-6">
        <button
          onClick={handlePass}
          data-ocid="discover.pass.button"
          type="button"
          className="w-14 h-14 rounded-full border-2 border-navy-border flex items-center justify-center text-muted-foreground hover:border-destructive hover:text-destructive transition-all duration-200 hover:scale-110"
        >
          <X className="w-6 h-6" />
        </button>
        <button
          onClick={handleLike}
          data-ocid="discover.like.button"
          type="button"
          className="w-16 h-16 rounded-full flex items-center justify-center text-white transition-all duration-200 hover:scale-110 animate-pulse-coral"
          style={{ background: "oklch(0.62 0.22 18)" }}
        >
          <Heart className="w-7 h-7" />
        </button>
      </div>
    </div>
  );
}

// ─── Matches Tab ──────────────────────────────────────────────────────────────

function MatchesTab({
  matchStates,
  userTags,
  onOpenChat,
}: {
  matchStates: MatchState[];
  userTags: string[];
  onOpenChat: (id: string) => void;
}) {
  if (matchStates.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center py-24 px-6 text-center"
        data-ocid="matches.empty_state"
      >
        <Heart className="w-12 h-12 text-coral mb-4 opacity-40" />
        <h3 className="font-display text-xl font-bold text-foreground mb-2">
          No matches yet
        </h3>
        <p className="text-muted-foreground text-sm">
          Head to Discover and like someone to start a conversation.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto" data-ocid="matches.list">
      <div className="px-4 py-4">
        <h2 className="font-display text-lg font-bold text-foreground">
          Your Matches
          <span className="text-muted-foreground text-sm font-normal ml-2">
            {matchStates.length} connection{matchStates.length !== 1 ? "s" : ""}
          </span>
        </h2>
      </div>
      <div className="divide-y divide-navy-border">
        {matchStates.map((ms, i) => {
          const matchData = FAKE_MATCHES.find((m) => m.id === ms.matchId)!;
          const compat = calcCompatibility(userTags, matchData.tags);
          return (
            <button
              key={ms.matchId}
              onClick={() => onOpenChat(ms.matchId)}
              data-ocid={`matches.item.${i + 1}`}
              type="button"
              className="w-full flex items-center gap-4 px-4 py-4 hover:bg-secondary/50 transition-colors text-left"
            >
              <div className="relative">
                <AbstractAvatar
                  name={matchData.name}
                  tags={matchData.tags}
                  size={52}
                  gradientFrom={matchData.gradientFrom}
                  gradientTo={matchData.gradientTo}
                  gradientVia={matchData.gradientVia}
                  className="rounded-full"
                />
                {ms.status === "revealed" && (
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-coral flex items-center justify-center">
                    <Eye className="w-2.5 h-2.5 text-white" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-foreground">
                    {matchData.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {matchData.age}
                  </span>
                  <span className="ml-auto text-xs text-coral font-medium">
                    {compat}%
                  </span>
                </div>
                <p className="text-sm text-muted-foreground truncate mt-0.5">
                  {ms.lastMessage}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 h-1 rounded-full bg-secondary overflow-hidden">
                    <div
                      className="h-full rounded-full bg-coral transition-all duration-500"
                      style={{
                        width: `${Math.min((ms.messageCount / REVEAL_THRESHOLD) * 100, 100)}%`,
                      }}
                    />
                  </div>
                  {ms.status === "revealed" ? (
                    <Badge className="text-xs bg-coral/20 text-coral border-coral/30 border py-0 px-1.5">
                      <Eye className="w-2.5 h-2.5 mr-1" />
                      Revealed
                    </Badge>
                  ) : ms.status === "reveal_requested" ? (
                    <Badge className="text-xs bg-amber-500/20 text-amber-400 border-amber-500/30 border py-0 px-1.5">
                      Pending
                    </Badge>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      {ms.messageCount}/{REVEAL_THRESHOLD}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Profile Tab ──────────────────────────────────────────────────────────────

function ProfileTab({
  profile,
}: {
  profile: {
    name: string;
    personalityTags: string[];
    age: bigint;
    gender: string;
    bio: string;
  } | null;
}) {
  const { clear } = useInternetIdentity();

  return (
    <div className="max-w-lg mx-auto px-4 py-6">
      <h2 className="font-display text-lg font-bold text-foreground mb-6">
        Your Profile
      </h2>

      {profile ? (
        <div className="space-y-4">
          {/* Profile card */}
          <div className="card-surface p-6" data-ocid="profile.card">
            <div className="flex items-center gap-4 mb-4">
              <AbstractAvatar
                name={profile.name}
                tags={profile.personalityTags}
                size={64}
                className="rounded-full"
              />
              <div>
                <h3 className="font-display text-xl font-bold text-foreground">
                  {profile.name}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {Number(profile.age)} years old · {profile.gender}
                </p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">
              {profile.bio}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {profile.personalityTags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2.5 py-1 rounded-full bg-coral/10 text-coral border border-coral/20"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Subscription */}
          <div
            className="card-surface p-5"
            data-ocid="profile.subscription.card"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Current Plan
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  3 matches/day · Standard features
                </p>
              </div>
              <Badge className="bg-secondary border border-navy-border text-foreground font-semibold">
                Free
              </Badge>
            </div>
            <Button
              variant="outline"
              size="sm"
              data-ocid="profile.upgrade.button"
              className="mt-4 w-full border-coral/30 text-coral hover:bg-coral/10 hover:border-coral"
              onClick={() => toast("Premium plans coming soon! ✨")}
            >
              <Zap className="w-3.5 h-3.5 mr-1.5" />
              Upgrade to Plus — $9.99/mo
            </Button>
          </div>

          {/* Photo vault status */}
          <div className="card-surface p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-coral/10 flex items-center justify-center">
                <EyeOff className="w-5 h-5 text-coral" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Photo Vault
                </p>
                <p className="text-xs text-muted-foreground">
                  Locked until mutual reveal
                </p>
              </div>
            </div>
          </div>

          <Button
            variant="ghost"
            data-ocid="profile.logout.button"
            onClick={clear}
            className="w-full text-muted-foreground hover:text-foreground gap-2"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </Button>
        </div>
      ) : (
        <div className="text-center py-12" data-ocid="profile.loading_state">
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      )}
    </div>
  );
}

// ─── Chat View ────────────────────────────────────────────────────────────────

function ChatView({
  match,
  matchState,
  userTags,
  onBack,
  onRevealRequest,
  onUpdateMatch,
}: {
  match: FakeMatch;
  matchState: MatchState;
  userTags: string[];
  onBack: () => void;
  onRevealRequest: () => void;
  onUpdateMatch: (u: Partial<MatchState>) => void;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    getStoredMessages(match.id),
  );
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const compat = calcCompatibility(userTags, match.tags);
  const messageCount = messages.length;
  const progress = Math.min((messageCount / REVEAL_THRESHOLD) * 100, 100);
  const canReveal = messageCount >= REVEAL_THRESHOLD;

  // biome-ignore lint/correctness/useExhaustiveDependencies: messages/isTyping are intentional scroll triggers
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = (content: string) => {
    if (!content.trim()) return;
    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      content: content.trim(),
      from: "user",
      timestamp: Date.now(),
    };
    const updated = [...messages, userMsg];
    setMessages(updated);
    saveStoredMessages(match.id, updated);
    onUpdateMatch({
      lastMessage: content.trim(),
      messageCount: updated.length,
    });
    setInput("");

    // Simulate reply
    setIsTyping(true);
    setTimeout(
      () => {
        const replies = MATCH_REPLIES[match.id] ?? ["That's interesting!"];
        const reply = replies[Math.floor(Math.random() * replies.length)];
        const matchMsg: ChatMessage = {
          id: `msg_${Date.now()}_r`,
          content: reply,
          from: "match",
          timestamp: Date.now(),
        };
        setMessages((prev) => {
          const newMsgs = [...prev, matchMsg];
          saveStoredMessages(match.id, newMsgs);
          onUpdateMatch({ lastMessage: reply, messageCount: newMsgs.length });
          return newMsgs;
        });
        setIsTyping(false);
      },
      MATCH_REPLY_DELAY + Math.random() * 800,
    );
  };

  const insertIceBreaker = () => {
    const q = ICE_BREAKERS[Math.floor(Math.random() * ICE_BREAKERS.length)];
    setInput(q);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-56px)] max-w-lg mx-auto">
      {/* Chat header */}
      <div
        className="flex items-center gap-3 px-4 py-3 border-b border-navy-border"
        style={{ background: "oklch(0.14 0.030 258)" }}
      >
        <button
          onClick={onBack}
          data-ocid="chat.back.button"
          type="button"
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <AbstractAvatar
          name={match.name}
          tags={match.tags}
          size={36}
          gradientFrom={match.gradientFrom}
          gradientTo={match.gradientTo}
          gradientVia={match.gradientVia}
          className="rounded-full"
        />
        <div className="flex-1">
          <p className="font-semibold text-foreground text-sm">{match.name}</p>
          <p className="text-xs text-muted-foreground">{compat}% spark</p>
        </div>
        {canReveal && matchState.status !== "revealed" ? (
          <Button
            size="sm"
            onClick={onRevealRequest}
            data-ocid="chat.reveal.button"
            disabled={matchState.userRequestedReveal}
            className="pill bg-coral hover:bg-coral-light text-white border-0 text-xs px-3 animate-pulse-coral"
          >
            <Eye className="w-3 h-3 mr-1" />
            {matchState.userRequestedReveal ? "Waiting..." : "Reveal"}
          </Button>
        ) : matchState.status === "revealed" ? (
          <Badge className="bg-coral/20 text-coral border-coral/30 border text-xs">
            <Eye className="w-3 h-3 mr-1" />
            Revealed
          </Badge>
        ) : null}
      </div>

      {/* Progress bar */}
      {matchState.status !== "revealed" && (
        <div
          className="px-4 py-2 border-b border-navy-border"
          style={{ background: "oklch(0.13 0.026 262)" }}
        >
          <div className="flex items-center gap-3">
            <div className="flex-1 h-1.5 rounded-full bg-secondary overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-coral"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <span
              className="text-xs text-muted-foreground whitespace-nowrap"
              data-ocid="chat.reveal_progress.panel"
            >
              {messageCount}/{REVEAL_THRESHOLD} to reveal
            </span>
          </div>
        </div>
      )}

      {/* Messages */}
      <ScrollArea className="flex-1 px-4 py-4">
        {messages.length === 0 && (
          <div className="text-center py-8">
            <AbstractAvatar
              name={match.name}
              tags={match.tags}
              size={60}
              gradientFrom={match.gradientFrom}
              gradientTo={match.gradientTo}
              gradientVia={match.gradientVia}
              className="rounded-full mx-auto mb-3"
            />
            <p className="text-sm font-semibold text-foreground mb-1">
              You matched with {match.name}!
            </p>
            <p className="text-xs text-muted-foreground mb-4">
              Break the ice and start your spark journey.
            </p>
            <button
              onClick={insertIceBreaker}
              data-ocid="chat.icebreaker.button"
              type="button"
              className="text-xs text-coral hover:text-coral-light underline"
            >
              Get an ice-breaker prompt
            </button>
          </div>
        )}
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className={`flex mb-3 ${
              msg.from === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                msg.from === "user"
                  ? "text-white rounded-br-sm"
                  : "bg-secondary text-foreground rounded-bl-sm"
              }`}
              style={
                msg.from === "user" ? { background: "oklch(0.62 0.22 18)" } : {}
              }
            >
              {msg.content}
            </div>
          </motion.div>
        ))}
        {isTyping && (
          <div className="flex justify-start mb-3">
            <div className="bg-secondary rounded-2xl rounded-bl-sm px-4 py-2.5 flex gap-1 items-center">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-muted-foreground"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{
                    duration: 1,
                    repeat: Number.POSITIVE_INFINITY,
                    delay: i * 0.2,
                  }}
                />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </ScrollArea>

      {/* Input area */}
      <div
        className="px-4 py-3 border-t border-navy-border flex items-center gap-2"
        style={{ background: "oklch(0.14 0.030 258)" }}
      >
        <button
          onClick={insertIceBreaker}
          data-ocid="chat.icebreaker.button"
          type="button"
          title="Get an ice-breaker"
          className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-muted-foreground hover:text-coral hover:bg-coral/10 transition-colors flex-shrink-0"
        >
          <Zap className="w-4 h-4" />
        </button>
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendMessage(input);
            }
          }}
          placeholder="Say something real..."
          data-ocid="chat.message.input"
          className="flex-1 bg-secondary border-navy-border focus:border-coral rounded-full px-4"
        />
        <button
          onClick={() => sendMessage(input)}
          disabled={!input.trim()}
          data-ocid="chat.send.button"
          type="button"
          className="w-9 h-9 rounded-full flex items-center justify-center text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
          style={{ background: "oklch(0.62 0.22 18)" }}
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// ─── Reveal Ceremony ──────────────────────────────────────────────────────────

function RevealCeremony({
  match,
  onClose,
}: {
  match: FakeMatch;
  onClose: () => void;
}) {
  const PARTICLES = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    delay: Math.random() * 1.5,
    duration: 1.5 + Math.random() * 1,
  }));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden"
      style={{ background: "oklch(0.08 0.02 262)" }}
      data-ocid="reveal.modal"
    >
      {/* Particle sparks */}
      {PARTICLES.map((p) => (
        <motion.div
          key={p.id}
          className="absolute w-2 h-2 rounded-full"
          style={{
            left: p.left,
            top: "110%",
            background:
              p.id % 3 === 0
                ? "oklch(0.62 0.22 18)"
                : p.id % 3 === 1
                  ? "oklch(0.72 0.18 55)"
                  : "oklch(0.80 0.12 278)",
          }}
          animate={{ top: "-10%", opacity: [0, 1, 0] }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Number.POSITIVE_INFINITY,
          }}
        />
      ))}

      <div className="text-center px-8 max-w-sm relative z-10">
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", delay: 0.3, stiffness: 200 }}
          className="w-20 h-20 rounded-full mx-auto mb-6 overflow-hidden ring-4"
          style={{
            boxShadow: "0 0 40px oklch(0.62 0.22 18 / 0.6)",
          }}
        >
          <div
            className="w-full h-full flex items-center justify-center"
            style={{ background: match.revealGradient }}
          >
            <span className="text-3xl font-bold text-white">
              {match.name.charAt(0)}
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <p className="text-coral text-sm font-semibold mb-1 tracking-widest uppercase">
            Spark Reveal
          </p>
          <h2 className="font-display text-4xl font-extrabold text-foreground mb-2">
            Meet {match.name}
          </h2>
          <p className="text-muted-foreground mb-2">
            {match.age} · {match.tags.slice(0, 2).join(", ")}
          </p>
          <p className="text-sm text-foreground/80 italic leading-relaxed">
            "{match.question3Answer}"
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0 }}
          className="mt-8"
        >
          <Button
            onClick={onClose}
            data-ocid="reveal.continue.button"
            size="lg"
            className="pill bg-coral hover:bg-coral-light text-white border-0 px-8 shadow-glow"
          >
            <Heart className="w-4 h-4 mr-2" />
            Continue the conversation
          </Button>
          <p className="text-xs text-muted-foreground mt-4">
            The photo was just a bonus — you already knew each other.
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}
