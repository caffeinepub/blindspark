export interface FakeMatch {
  id: string;
  name: string;
  age: number;
  tags: string[];
  bio: string;
  gradientFrom: string;
  gradientTo: string;
  gradientVia?: string;
  revealGradient: string;
  question1Answer: string;
  question2Answer: string;
  question3Answer: string;
}

export const FAKE_MATCHES: FakeMatch[] = [
  {
    id: "match_emma",
    name: "Emma",
    age: 26,
    tags: ["adventurous", "traveler", "creative", "night owl", "music lover"],
    bio: "Always chasing sunsets in new time zones. My passport has more stamps than my fridge has food.",
    gradientFrom: "oklch(0.65 0.20 200)",
    gradientTo: "oklch(0.55 0.18 155)",
    gradientVia: "oklch(0.60 0.22 175)",
    revealGradient: "linear-gradient(135deg, #1a6b5a, #2a9d8f)",
    question1Answer:
      "Waking up to no plans and ending up somewhere I've never been before — ideally a cliffside cafe with strong espresso.",
    question2Answer:
      "Curiosity. Someone who asks questions and actually listens to the answers.",
    question3Answer: "Wanderer, storyteller, late-riser.",
  },
  {
    id: "match_james",
    name: "James",
    age: 29,
    tags: ["bookworm", "deep thinker", "funny", "introvert", "spiritual"],
    bio: "I've read 400 books and still can't explain how I feel. Probably thinking about it.",
    gradientFrom: "oklch(0.55 0.20 290)",
    gradientTo: "oklch(0.45 0.18 265)",
    gradientVia: "oklch(0.50 0.22 278)",
    revealGradient: "linear-gradient(135deg, #4a1d96, #6d28d9)",
    question1Answer:
      "Coffee, an unread novel, and zero obligations. Maybe a long walk at dusk if the weather cooperates.",
    question2Answer:
      "Depth. I want someone who feels things intensely and isn't afraid to say so.",
    question3Answer: "Quiet, observant, secretly-hilarious.",
  },
  {
    id: "match_sofia",
    name: "Sofia",
    age: 24,
    tags: ["artist", "music lover", "creative", "extrovert", "night owl"],
    bio: "Painting murals by day, DJing warehouse parties by night. My life is basically a vibe.",
    gradientFrom: "oklch(0.65 0.22 340)",
    gradientTo: "oklch(0.55 0.20 295)",
    gradientVia: "oklch(0.60 0.24 315)",
    revealGradient: "linear-gradient(135deg, #9d174d, #be185d)",
    question1Answer:
      "Starting a painting at 2am with music loud enough to feel in my chest. Or brunch with my whole chaotic friend group.",
    question2Answer:
      "Passion. I need someone who cares about something fiercely.",
    question3Answer: "Loud, colorful, tender.",
  },
  {
    id: "match_liam",
    name: "Liam",
    age: 31,
    tags: ["fitness", "ambitious", "morning person", "traveler", "funny"],
    bio: "Built two startups, climbed Kilimanjaro, still can't make good pasta. Working on it.",
    gradientFrom: "oklch(0.70 0.20 55)",
    gradientTo: "oklch(0.58 0.22 35)",
    gradientVia: "oklch(0.64 0.24 45)",
    revealGradient: "linear-gradient(135deg, #92400e, #d97706)",
    question1Answer:
      "5am run, huge breakfast, then working on whatever project has me obsessed that week.",
    question2Answer:
      "Ambition matched with kindness. Hard to find, worth waiting for.",
    question3Answer: "Driven, goofy, relentless.",
  },
  {
    id: "match_zara",
    name: "Zara",
    age: 27,
    tags: ["foodie", "chef", "animal lover", "extrovert", "adventurous"],
    bio: "Michelin-star dreams, farmers-market budget. I will absolutely cook for you on the third date.",
    gradientFrom: "oklch(0.62 0.22 18)",
    gradientTo: "oklch(0.55 0.20 355)",
    gradientVia: "oklch(0.60 0.22 5)",
    revealGradient: "linear-gradient(135deg, #7f1d1d, #dc2626)",
    question1Answer:
      "Testing a new recipe I've been obsessing over, then taking my dog to the park. Maybe hosting a dinner party if I have energy.",
    question2Answer:
      "Generosity. People who give their time, their attention, their last bite.",
    question3Answer: "Warm, opinionated, well-fed.",
  },
];

export const ICE_BREAKERS = [
  "Would you rather explore a new country or revisit your all-time favorite place?",
  "What's the last thing that genuinely surprised you?",
  "Describe your perfect meal — every detail counts.",
  "What's a skill you've been secretly wanting to learn?",
  "What does your most-played song say about you right now?",
  "If you could only keep 3 possessions, what would they be?",
  "What's your most unpopular opinion?",
  "What's something you believed as a kid that you still kind of believe?",
  "When do you feel most like yourself?",
  "What's the best piece of advice you've ever ignored?",
];

export const PERSONALITY_TAGS = [
  "adventurous",
  "bookworm",
  "foodie",
  "traveler",
  "gamer",
  "creative",
  "fitness",
  "music lover",
  "introvert",
  "extrovert",
  "spiritual",
  "ambitious",
  "funny",
  "deep thinker",
  "animal lover",
  "artist",
  "tech nerd",
  "chef",
  "night owl",
  "morning person",
];
