/* ============================================================================
   PORTFOLIO DATA — the single file Neeraj edits.
   Everything the site shows (links, projects, skills, songs, timeline,
   chat prompts) lives here. Search for  "PASTE"  to find every empty slot.
   ========================================================================== */

/* global __AGENT_GLB_URL__ */

export const profile = {
  name: 'Neeraj Yadav',
  title: 'AI / ML & Computer Vision Engineer',
  // Shown in the hero status badge
  status: "Open to AI/ML Internships | Currently Building & Studying (B.Tech CSE '28)",
  summary:
    'Building end-to-end Computer Vision, RAG, and Machine Learning pipelines—from real-time OpenCV/YOLO detection systems to deployed predictive web apps.',
  // Headshot shown in the hero ("person detected" reticle) and on the Contact card.
  // Replace the file at public/images/neeraj-yadav.webp to change it.
  photo: 'images/neeraj-yadav.webp',
  email: 'neerajyadav.code@gmail.com',
  phone: '+91 9893760647',
  phoneHref: 'tel:+919893760647',

  // ── SOCIAL LINKS ──────────────────────────────────────────────────────────
  github: 'https://github.com/NEERAJ-C-cy', // ← PASTE YOUR GITHUB PROFILE URL
  linkedin: 'https://www.linkedin.com/in/neeraj-yadavcode/', // ← PASTE YOUR LINKEDIN URL

  // ── RESUME ────────────────────────────────────────────────────────────────
  // PASTE YOUR RESUME PDF PATH HERE.
  // Local file: put the PDF inside /public (e.g. public/resume/Neeraj_Yadav_Resume.pdf)
  // and use the path "resume/Neeraj_Yadav_Resume.pdf". Or paste an external URL
  // (Google Drive direct link, Notion, etc.).
  resumeUrl: 'resume/Neeraj_Yadav_Resume.pdf',
  resumeLabel: 'Download Resume',
};

/* ----------------------------------------------------------------------------
   3D AI GUIDE AGENT
   Drop a rigged model at  public/models/agent.glb  (see public/models/README.md).
   The clip names below are matched case-insensitively against the GLB animations.
   ------------------------------------------------------------------------- */
export const agent = {
  name: 'NAVI',
  fullName: "Neeraj's Autonomous Vision Interface",
  // Injected by vite.config.js at build time ("" when no GLB is present → hologram)
  modelUrl: typeof __AGENT_GLB_URL__ === 'undefined' ? '' : __AGENT_GLB_URL__,
  clips: { idle: /idle/i, wave: /wave/i, talk: /talk|speaking|greeting/i },
  greeting:
    "Hi, I'm NAVI — Neeraj's AI guide. Pick a coding vibe below, or click me to ask about his work.",
  hint: 'Click me to ask about Neeraj',
};

/* ----------------------------------------------------------------------------
   SKILLS — rendered as the 3D orbit + filterable cards
   ------------------------------------------------------------------------- */
export const skillClusters = [
  {
    id: 'languages',
    label: 'Languages',
    color: '#00F0FF',
    blurb: 'Core languages for algorithms, scripting, queries and interfaces.',
    skills: ['Python', 'C++', 'JavaScript', 'SQL', 'HTML/CSS'],
  },
  {
    id: 'ai-ml-cv',
    label: 'AI/ML & Computer Vision',
    color: '#A855F7',
    blurb: 'From classical ML and statistics to real-time detection and retrieval-augmented generation.',
    skills: [
      'Machine Learning',
      'NLP',
      'RAG',
      'Prompt Engineering',
      'OpenCV',
      'YOLO',
      'Object & Face Detection',
      'Data Analysis',
      'Data Visualization',
      'Statistics',
    ],
  },
  {
    id: 'frameworks',
    label: 'Frameworks & Libraries',
    color: '#F59E0B',
    blurb: 'The tooling behind every pipeline, from NumPy arrays to deployed Streamlit apps.',
    skills: [
      'TensorFlow',
      'Scikit-learn',
      'NumPy',
      'Pandas',
      'Matplotlib',
      'Seaborn',
      'Streamlit',
      'Flask',
      'FastAPI',
    ],
  },
  {
    id: 'api-cloud',
    label: 'APIs, Databases & Cloud',
    color: '#CBD5E1',
    blurb: 'LLM APIs, vector and relational stores, containers and version control.',
    skills: [
      'OpenAI API',
      'Grok API',
      'Hugging Face',
      'MySQL',
      'ChromaDB',
      'Docker',
      'AWS',
      'Git',
      'GitHub',
      'REST APIs',
    ],
  },
];

