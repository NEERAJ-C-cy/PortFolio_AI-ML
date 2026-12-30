import { profile, projects, skillClusters, timeline, moods, agent } from '../data/portfolioData.js';

/* ----------------------------------------------------------------------------
   On-device "AI agent" for the Ask-NAVI drawer.
   It is a tiny intent matcher over Neeraj's résumé data — no network calls,
   no API keys — so it works offline and never leaks anything.
   Each answer is assembled from portfolioData.js, so edits stay in sync.
   ------------------------------------------------------------------------- */

const p = (id) => projects.find((x) => x.id === id);
const link = (url, label) => (url ? ` ${label}: ${url}` : '');

const INTENTS = [
  {
    keys: ['who are you', 'your name', 'are you real', 'are you an ai', 'what are you', 'navi', 'chatgpt', 'bot'],
    reply: () =>
      `I'm **${agent.name}** (${agent.fullName}) — a small on-device guide that answers from Neeraj's résumé and project data. No cloud, no keys: everything you read here comes from his \`portfolioData.js\`. Ask me about his projects, deployed apps or why he'd fit an AI/ML internship.`,
  },
  {
    // Word-boundary match so "hire" / "his" never trigger a greeting
    re: /\b(hi|hello|hey|namaste|yo)\b|good (morning|afternoon|evening)/,
    reply: () =>
      `Hello! 👋 I'm **${agent.name}**. I can walk you through Neeraj's computer-vision pipelines, his live ML apps, his RAG work or his achievements. Which one should I open up?`,
  },
  {
    keys: ['opencv', 'face', 'shape', 'yolo', 'haar', 'dnn', 'webcam', 'contour', 'polygon', 'real-time', 'real time', 'detection system'],
    reply: () => {
      const pr = p('face-shape');
      return [
        `**${pr.title}** (${pr.period}) — ${pr.tagline}.`,
        pr.details.map((d) => `• ${d}`).join('\n'),
        `\n**Stack:** ${pr.stack.join(', ')}.`,
        `Neeraj also uses OpenCV inside **ReTrace** for perceptual-hashing frames before the archive search. Open the "3D Animatic" on the project card to see the pipeline run step by step.`,
      ].join('\n');
    },
  },
  {
    keys: ['retrace', 'hash', 'phash', 'dhash', 'hamming', 'media', 'verif', 'forensic', 'misinformation', 'fake', 'expo', 'first place', '1st place', 'ocr', 'exif'],
    reply: () => {
      const pr = p('retrace');
      return [
        `**${pr.title}** — 🏆 ${pr.award}.`,
        pr.details.map((d) => `• ${d}`).join('\n'),
        `\n**Stack:** ${pr.stack.join(', ')}.`,
        `It's a full Flask + MySQL system: every uploaded image or video frame is reduced to a compact fingerprint so near-duplicates surface in milliseconds.`,
      ].join('\n');
    },
  },
  {
    keys: ['cinematch', 'movie', 'recommend', 'tfidf', 'tf-idf', 'tmdb', 'film', 'similar'],
    reply: () => {
      const pr = p('cinematch');
      return [
        `**${pr.title}** — live 🟢 → ${pr.links.live.url}`,
        pr.details.map((d) => `• ${d}`).join('\n'),
        `\n**Stack:** ${pr.stack.join(', ')}.`,
      ].join('\n');
    },
  },
  {
    keys: ['student health', 'health predictor', 'pydantic', 'uvicorn', 'wellness', 'swagger', 'redoc'],
    reply: () => {
      const pr = p('student-health');
      return [
        `**${pr.title}** — live 🟢 → ${pr.links.live.url}`,
        pr.details.map((d) => `• ${d}`).join('\n'),
        `\n**Stack:** ${pr.stack.join(', ')}.`,
      ].join('\n');
    },
  },
  {
    keys: ['deploy', 'live', 'streamlit', 'heart', 'stroke', 'health', 'launch', 'published', 'running app', 'url', 'demo', 'vercel', 'render'],
    reply: () => {
      const live = projects.filter((x) => x.links.live?.url || x.links.video?.url);
      const pending = projects.filter((x) => !x.links.live?.url && !x.links.video?.url && x.links.live);
      return [
        `Neeraj has **${live.length} live deployments** right now:`,
        ...live.map((x) => `• **${x.title}** → ${x.links.live?.url || x.links.video?.url}`),
        pending.length
          ? `\nLive links for ${pending.map((x) => `**${x.title.split(':')[0]}**`).join(' and ')} are being prepared — paste each URL into \`portfolioData.js\` the moment it ships.`
          : '',
        '\nWant the architecture behind any of them? Open the "Architecture" button on a project card.',
      ]
        .filter(Boolean)
        .join('\n');
    },
  },
  {
    keys: ['why', 'hire', 'internship', 'intern', 'strength', 'stand out', 'fit', 'strong', 'best candidate', 'worth'],
    reply: () =>
      [
        `Here's the recruiter-ready pitch for **${profile.name}:**`,
        `• **Ships end-to-end** — from a real-time OpenCV/YOLO webcam pipeline to a *deployed* Scikit-learn app and a Flask + MySQL forensics tool.`,
        `• **Works across the modern AI stack** — classical ML, computer vision (YOLO, Haar/DNN), and RAG with ChromaDB + LLM APIs, not just notebooks.`,
        `• **Proven under pressure** — 🏆 1st Place at his college Project Expo 2026 and National Finalist at the India Innovation Challenge 2026.`,
        `• **Current internship experience** — SDE Intern at QuantNexa AI, after a Python internship at QSkill building OpenAI-API pipelines and Pandas data validation.`,
        `• **Foundation** — B.Tech CSE (2024–2028, CGPA 7.91) with a Tata Group data-analytics certification.`,
        `\nStatus: ${profile.status}.`,
      ].join('\n'),
  },
  {
    keys: ['rag', 'copilot', 'knowledge', 'chroma', 'chromadb', 'embedding', 'llm', 'retrieval', 'vector', 'openai', 'grounded'],
    reply: () => {
      const pr = p('rag-copilot');
      return [
        `**${pr.title}** (${pr.period}) — ${pr.tagline}.`,
        pr.details.map((d) => `• ${d}`).join('\n'),
        `\n**Stack:** ${pr.stack.join(', ')}.`,
        `The "attention beams" you see in violet across the hero are a nod to this: retrieved chunks are ranked by semantic similarity before the LLM ever sees them.`,
      ].join('\n');
    },
  },
  {
    keys: ['crm', 'innovation', 'finalist', 'citizen', 'complaint', 'public service', 'team'],
    reply: () => {
      const pr = p('crm');
      return [
        `**${pr.title}** — 🏆 ${pr.award}.`,
        pr.details.map((d) => `• ${d}`).join('\n'),
        `\n**Stack:** ${pr.stack.join(', ')}.`,
      ].join('\n');
    },
  },
  {
    keys: ['skill', 'stack', 'tech', 'tool', 'language', 'python', 'library', 'framework', 'tensorflow', 'pandas', 'numpy', 'know'],
    reply: () =>
      [
        `Neeraj's stack, grouped the way it's used:`,
        ...skillClusters.map((c) => `• **${c.label}** — ${c.skills.join(', ')}.`),
        `\nThe 3D orbit in the Skills section lets you explore each cluster — drag it to rotate.`,
      ].join('\n'),
  },
  {
    keys: ['experience', 'work', 'qskill', 'quantnexa', 'sde', 'job', 'worked', 'professional', 'internship at', 'company', 'intern at'],
    reply: () =>
      timeline
        .filter((x) => x.kind === 'work')
        .map((t) => [`**${t.title} @ ${t.org}** (${t.period})`, ...t.bullets.map((b) => `• ${b}`)].join('\n'))
        .join('\n\n'),
  },
  {
    keys: ['education', 'b.tech', 'btech', 'b tech', 'degree', 'college', 'cgpa', 'malwa', 'study', 'studying', 'graduat', '2028', 'university', 'batch'],
    reply: () => {
      const t = timeline.find((x) => x.id === 'btech');
      const cert = timeline.find((x) => x.id === 'forage');
      return [
        `**${t.title}** — ${t.org} (${t.period}).`,
        `Certification: **${cert.title}** (${cert.org}) — hands-on data analysis and visualisation.`,
        `\nHe's currently in his B.Tech (2024–2028) and building projects alongside coursework.`,
      ].join('\n');
    },
  },
  {
    keys: ['achiev', 'award', 'prize', 'win', 'hackathon', 'sih', 'place', 'finalist', 'recognition'],
    reply: () =>
      timeline
        .filter((x) => x.kind === 'award')
        .map((x) => `🏆 **${x.title}** — ${x.bullets[0]}`)
        .join('\n'),
  },
  {
    keys: ['certif', 'forage', 'tata', 'simulation'],
    reply: () => {
      const t = timeline.find((x) => x.id === 'forage');
      return `**${t.title}** — ${t.org}.\n${t.bullets[0]}`;
    },
  },
  {
    keys: ['contact', 'email', 'phone', 'reach', 'call', 'mail', 'linkedin', 'github', 'connect', 'number'],
    reply: () =>
      [
        `You can reach **${profile.name}** directly:`,
        `• Email: ${profile.email}`,
        `• Phone: ${profile.phone}`,
        `• GitHub: ${profile.github}`,
        `• LinkedIn: ${profile.linkedin}`,
        `\nThe Contact section also has copy-to-clipboard buttons and a quick message form.`,
      ].join('\n'),
  },
  {
    keys: ['available', 'availability', 'when can', 'start date', 'join', 'relocate', 'remote', 'onsite', 'on-site', 'duration'],
    reply: () =>
      `${profile.name} is **open to AI/ML internships** while completing his B.Tech (2024–2028). Share the role, duration and mode (remote / on-site) at ${profile.email} and he'll respond with his availability.`,
  },
  {
    keys: ['song', 'music', 'track', 'vibe', 'mood', 'playlist', 'listen', 'lofi', 'lo-fi'],
    reply: (q) => {
      const mood =
        moods.find((m) => q.includes(m.label.toLowerCase().split(' ')[0])) ||
        moods.find((m) => m.id === 'late-night');
      return `Syncing my waveform… I'd pick **${mood.label}** — ${mood.tagline} Try **${mood.tracks[0].title}** by ${mood.tracks[0].artist}. The Mood & Song Recommender panel in the hero has the full list.`;
    },
    action: { type: 'mood', moodId: 'late-night' },
  },
  {
    keys: ['project', 'built', 'build', 'portfolio', 'made', 'working on'],
    reply: () =>
      [
        `Neeraj's ${projects.length} featured builds:`,
        ...projects.map((x) => `• **${x.index}. ${x.title}**${x.award ? ` — 🏆 ${x.award}` : ''}`),
        `\nAsk me about any of them by name — e.g. "tell me about ReTrace".`,
      ].join('\n'),
  },
];

const FALLBACK = [
  `I'm a lightweight on-device agent, so I only know what's in Neeraj's résumé — but that's quite a lot! Try one of these:`,
  `• "Tell me about Neeraj's OpenCV projects"`,
  `• "Show his deployed apps"`,
  `• "Why hire him for an AI/ML internship?"`,
  `• "What's his tech stack?"`,
].join('\n');

export function answerQuestion(input) {
  const q = input.toLowerCase().trim();
  let best = null;
  let bestScore = 0;
  for (const intent of INTENTS) {
    const score = intent.re ? (intent.re.test(q) ? 2 : 0) : intent.keys.reduce((acc, k) => acc + (q.includes(k) ? (k.length > 4 ? 2 : 1) : 0), 0);
    if (score > bestScore) {
      best = intent;
      bestScore = score;
    }
  }
  if (!best) return { text: FALLBACK, action: null };
  const text = best.reply(q);
  return { text, action: best.action ?? null };
}

/** Typing duration (ms) for the "Talk" animation, proportional to answer length. */
export function typingDuration(text) {
  return Math.min(4200, Math.max(900, text.length * 9));
}
