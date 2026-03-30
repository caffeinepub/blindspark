import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import {
  ArrowRight,
  Eye,
  Github,
  Heart,
  Instagram,
  Lock,
  MessageCircle,
  Mic,
  ShieldCheck,
  Sparkles,
  Star,
  Twitter,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";

const FEATURES = [
  {
    icon: Lock,
    title: "Anonymous Profiles",
    desc: "No photos on day one. Your abstract avatar and personality speak louder than any selfie.",
  },
  {
    icon: Zap,
    title: "AI Personality Matching",
    desc: "Our engine reads between the lines — matching you on values, communication style, and vibe.",
  },
  {
    icon: MessageCircle,
    title: "Ice-Breaker Games",
    desc: "Never stare at a blank chat box. Curated prompts and games get the real conversation flowing.",
  },
  {
    icon: Eye,
    title: "Timed Photo Reveal",
    desc: "Photos unlock after 50 messages or 7 days. You earn the reveal — it means something.",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Build Your Personality",
    desc: "Answer a few questions, choose your tags, record a voice intro. Your vibe, fully captured.",
  },
  {
    num: "02",
    title: "Get Matched",
    desc: "Each day, get a curated Spark Stack of 7 people who actually fit who you are — not just how you look.",
  },
  {
    num: "03",
    title: "Spark the Reveal",
    desc: "Once the connection is real, unlock photos together. The reveal becomes a moment, not a swipe.",
  },
];

const TESTIMONIALS = [
  {
    name: "Maya R.",
    age: 27,
    text: "I met my partner on BlindSpark. By the time we revealed, I was already falling for who he was. The photo was just a bonus.",
    tags: ["traveler", "bookworm"],
    spark: 94,
  },
  {
    name: "Dev K.",
    age: 30,
    text: "Every other app made me feel like a thumbnail. Here I felt like a person. The conversations are genuinely different.",
    tags: ["deep thinker", "creative"],
    spark: 88,
  },
];

export default function LandingPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-background font-sans">
      {/* Header */}
      <header
        className="sticky top-0 z-50 border-b border-navy-border"
        style={{
          background: "oklch(0.14 0.030 258 / 0.95)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Logo />
          <nav
            className="hidden md:flex items-center gap-8"
            aria-label="Main navigation"
          >
            {["Features", "How It Works", "Stories"].map((link) => (
              <a
                key={link}
                href={`#${link.toLowerCase().replace(" ", "-")}`}
                data-ocid={`nav.${link.toLowerCase().replace(" ", "_")}.link`}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                {link}
              </a>
            ))}
          </nav>
          <Button
            onClick={login}
            disabled={isLoggingIn}
            data-ocid="nav.login.button"
            className="pill bg-coral hover:bg-coral-light text-white font-semibold px-5 border-0"
          >
            {isLoggingIn ? "Connecting..." : "Get Started"}
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-24 grid md:grid-cols-2 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <Badge className="mb-6 pill bg-coral/10 text-coral border-coral/20 hover:bg-coral/15">
            <Sparkles className="w-3 h-3 mr-1" />
            Personality-first dating
          </Badge>
          <h1 className="font-display text-5xl md:text-6xl font-extrabold leading-tight tracking-tight text-foreground mb-6">
            Fall for their <span className="text-coral">mind</span>
            <br />
            first.
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed mb-8 max-w-lg">
            BlindSpark is the dating app that hides photos until the
            conversation earns them. Connect through personality, voice, and
            real talk — then reveal when it means something.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Button
              onClick={login}
              disabled={isLoggingIn}
              data-ocid="hero.create_profile.button"
              size="lg"
              className="pill bg-coral hover:bg-coral-light text-white font-semibold px-8 text-base border-0 shadow-glow transition-all duration-300"
            >
              <Heart className="w-4 h-4 mr-2" />
              Create Your Profile
            </Button>
            <button
              type="button"
              data-ocid="hero.learn_more.link"
              onClick={() =>
                document
                  .getElementById("features")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
            >
              See how it works <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="mt-10 flex items-center gap-6">
            {["10k+ members", "No photos first", "Real conversations"].map(
              (stat) => (
                <div key={stat} className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-coral" />
                  <span className="text-xs text-muted-foreground">{stat}</span>
                </div>
              ),
            )}
          </div>
        </motion.div>

        {/* Hero visual */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative h-80 md:h-[480px] rounded-3xl overflow-hidden"
        >
          <div className="absolute inset-0 gradient-hero" />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 p-8">
            {/* Floating match cards */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{
                duration: 3.5,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeInOut",
              }}
              className="card-surface p-4 w-56 shadow-card"
            >
              <div className="flex items-center gap-3 mb-2">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                  style={{
                    background:
                      "linear-gradient(135deg, oklch(0.65 0.20 200), oklch(0.55 0.18 155))",
                  }}
                >
                  E
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Emma, 26
                  </p>
                  <p className="text-xs text-muted-foreground">
                    94% spark match
                  </p>
                </div>
              </div>
              <div className="flex gap-1 flex-wrap">
                {["traveler", "creative"].map((t) => (
                  <span
                    key={t}
                    className="text-xs px-2 py-0.5 rounded-full bg-coral/10 text-coral"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{
                duration: 4,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeInOut",
                delay: 0.5,
              }}
              className="card-surface p-4 w-56 shadow-card self-end"
            >
              <div className="flex items-center gap-3 mb-2">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                  style={{
                    background:
                      "linear-gradient(135deg, oklch(0.55 0.20 290), oklch(0.45 0.18 265))",
                  }}
                >
                  J
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    James, 29
                  </p>
                  <p className="text-xs text-muted-foreground">
                    87% spark match
                  </p>
                </div>
              </div>
              <div className="flex gap-1">
                <span className="text-xs px-2 py-0.5 rounded-full bg-coral/10 text-coral">
                  bookworm
                </span>
              </div>
            </motion.div>
          </div>
          {/* Bokeh lights */}
          <div
            className="absolute top-8 right-12 w-24 h-24 rounded-full blur-2xl"
            style={{ background: "oklch(0.62 0.22 18 / 0.25)" }}
          />
          <div
            className="absolute bottom-16 left-8 w-32 h-32 rounded-full blur-3xl"
            style={{ background: "oklch(0.65 0.22 45 / 0.2)" }}
          />
          <div
            className="absolute top-1/2 left-1/2 w-16 h-16 rounded-full blur-xl"
            style={{ background: "oklch(0.72 0.18 55 / 0.3)" }}
          />
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 border-t border-navy-border">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-14"
          >
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              The BlindSpark Experience
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Every feature is designed to slow down, go deeper, and make the
              connection matter.
            </p>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="card-surface p-6 hover:border-coral/30 transition-colors duration-300"
                data-ocid={`feature.card.${i + 1}`}
              >
                <div className="w-10 h-10 rounded-xl bg-coral/10 flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-coral" />
                </div>
                <h3 className="font-semibold text-foreground mb-2 text-base">
                  {f.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {f.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 border-t border-navy-border">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-14"
          >
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              How It Works
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Three steps to connection that actually means something.
            </p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-6">
            {STEPS.map((s, i) => (
              <motion.div
                key={s.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
                className="card-surface p-8 relative overflow-hidden"
                data-ocid={`step.card.${i + 1}`}
              >
                <span
                  className="absolute -top-4 -right-2 font-display font-extrabold text-8xl select-none pointer-events-none"
                  style={{ color: "oklch(0.22 0.030 254)", lineHeight: 1 }}
                >
                  {s.num}
                </span>
                <div className="relative">
                  <div className="w-8 h-8 rounded-full bg-coral flex items-center justify-center text-white text-sm font-bold mb-4">
                    {i + 1}
                  </div>
                  <h3 className="font-display font-semibold text-lg text-foreground mb-3">
                    {s.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="stories" className="py-24 border-t border-navy-border">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-14"
          >
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              Authentic Stories
            </h2>
            <p className="text-muted-foreground">
              Real connections from real conversations.
            </p>
          </motion.div>
          <div className="grid md:grid-cols-2 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="card-surface p-8"
                data-ocid={`testimonial.card.${i + 1}`}
              >
                <div className="flex items-center gap-4 mb-5">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold"
                    style={{
                      background:
                        i === 0
                          ? "linear-gradient(135deg, oklch(0.65 0.20 200), oklch(0.55 0.18 155))"
                          : "linear-gradient(135deg, oklch(0.55 0.20 290), oklch(0.45 0.18 265))",
                      filter: "blur(1px)",
                    }}
                  >
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">
                      {t.name}, {t.age}
                    </p>
                    <div className="flex items-center gap-1">
                      {["1", "2", "3", "4", "5"].map((si) => (
                        <Star
                          key={si}
                          className="w-3 h-3 fill-coral text-coral"
                        />
                      ))}
                    </div>
                  </div>
                  <div className="ml-auto">
                    <span className="text-xs font-semibold text-coral bg-coral/10 px-3 py-1 rounded-full">
                      {t.spark}% spark
                    </span>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed italic">
                  "{t.text}"
                </p>
                <div className="flex gap-2 mt-4">
                  {t.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20 border-t border-navy-border">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto px-6 text-center"
        >
          <Mic className="w-10 h-10 text-coral mx-auto mb-6 animate-float" />
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Ready to fall for the right reasons?
          </h2>
          <p className="text-muted-foreground mb-8">
            Join thousands who chose conversation over appearance. Your spark is
            waiting.
          </p>
          <Button
            onClick={login}
            disabled={isLoggingIn}
            data-ocid="cta.join.button"
            size="lg"
            className="pill bg-coral hover:bg-coral-light text-white font-semibold px-10 text-base border-0 shadow-glow"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Start Your BlindSpark Journey
          </Button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer
        className="border-t border-navy-border py-12"
        style={{ background: "oklch(0.14 0.030 258)" }}
      >
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
            <div className="col-span-2 md:col-span-1">
              <Logo />
              <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
                Personality-first dating.
                <br />
                Fall for their mind first.
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">
                Product
              </p>
              {["Features", "How It Works", "Pricing", "Safety"].map((l) => (
                <button
                  type="button"
                  key={l}
                  className="block text-sm text-muted-foreground hover:text-foreground transition-colors mb-2"
                  onClick={() => {}}
                >
                  {l}
                </button>
              ))}
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">
                Company
              </p>
              {["About", "Blog", "Careers", "Press"].map((l) => (
                <button
                  type="button"
                  key={l}
                  className="block text-sm text-muted-foreground hover:text-foreground transition-colors mb-2"
                  onClick={() => {}}
                >
                  {l}
                </button>
              ))}
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">
                Connect
              </p>
              <div className="flex gap-3">
                <a
                  href="https://twitter.com"
                  className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center hover:bg-coral/20 transition-colors"
                >
                  <Twitter className="w-3.5 h-3.5 text-muted-foreground" />
                </a>
                <a
                  href="https://instagram.com"
                  className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center hover:bg-coral/20 transition-colors"
                >
                  <Instagram className="w-3.5 h-3.5 text-muted-foreground" />
                </a>
                <a
                  href="https://github.com"
                  className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center hover:bg-coral/20 transition-colors"
                >
                  <Github className="w-3.5 h-3.5 text-muted-foreground" />
                </a>
              </div>
              <div className="flex flex-col gap-2 mt-4">
                <a
                  href="https://apps.apple.com"
                  className="text-xs text-muted-foreground hover:text-foreground border border-navy-border rounded-lg px-3 py-1.5 text-center transition-colors"
                >
                  App Store
                </a>
                <a
                  href="https://play.google.com"
                  className="text-xs text-muted-foreground hover:text-foreground border border-navy-border rounded-lg px-3 py-1.5 text-center transition-colors"
                >
                  Google Play
                </a>
              </div>
            </div>
          </div>
          <div className="border-t border-navy-border pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground">
              &copy; {new Date().getFullYear()} BlindSpark. Built with{" "}
              <Heart className="w-3 h-3 inline text-coral" /> using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
                className="text-coral hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                caffeine.ai
              </a>
            </p>
            <div className="flex gap-4">
              {["Privacy", "Terms", "Cookies"].map((l) => (
                <button
                  type="button"
                  key={l}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                  onClick={() => {}}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Logo() {
  return (
    <div className="flex items-center gap-1">
      <Sparkles className="w-5 h-5 text-coral" />
      <span className="font-display font-bold text-xl">
        <span className="text-foreground">Blind</span>
        <span className="text-coral">Spark</span>
      </span>
    </div>
  );
}