/* ----------------------------------------------------------------------------
   FEATURED PROJECTS
   Each link slot: paste a URL to make the button live. Empty string ("") →
   the button renders as a tasteful "link pending" state instead of a dead link.
   ------------------------------------------------------------------------- */
export const projects = [
  {
    id: 'retrace',
    index: '01',
    title: 'ReTrace: Media Context Verification',
    tagline: 'Reverse-image & video forensics for fact-checkers',
    period: 'Jan 2026 – Present',
    award: '1st Place — College Project Expo 2026',
    stack: ['Python', 'Flask', 'OpenCV', 'MySQL', 'Tesseract OCR'],
    details: [
      'Traces earlier appearances of images and videos using perceptual hashing (pHash, dHash) and Hamming-distance search over a MySQL historical media archive.',
      'Pairs OCR, EXIF and caption parsing with a rule-based verifier that flags date, place and event conflicts.',
    ],
    accent: '#00F0FF',
    glyph: 'hash',
    links: {
      live: { label: 'Live Demo', url: '' }, // ← PASTE YOUR DEPLOYED LINK HERE (e.g. https://retrace.onrender.com)
      github: { label: 'GitHub Repo', url: 'https://github.com/NEERAJ-C-cy?tab=repositories' }, // ← PASTE REPO URL HERE
      architecture: true,
    },
    architecture: [
      { title: 'Media Intake', sub: 'Flask upload · image / video frames', icon: 'upload' },
      { title: 'Perceptual Hashing', sub: 'pHash + dHash fingerprints', icon: 'hash' },
      { title: 'Archive Search', sub: 'Hamming distance over MySQL', icon: 'database' },
      { title: 'Context Extraction', sub: 'Tesseract OCR · EXIF · captions', icon: 'scan' },
      { title: 'Rule-based Verifier', sub: 'Date / place / event cross-check', icon: 'shield' },
      { title: 'Conflict Report', sub: 'Earlier matches + flagged conflicts', icon: 'flag' },
    ],
  },
  {
    id: 'face-shape',
    index: '02',
    title: 'Real-Time Face & Shape Detection System',
    tagline: 'Low-latency webcam CV pipeline on standard hardware',
    period: 'Jan 2026 – Present',
    award: null,
    stack: ['Python', 'OpenCV', 'YOLO', 'Haar/DNN'],
    details: [
      'Real-time webcam computer vision pipeline combining YOLO object detection with OpenCV Haar/DNN face detectors, contour extraction and polygon approximation.',
      'Optimised video-processing loop for smooth, low-latency live inference on standard hardware.',
    ],
    accent: '#00F0FF',
    glyph: 'face',
    links: {
      // ← PASTE A YOUTUBE / DRIVE / .MP4 LINK HERE to replace the built-in animatic
      video: { label: '3D Animatic / Video Demo', url: '' },
      github: { label: 'GitHub Repo', url: 'https://github.com/NEERAJ-C-cy?tab=repositories' }, // ← PASTE REPO URL HERE
      architecture: true,
    },
    architecture: [
      { title: 'Webcam Frame', sub: 'OpenCV VideoCapture', icon: 'camera' },
      { title: 'YOLO Detection', sub: 'Objects + confidence scores', icon: 'target' },
      { title: 'Face Detectors', sub: 'Haar cascade · DNN model', icon: 'face' },
      { title: 'Contour Extraction', sub: 'Canny → findContours', icon: 'shape' },
      { title: 'Polygon Approx', sub: 'Vertex count → shape label', icon: 'shape' },
      { title: 'Live Overlay', sub: 'Bounding boxes + labels @ low latency', icon: 'monitor' },
    ],
  },
  {
    id: 'rag-copilot',
    index: '03',
    title: 'Industrial Knowledge Copilot (RAG Assistant)',
    tagline: 'Grounded answers from technical documents',
    period: 'Jan 2026 – Present',
    award: null,
    stack: ['Python', 'LLM APIs', 'ChromaDB', 'Embeddings', 'Streamlit'],
    details: [
      'Natural-language RAG assistant for technical documents using semantic vector search in ChromaDB.',
      'Grounded LLM responses served through an interactive Streamlit UI built for non-technical users.',
    ],
    accent: '#A855F7',
    glyph: 'graph',
    links: {
      live: { label: 'Live App', url: '' }, // ← PASTE YOUR DEPLOYED LINK HERE (e.g. https://your-app.streamlit.app)
      github: { label: 'GitHub Repo', url: 'https://github.com/NEERAJ-C-cy?tab=repositories' }, // ← PASTE REPO URL HERE
      architecture: true,
    },
    architecture: [
      { title: 'Document Ingestion', sub: 'Technical docs chunked', icon: 'upload' },
      { title: 'Embeddings', sub: 'Semantic vectors per chunk', icon: 'vector' },
      { title: 'Vector Store', sub: 'ChromaDB collection', icon: 'database' },
      { title: 'Semantic Search', sub: 'Top-k retrieval per query', icon: 'search' },
      { title: 'LLM Grounding', sub: 'Context + API → answer', icon: 'brain' },
      { title: 'Streamlit UI', sub: 'Chat interface for teams', icon: 'monitor' },
    ],
  },
  {
    id: 'heart-stroke',
    index: '04',
    title: 'Heart Disease & Stroke Prediction System',
    tagline: 'Live ML-backed health risk web app',
    period: 'Jan 2026 – Present — LIVE DEPLOYED',
    award: null,
    live: true,
    stack: ['Python', 'Scikit-learn', 'Streamlit'],
    details: [
      'Live ML-backed health risk prediction web app built from user-entered clinical metrics.',
      'Trained Scikit-learn models served through a Streamlit interface that anyone can use.',
    ],
    accent: '#A855F7',
    glyph: 'pulse',
    links: {
      live: { label: 'Launch Live App ↗', url: 'https://heart-dise-prediction.streamlit.app' },
      github: { label: 'GitHub Repo', url: 'https://github.com/NEERAJ-C-cy?tab=repositories' }, // ← PASTE REPO URL HERE
      architecture: true,
    },
    architecture: [
      { title: 'Clinical Input', sub: 'Age, BP, glucose, BMI…', icon: 'form' },
      { title: 'Feature Prep', sub: 'Scaling · validation', icon: 'vector' },
      { title: 'Scikit-learn Models', sub: 'Heart + stroke risk', icon: 'brain' },
      { title: 'Risk Scoring', sub: 'Probability output', icon: 'pulse' },
      { title: 'Streamlit App', sub: 'Live on Streamlit Cloud', icon: 'cloud' },
    ],
  },
  {
    id: 'crm',
    index: '05',
    title: 'Smart Public Service CRM (PS-CRM)',
    tagline: 'Citizen complaint & service-request tracking with an officer dashboard',
    period: 'Jan 2026 – Present',
    award: 'National Level Finalist — India Innovation Challenge 2026',
    live: true,
    stack: ['Node.js', 'Express.js', 'REST APIs', 'JavaScript', 'HTML/CSS', 'Multer'],
    details: [
      'Citizen portal for submitting complaints (with optional photo uploads) across Electricity, Water, Roads, Sanitation and Police, and tracking them with a unique ID.',
      'Admin / officer dashboard that shows recent complaints, aggregated statistics and lets officers move a complaint from Received → In Progress → Resolved.',
      'Real-time analytics for total, pending and resolved complaints with breakdowns by department and area, served through an Express.js REST API (JSON) — built with a 4-person team.',
    ],
    accent: '#F59E0B',
    glyph: 'route',
    links: {
      live: { label: 'Launch Live App ↗', url: 'https://smart-public-service-crm-hackathon.vercel.app' },
      github: { label: 'GitHub Repo', url: 'https://github.com/NEERAJ-C-cy?tab=repositories' }, // ← PASTE REPO URL HERE
      architecture: true,
    },
    architecture: [
      { title: 'Citizen Complaint', sub: 'HTML form + optional photo upload', icon: 'form' },
      { title: 'Fetch API', sub: 'Browser → server request', icon: 'api' },
      { title: 'Express.js + Multer', sub: 'Routing & multipart file handling', icon: 'route' },
      { title: 'In-memory Store', sub: 'Complaint list (JSON)', icon: 'database' },
      { title: 'Officer Dashboard', sub: 'Status updates · tables · stats', icon: 'monitor' },
      { title: 'Analytics', sub: 'Totals, by department & area', icon: 'activity' },
    ],
  },
  {
    id: 'cinematch',
    index: '06',
    title: 'CineMatch: Movie Recommendation App',
    tagline: 'TF-IDF + genre-based recommendations behind a decoupled Streamlit / FastAPI stack',
    period: '', // ← PASTE THE PERIOD HERE (e.g. 'Mar 2026 – Present')
    award: null,
    live: true,
    stack: ['Python', 'Streamlit', 'FastAPI', 'TMDB API', 'Scikit-learn (TF-IDF)', 'Render'],
    details: [
      'Search movies by title or keyword, browse curated categories (Trending, Popular, Top Rated, Now Playing, Upcoming) and open detailed pages with TMDB metadata, posters and backdrops.',
      'Two recommendation strategies: TF-IDF vectors over movie text compared by similarity, and genre-based matching that doubles as a fallback when the combined request returns no usable results.',
      'Decoupled architecture — a Streamlit frontend (aap.py) talks to a FastAPI backend (main.py) on Render; reusable TF-IDF artifacts (vectorizer, matrix, movie data, indices) avoid rebuilding on every request.',
    ],
    accent: '#A855F7',
    glyph: 'film',
    links: {
      live: { label: 'Launch Live App ↗', url: 'https://movierecommendation-3hrjzhcvzt4vshr2r8go5n.streamlit.app/?view=home' },
      github: { label: 'GitHub Repo', url: 'https://github.com/NEERAJ-C-cy?tab=repositories' }, // ← PASTE REPO URL HERE
      architecture: true,
    },
    architecture: [
      { title: 'Browse / Search', sub: 'Streamlit UI (aap.py)', icon: 'search' },
      { title: 'FastAPI Layer', sub: 'main.py · /home · /tmdb/search · /movie', icon: 'api' },
      { title: 'TMDB API', sub: 'Metadata · posters · categories', icon: 'cloud' },
      { title: 'Movie Details', sub: 'GET /movie/id/{tmdb_id}', icon: 'monitor' },
      { title: 'TF-IDF Engine', sub: 'Text → vectors → similarity', icon: 'brain' },
      { title: 'Genre Fallback', sub: 'Genre matching → candidates', icon: 'route' },
      { title: 'Model Artifacts', sub: 'vectorizer · matrix · indices', icon: 'database' },
    ],
  },
  {
    id: 'student-health',
    index: '07',
    title: 'Student Health Predictor',
    tagline: 'ML web API that predicts a student\'s health from lifestyle & academic inputs',
    period: '', // ← PASTE THE PERIOD HERE (e.g. 'Aug 2026 – Present')
    award: null,
    live: true,
    stack: ['Python', 'FastAPI', 'Pydantic', 'Scikit-learn', 'Pandas', 'NumPy', 'Uvicorn', 'Render'],
    details: [
      'Machine-learning web API that predicts a student\'s health status from lifestyle and academic inputs such as sleep, activity, study hours and stress level.',
      'Strict input validation with Pydantic models (types, ranges, required fields) and a pre-trained model loaded once at startup for fast predictions.',
      'Auto-generated interactive docs (Swagger UI and ReDoc), a health-check endpoint and a deployment-ready setup with Uvicorn and optional Docker.',
    ],
    accent: '#00F0FF',
    glyph: 'heart',
    links: {
      live: { label: 'Launch Live App ↗', url: 'https://student-health-predictor-1.onrender.com/' },
      github: { label: 'GitHub Repo', url: 'https://github.com/NEERAJ-C-cy?tab=repositories' }, // ← PASTE REPO URL HERE
      architecture: true,
    },
    architecture: [
      { title: 'Student Input', sub: 'Sleep · activity · study hours · stress', icon: 'form' },
      { title: 'Pydantic Validation', sub: 'Types · ranges · required fields', icon: 'shield' },
      { title: 'Model Loader', sub: 'Pre-trained model at startup', icon: 'brain' },
      { title: 'Prediction', sub: 'scikit-learn model', icon: 'activity' },
      { title: 'JSON Response', sub: 'FastAPI route', icon: 'api' },
      { title: 'Docs & Health', sub: 'Swagger UI · ReDoc · /health', icon: 'monitor' },
    ],
  },
];

/* ----------------------------------------------------------------------------
   TIMELINE — Experience, Education, Certification & Achievements
   `kind` drives the colour: education/cert = cyan, work = violet, award = gold
   ------------------------------------------------------------------------- */
export const timeline = [
  {
    id: 'now',
    kind: 'status',
    title: 'Currently',
    org: 'B.Tech CSE (2024–2028) · open to AI/ML internships',
    period: 'Present',
    bullets: [
      'SDE Intern at QuantNexa AI while completing his B.Tech — and shipping builds across computer vision, RAG, recommendation systems and ML deployment.',
    ],
  },
  {
    id: 'quantnexa',
    kind: 'work',
    title: 'SDE Intern',
    org: 'QuantNexa AI',
    period: '2026 – Present', // ← PASTE YOUR START DATE HERE (e.g. 'Sep 2026 – Present')
    link: 'https://www.quantnexaai.com/',
    // ← ADD 2–3 BULLETS ABOUT WHAT YOU BUILD AT QUANTNEXA AI
    bullets: [
      'Software Development Engineer Intern at QuantNexa AI (quantnexaai.com).',
    ],
  },
  {
    id: 'qskill',
    kind: 'work',
    title: 'Python Intern',
    org: 'QSkill',
    period: 'Jan 2026 – Feb 2026',
    bullets: [
      'Built end-to-end speech-to-image generation scripts using the OpenAI API.',
      'Performed Pandas dataset cleaning and validation — filtering, statistical summaries and data-quality checks.',
      'Delivered guided Python mini-projects from problem definition through debugging.',
    ],
  },
  {
    id: 'btech',
    kind: 'education',
    title: 'B.Tech in Computer Science Engineering',
    org: 'Malwa Institute of Science and Technology',
    period: '2024 – 2028 · CGPA 7.91',
    bullets: ['Bachelor of Technology in Computer Science Engineering, CGPA: 7.91.'],
  },
  {
    id: 'forage',
    kind: 'cert',
    title: 'Tata Group Data Analytics Job Simulation',
    org: 'Forage · Certification',
    period: 'Certification',
    bullets: ['Hands-on exposure to data analysis and visualisation on realistic business datasets.'],
  },
  {
    id: 'expo',
    kind: 'award',
    title: '1st Place — College Project Expo 2026',
    org: 'Malwa Institute of Science and Technology',
    period: '2026',
    bullets: ['Awarded for ReTrace: Media Context Verification.'],
  },
  {
    id: 'iic',
    kind: 'award',
    title: 'National Level Finalist — India Innovation Challenge 2026',
    org: 'Smart Public Service CRM',
    period: '2026',
    bullets: ['Recognised among national finalists for the citizen complaint routing prototype.'],
  },
  {
    id: 'sih',
    kind: 'award',
    title: '2nd Prize — Smart India Hackathon 2026 (college round)',
    org: 'Crop Advisory System prototype',
    period: '2026',
    bullets: ['College-level round of Smart India Hackathon 2026.'],
  },
];

/* ----------------------------------------------------------------------------
   AI MOOD & SONG RECOMMENDER — edit the tracks freely (they are suggestions).
   `youtube` is a search query used to build a "Search on YouTube" link.
   ------------------------------------------------------------------------- */
export const moods = [
  {
    id: 'deep-focus',
    label: 'Deep Focus',
    icon: 'focus',
    color: '#00F0FF',
    tagline: 'No lyrics, no notifications, pure flow.',
    agentLine: 'Deep Focus mode. I dimmed the noise — this one keeps you in the tunnel.',
    tracks: [
      { title: 'Weightless', artist: 'Marconi Union', youtube: 'Marconi Union Weightless' },
      { title: 'Time', artist: 'Hans Zimmer', youtube: 'Hans Zimmer Time' },
      { title: 'Experience', artist: 'Ludovico Einaudi', youtube: 'Ludovico Einaudi Experience' },
      { title: 'Kerala', artist: 'Bonobo', youtube: 'Bonobo Kerala' },
    ],
  },
  {
    id: 'opencv-debugging',
    label: 'OpenCV Debugging',
    icon: 'bug',
    color: '#34D399',
    tagline: 'For the nights a bounding box refuses to sit still.',
    agentLine: 'OpenCV Debugging, huh? Breathe. This track pairs well with print(frame.shape).',
    tracks: [
      { title: 'Photosynthesis', artist: 'Carbon Based Lifeforms', youtube: 'Carbon Based Lifeforms Photosynthesis' },
      { title: 'Awake', artist: 'Tycho', youtube: 'Tycho Awake' },
      { title: 'Brokendate', artist: 'Com Truise', youtube: 'Com Truise Brokendate' },
      { title: 'Dayvan Cowboy', artist: 'Boards of Canada', youtube: 'Boards of Canada Dayvan Cowboy' },
    ],
  },
  {
    id: 'exam-sprint',
    label: 'Exam Sprint',
    icon: 'timer',
    color: '#F59E0B',
    tagline: '25-minute sprints. High BPM, higher CGPA.',
    agentLine: 'Exam Sprint! Timer set to 25 minutes — go, and I will hold the notifications.',
    tracks: [
      { title: 'Believer', artist: 'Imagine Dragons', youtube: 'Imagine Dragons Believer' },
      { title: 'Big Dawgs', artist: 'Hanumankind', youtube: 'Hanumankind Big Dawgs' },
      { title: 'HUMBLE.', artist: 'Kendrick Lamar', youtube: 'Kendrick Lamar HUMBLE' },
      { title: 'Sicko Mode', artist: 'Travis Scott', youtube: 'Travis Scott Sicko Mode' },
    ],
  },
  {
    id: 'late-night',
    label: 'Late Night Coding',
    icon: 'moon',
    color: '#A855F7',
    tagline: 'Lo-fi for the 2 a.m. "one last bug".',
    agentLine: 'Late Night Coding detected. Lo-fi on, lights low. Drink some water, human.',
    tracks: [
      { title: 'Aruarian Dance', artist: 'Nujabes', youtube: 'Nujabes Aruarian Dance' },
      { title: 'affection', artist: 'jinsang', youtube: 'jinsang affection' },
      { title: 'harbor', artist: 'tomppabeats', youtube: 'tomppabeats harbor' },
      { title: 'Snowman', artist: 'WYS', youtube: 'WYS Snowman lofi' },
    ],
  },
];

/* ----------------------------------------------------------------------------
   "ASK NEERAJ'S AI AGENT" — preset recruiter prompts.
   Answers are generated on-device from this file (see src/lib/agentBrain.js).
   ------------------------------------------------------------------------- */
export const chat = {
  intro:
    "Recruiter mode ready. I answer from Neeraj's résumé and project data — nothing leaves your browser.",
  presets: [
    "Tell me about Neeraj's OpenCV projects",
    'Show his deployed apps',
    'Why hire him for an AI/ML internship?',
    "What's his tech stack?",
    'How can I contact him?',
  ],
  placeholder: 'Ask about projects, skills, experience…',
};

export const navLinks = [
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'journey', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
];

/* Palette shared by the 3D scene and CSS (kept here so both stay in sync) */
export const palette = {
  obsidian: '#06080F',
  cyan: '#00F0FF',
  violet: '#A855F7',
  gold: '#F59E0B',
};
