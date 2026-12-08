// Static rubric data. Keep this file UI-free so it can be swapped out, versioned,
// or imported by an alternate renderer (e.g. a static HTML export or a script).

export const RUBRIC_VERSION = "2026-12";

// The search-spectrum cards name specific products. Vendors change architecture
// without notice, so the UI stamps these examples with the date they were reported.
export const SEARCH_EXAMPLES_AS_OF = "March 2026";

export const C = {
  accent: "#3b82f6", accentDark: "#1e40af", accentLight: "#dbeafe",
  dark: "#1a1a1a", darkSlate: "#1e293b",
  gray: "#6b7280", grayLight: "#f3f4f6", grayMed: "#d1d5db",
  brown: "#524727", brownMed: "#8a7a5e",
  gold: "#F1BE48", goldLight: "#fdf5e0", goldDark: "#c99a2e",
  white: "#ffffff",
  green: "#4d7c0f", greenLight: "#ecfccb",
  warning: "#b45309", warningLight: "#fef3c7",
  danger: "#b91c1c", dangerLight: "#fee2e2",
};

export const HF = "'Source Sans 3', 'Source Sans Pro', Arial, sans-serif";

export const SEARCH_SPECTRUM = [
  { id: "boolean", label: "LLM-to-Boolean", color: C.danger, desc: "The LLM converts your query into Boolean keywords and runs them against a conventional index. No semantic understanding of results. The 'horseless carriage' approach.", examples: "EBSCOhost NLS, WoS Research Assistant, most homebrew Primo AI assistants" },
  { id: "boolean_rerank", label: "Boolean + Reranking", color: C.warning, desc: "Boolean retrieval followed by a neural or embedding-based reranking step on top results. Better than pure Boolean, but the reranking window is often small (e.g., top 30).", examples: "Primo Research Assistant, WoS Smart Search" },
  { id: "hybrid", label: "Hybrid Search", color: C.accent, desc: "Combines keyword/BM25 retrieval with vector/semantic search, merging and reranking results. Can find conceptually relevant papers even without exact term matches.", examples: "Scopus AI, OpenAlex (since semantic search update)" },
  { id: "agentic", label: "Agentic / Deep Search", color: C.green, desc: "The LLM iteratively searches, evaluates results, reformulates queries, and reasons about what it finds. Superior results but slower (minutes, not seconds).", examples: "Undermind, Consensus Deep Search, Elicit, Claude with MCP tools" },
];

export const LAYERS = [
  {
    id: "source", label: "Source Base", icon: "📚",
    short: "What data does the tool draw on — and how does it search?",
    desc: "Training data from the internet, article text and metadata, class materials, or the user's own documents.",
    pitfall: "You can find yourself using a tool that has fewer sources than you suspect or need. But even with good sources, the search architecture matters enormously: a tool that just converts your query to Boolean keywords may miss relevant papers that use different terminology, while semantic or agentic search can find conceptually related work.",
    questions: [
      { id: "s1", text: "Does the tool disclose its source base?", options: ["Yes, in detail", "Partially", "No / unclear"], weights: [3, 1, 0],
        why: "Opacity about sources is itself a red flag. If a vendor won't tell you what's indexed, you can't assess coverage.",
        where: "The vendor's 'Coverage', 'Data sources', or 'About our data' page; the help center; the product FAQ.",
        ask: "Exactly which databases, publishers, and date ranges are indexed? Is there a published coverage list, and how often is it updated?" },
      { id: "s2", text: "Does the source base cover your discipline adequately?", options: ["Strong coverage", "Gaps exist", "Poor"], weights: [3, 1, 0],
        why: "A tool optimized for biomedical literature may be near-useless for humanities — and vice versa.",
        where: "Run five to ten searches where you already know the right answers, and compare against a subject database you trust.",
        ask: "How many records do you hold in my discipline? Can you run a sample query in my field so I can compare it against a database I know?" },
      { id: "s3", text: "Can you bring your own sources (documents, databases)?", options: ["Yes", "Limited", "No"], weights: [3, 1, 0],
        why: "BYO-source capability turns a generic tool into one that fits your actual workflow — and sidesteps coverage gaps.",
        where: "Look for 'Upload', 'Library', 'Connectors', or 'Integrations' inside the product, and check which pricing tier unlocks them.",
        ask: "Can I upload my own PDFs, connect a library database, or point the tool at a Zotero library? What are the size and count limits?" },
      { id: "s4", text: "Does it include peer-reviewed and gray literature?", options: ["Both", "Peer-reviewed only", "Unclear mix"], weights: [3, 2, 0],
        why: "Gray literature (reports, preprints, dissertations) is essential in many fields. 'Unclear mix' is worse than 'peer-reviewed only' because you can't calibrate trust.",
        where: "The source list; the result filters; whether preprint servers (arXiv, SSRN, OSF) and repositories show up in results.",
        ask: "Do you include preprints, reports, theses, and other gray literature? Can I filter results by document type, and is peer-review status labeled?" },
      { id: "s5", text: "How does the tool search its sources?", options: ["Semantic / hybrid / agentic search", "Boolean + reranking", "Pure Boolean"], weights: [3, 1, 0],
        hint: "Does it just convert your query to keywords, or does it understand meaning? Tools using semantic search or agentic retrieval find papers that use different terminology for the same concept.",
        why: "The 'horseless carriage' problem. A great source base wrapped in LLM-to-Boolean search still misses papers that use different terminology for the same concept.",
        where: "The vendor's technical blog, release notes, or 'How it works' page. Then test a query phrased in synonyms the literature doesn't use.",
        ask: "When I type a question, what happens next? Is it converted to keywords, run through embedding or semantic search, or handled by an iterative agent? If there is a reranking step, how many results does it consider?" },
    ],
  },
  {
    id: "model", label: "Models", icon: "🧠",
    short: "What AI models power it?",
    desc: 'Can include a mix of "fast" and "thinking" models—not always of the user\'s choosing.',
    pitfall: 'A "Mini" model may be fast and cheap, but might also be a poor reader and summarizer. Take a tool\'s article summary as an indication of interest, rather than a close reading.',
    questions: [
      { id: "m1", text: "Does the tool disclose which model(s) it uses?", options: ["Yes, specific models named", "Vague (e.g. 'proprietary AI')", "No"], weights: [3, 1, 0],
        why: "Named models let you check capability, training cutoff, and known limitations. 'Proprietary AI' is a black box.",
        where: "Terms of service, privacy policy, or a 'Technology' page; sometimes the settings menu; release notes often name a model when it changes.",
        ask: "Which model or models power each feature, and who hosts them? How will we be notified when a model changes?" },
      { id: "m2", text: "Can you choose or switch between models?", options: ["Yes", "Limited options", "No choice"], weights: [3, 1, 0],
        why: "Task-matching — a cheap fast model for triage, a reasoning model for synthesis — makes tools dramatically more useful.",
        where: "A model picker in the chat interface or settings; the pricing page, since model choice is often tier-gated.",
        ask: "Can users pick or switch models per task? Is that available on the tier we would license?" },
      { id: "m3", text: "How does the model handle long or complex documents?", options: ["Well (large context, reasoning)", "Adequately", "Poorly"], weights: [3, 1, 0],
        why: "Most research documents are long. A model that degrades at 20k tokens is unusable for full-paper analysis.",
        where: "Upload a 40-plus page paper you know well and ask about something on the last page.",
        ask: "What is the maximum document length you handle in full? Do you chunk or truncate long PDFs, and how does that affect answers?" },
      { id: "m4", text: "Does it use reasoning/thinking models for complex tasks?", options: ["Yes", "Sometimes", "No / fast models only"], weights: [3, 1, 0],
        why: "Synthesis across multiple sources is a reasoning task. Fast models summarize plausibly but miss cross-document patterns.",
        where: "Response time is a tell (seconds versus minutes). Look for a 'Deep', 'Pro', or 'Thinking' mode toggle.",
        ask: "Which tasks use reasoning models and which use fast models? Can users see or control that choice?" },
    ],
  },
  {
    id: "wrapper", label: "Wrapper", icon: "🎛️",
    short: "What's the interface and feature set?",
    desc: "The wrapper is the interface that provides the look, feel, and features that make the tool unique.",
    pitfall: "Every tool has bells and whistles that change all the time. Some are fantastic, but others may be objectively terrible or directly contrary to the educational mission.",
    questions: [
      { id: "w1", text: "Does the interface support your research workflow?", options: ["Integrates well", "Requires adaptation", "Disruptive"], weights: [3, 1, 0],
        why: "A tool you stop using after a week isn't a tool. Workflow fit beats feature count.",
        where: "The 'Integrations' page. Then run one real task end to end rather than watching a demo.",
        ask: "Does it integrate with Zotero or EndNote, Word or Google Docs, and our learning management system? Which of those are native and which are workarounds?" },
      { id: "w2", text: "Can you export results in useful formats (BibTeX, CSV, etc.)?", options: ["Yes, multiple formats", "Limited export", "No export"], weights: [3, 1, 0],
        why: "No export = vendor lock-in. Your citations should live in your reference manager, not in someone else's SaaS.",
        where: "An export or download button on results and saved lists. Open the file it produces and check what the records actually contain.",
        ask: "Which export formats do you support (BibTeX, RIS, CSV)? Can I export an entire library at once, or only item by item?" },
      { id: "w3", text: "Does the tool provide citations or source links for claims?", options: ["Always with links", "Sometimes", "Rarely or never"], weights: [3, 1, 0],
        why: "Unsourced claims can't be verified and may be hallucinated. Citations are the minimum bar for research use.",
        where: "Click every citation in a sample answer. Confirm the paper exists and says what the tool claims it says.",
        ask: "Is every generated claim linked to a specific passage in a source? What prevents fabricated references, and how do you measure that?" },
      { id: "w4", text: "Are the 'bells and whistles' genuinely useful or just noise?", options: ["Mostly useful", "Mixed", "Mostly distracting"], weights: [3, 1, 0],
        why: "Features designed to impress buyers often conflict with what users and students actually need.",
        where: "The product roadmap or changelog. Notice which features get the marketing spotlight versus which ones a working researcher would touch daily.",
        ask: "Which features see the most use? Which are scheduled for deprecation? Can institutions turn features off?" },
      { id: "w5", text: "Can you permalink or share a search, answer, or session?", options: ["Permanent shareable links", "Links expire or need a login", "Save only / no sharing"], weights: [3, 1, 0],
        why: "If you need to cite a result, turn it in, or acknowledge AI use, you need a stable link someone else can open. Many chat-style tools lose sessions, or produce links that expire or only work for the account that made them.",
        where: "Look for 'Share', 'Copy link', or 'Export conversation' on a result. Open the link in a private browser window while logged out, and try it again a week later.",
        ask: "Can users create a permanent link to a search, answer, or conversation? Do those links expire, and does the person opening them need an account?" },
      { id: "w6", text: "Can a search persist and update as new work is published?", options: ["Saved searches with alerts", "Saved, but no updates", "No — every search starts over"], weights: [3, 1, 0],
        why: "Research questions outlive a single session. Saved searches that rerun and flag new articles turn a one-time answer into ongoing awareness, the job database alerts have done for decades. Increasingly common in AI tools, but far from universal.",
        where: "Look for 'Save search', 'Alerts', 'Follow', 'Monitor', or 'Notify me'. Check whether the AI-generated answer is refreshed too, or only the list of results.",
        ask: "Can users save a search and be notified when new matching work appears? Does the AI summary update as well, or only the result list? How often does it rerun?" },
    ],
  },
];

export const VENDOR_TYPES = [
  { id: "vendor", label: "Vendor", icon: "🏢", desc: "Established SaaS providers and publishers (Clarivate, Elsevier, Instructure).", value: "Existing source bases and platforms: staying relevant and retaining institutional contracts.", where: "Existing Platform — Web of Science, Scopus, Canvas, JSTOR, Primo: Now with AI!" },
  { id: "startup", label: "Startup", icon: "🚀", desc: "New entrants outside the institutional supply chain, designing wrappers around existing models and sources.", value: "Clever wrapper features to appeal to users directly.", where: "New Websites — most startups go this route (also see Elsevier's LeapSpace)." },
  { id: "user", label: "User-Built", icon: "🛠️", desc: "Researchers, instructors, and students creating tools (often with AI assistance) to fit their needs.", value: "Awareness of their own needs creates a lean, tailored experience—perhaps at a time cost.", where: "In the Chatbot — Skills, connectors, MCP servers that add functionality to Claude or ChatGPT." },
];

export const CONSIDERATIONS = [
  { id: "sources", label: "Sufficient Sources", icon: "🔍", question: "Does this tool have—or can it get—the sources I, or my students, need?" },
  { id: "learning", label: "Learning Outcomes", icon: "🎓", question: "If I'm using this in class, does it conflict with what I want the students to learn?" },
  { id: "workflow", label: "Research Workflow", icon: "⚙️", question: "Does this tool create a useful output? Are my expectations in line with capabilities?" },
];

// Unscored due-diligence checklist. These matter for procurement but sit outside
// the three-layer framework, so they never affect the score. Each item can be
// marked "Looks fine", "Concern", or "Need to ask" (which feeds the vendor list).
export const DUE_DILIGENCE = [
  { id: "privacy", label: "Data privacy & retention", icon: "🔒",
    question: "Are queries and uploaded documents retained, and are they used to train models? Can data be deleted on request?",
    where: "Privacy policy and any data-processing addendum. Ask for the DPA in writing.",
    ask: "What user data do you retain, for how long, and is any of it used for model training? Will you sign a data-processing agreement?" },
  { id: "student", label: "Student data", icon: "🎓",
    question: "If students use this in a course, what personal data is collected, where is it stored, and who can see it?",
    where: "Privacy policy; your institution's FERPA or equivalent guidance; the vendor's education-specific terms if any.",
    ask: "What student data is collected and stored, in which jurisdiction, and how do you support institutional obligations such as FERPA?" },
  { id: "accessibility", label: "Accessibility", icon: "♿",
    question: "Is there a current accessibility conformance report (VPAT/ACR)? Does it work with a screen reader and keyboard alone?",
    where: "The vendor's accessibility page. Then try the product using only the Tab key.",
    ask: "Can you provide a current VPAT or ACR? Which known accessibility gaps are on the roadmap?" },
  { id: "cost", label: "Cost & free tier", icon: "💵",
    question: "What does the free tier actually include? Is pricing per seat or per site, and what are the escalators?",
    where: "The pricing page, read closely for tier limits. Ask for the institutional rate card.",
    ask: "What are the per-seat and site-license prices, what does the free tier include, and what are the annual price escalators?" },
  { id: "access", label: "Authentication & access", icon: "🔑",
    question: "Does it support institutional single sign-on, IP or proxy authentication, and off-campus use?",
    where: "The login screen and any 'For institutions' page. Ask your systems librarian which methods your campus supports.",
    ask: "Which authentication methods do you support (SAML/SSO, IP, proxy)? Does off-campus access work without individual accounts?" },
  { id: "terms", label: "Terms of use", icon: "📜",
    question: "Do the terms permit educational and research use, and do they restrict how outputs may be used or shared?",
    where: "Terms of service, especially sections on acceptable use, output ownership, and licensing.",
    ask: "Do your terms allow educational and research use, and who owns the outputs? Are there restrictions on publishing or sharing them?" },
  { id: "viability", label: "Vendor viability", icon: "📈",
    question: "How long has the product existed, who funds it, and what happens to your data and workflows if it shuts down?",
    where: "The 'About' page, press coverage, funding announcements. Look for a data-export or shutdown clause in the terms.",
    ask: "How is the company funded, and what is your policy for data export and notice if the product is discontinued?" },
];

export const CHECKLIST_STATUSES = [
  { id: "ok", label: "No concerns", tone: "green" },
  { id: "concern", label: "Concern", tone: "warning" },
  { id: "ask", label: "Need to ask", tone: "gray" },
];

// Default preset multipliers — apply to effective weight of each question.
// priorityLayer: applied if the question's layer is in scenario.priorities
// keyQuestion:   applied if the question id is in scenario.keyQuestions
// Both stack multiplicatively; so a priority+key question caps at 3× base weight.
export const DEFAULT_MULTIPLIERS = { priorityLayer: 1.5, keyQuestion: 2.0 };

export const SCENARIOS = [
  {
    id: "faculty", label: "Faculty Researcher", icon: "🔬",
    desc: "You need to discover, read, and synthesize literature for a research project or grant proposal.",
    priorities: ["source", "model"],
    tips: [
      "Source base is paramount — does the tool cover your discipline's journals and conferences?",
      "Search architecture matters as much as coverage. A tool with great sources but pure Boolean retrieval may miss relevant papers that use different terminology. Look for semantic or hybrid search.",
      "Model quality matters for summarization and synthesis — test it against papers you know well.",
      "Export and citation management integration can save hours; check BibTeX/RIS export.",
      "A chatbot with MCP connections to your library's databases may outperform standalone tools, and it uses agentic search by default.",
    ],
    watchFor: [
      "Tools that claim broad coverage but actually index only open-access papers",
      "Summaries that sound plausible but miss or misrepresent key findings",
      "The 'horseless carriage' problem: tools that just convert your query to Boolean keywords and call it 'AI search' — the AI is doing the easy part while the hard part (ranking) stays decades old",
      "Vendor tools that silo you into their ecosystem (e.g., Scopus results only in Elsevier tools)",
    ],
    keyQuestions: ["s2", "s4", "s5", "m3", "m4", "w2", "w6"],
  },
  {
    id: "grad", label: "Graduate Student", icon: "📖",
    desc: "You're building a literature review, managing a growing Zotero library, and learning your field's landscape.",
    priorities: ["source", "wrapper"],
    tips: [
      "You need breadth — a tool that surfaces adjacent or interdisciplinary work is especially valuable. Semantic search excels here.",
      "Citation chaining (finding what cites a paper, and what it cites) is critical for lit reviews.",
      "A lit review goes stale the day you finish it. Saved searches that alert you to new work keep it current through your defense.",
      "Wrapper features like concept mapping, tagging, and organization can accelerate your work.",
      "Be skeptical of AI-generated 'literature reviews' — use them for orientation, not as finished products.",
      "Learning to build your own tools (MCP servers, custom prompts) pays off long-term.",
    ],
    watchFor: [
      "Tools that generate confident-sounding but incomplete literature reviews",
      "Poor citation export that creates cleanup work in your reference manager",
      "Features designed to impress rather than to support deep, sustained engagement with sources",
    ],
    keyQuestions: ["s2", "s3", "s5", "w1", "w2", "w3", "w6"],
  },
  {
    id: "undergrad", label: "Undergraduate", icon: "🎒",
    desc: "You're new to research and need help finding sources, understanding articles, and building arguments.",
    priorities: ["wrapper", "model"],
    tips: [
      "The wrapper's usability matters most — can you figure it out quickly and get results?",
      "Look for tools that explain why a source is relevant, not just that it exists.",
      "Summaries can help you decide what to read, but you still need to read the actual articles.",
      "If you have to cite or acknowledge AI use in an assignment, pick a tool that gives you a link to your search or conversation you can hand in.",
      "Be cautious of tools that do too much — you're here to learn the research process.",
      "Your library likely provides access to tools; ask a librarian before paying for subscriptions.",
    ],
    watchFor: [
      "Tools that write your paper for you rather than helping you understand your sources",
      "Hallucinated citations — always verify that a paper actually exists before citing it",
      "Paywalled features that your institution may already provide through another route",
    ],
    keyQuestions: ["w1", "w3", "w4", "w5", "m1", "s1"],
  },
  {
    id: "instructor", label: "Instructor", icon: "👩‍🏫",
    desc: "You're deciding whether to recommend, require, or restrict an AI tool in your course.",
    priorities: ["wrapper", "source"],
    tips: [
      "Start with learning outcomes: does this tool support or shortcut what you want students to learn?",
      "Free tier availability matters — students shouldn't need to pay for a required tool.",
      "Transparency is key: can students see what sources the tool used and how it reached conclusions?",
      "If you ask students to acknowledge AI use, check that the tool can produce a shareable link or export of the session. Otherwise they have nothing to cite or submit.",
      "Consider whether the tool teaches transferable skills or locks students into one vendor's ecosystem.",
      "Teaching students to build tools (even simple ones) may be more valuable than teaching them to use one.",
    ],
    watchFor: [
      "Tools that bypass the learning process entirely (e.g., generating complete lit reviews from a prompt)",
      "Wrapper features that encourage shortcuts incompatible with your course objectives",
      "Vendor marketing that conflates 'engagement' with 'learning'",
      "Data privacy issues — does the tool retain student queries or uploaded documents?",
    ],
    keyQuestions: ["w4", "w3", "w5", "s1", "m1", "w1"],
  },
  {
    id: "librarian", label: "Librarian", icon: "📋",
    desc: "You're evaluating tools for institutional adoption, instruction, or consultation.",
    priorities: ["source", "model", "wrapper"],
    tips: [
      "You need to evaluate across all three layers — no shortcuts here.",
      "Pay special attention to search architecture. Ask vendors: does your AI layer just generate Boolean, or does it include semantic retrieval and reranking? The cheapest 'AI search' is often just an LLM bolted onto the same old index.",
      "Test tools against known queries where you already know the good answers — especially hard, interdisciplinary queries where keyword-only search typically fails.",
      "Document what each tool costs per seat, per institution, and what the free tier actually provides.",
      "Consider the vendor's trajectory: is this a sustainable product or a VC-funded experiment?",
      "Explore building custom tools (MCP servers, Skills) as an alternative to vendor adoption — these use agentic search by nature.",
    ],
    watchFor: [
      "The 'horseless carriage': vendors marketing LLM-to-Boolean as 'AI-powered search' when the ranking underneath is still decades-old BM25",
      "Vendor tools that duplicate existing subscriptions (e.g., an AI layer over databases you already have)",
      "Startups that may not survive long enough to justify institutional investment",
      "Perverse incentives: publishers building AI tools that keep users in their silo",
    ],
    keyQuestions: ["s1", "s2", "s4", "s5", "m1", "m2", "w2", "w3", "w5", "w6"],
  },
];

export const FUTURE_VISIONS = [
  { id: "platform", label: "Building Out Platforms", desc: "AI enhancements, great and small, to existing platforms and creating new ones.", icon: "🏗️" },
  { id: "chatbot", label: "Enhancing the Chatbots", desc: "Literature research lives in the same tool that does data analysis, coding, integrates with Word…", icon: "💬",
    take: "Chatbots win: publishers silo articles; vendors serve buyers not users; MCP creation requires intention and deliberation; users gravitate toward simpler workflows." },
];

export const INFOLIT = [
  { id: "use", label: "Teaching How to Use a Tool", icon: "📖", desc: "How to make Primo work for you in ten easy steps.",
    caveat: "Tools change; tools are hard to access outside the walled garden; many research tools aren't designed for users, but for buyers." },
  { id: "make", label: "Teaching How to Make a Tool", icon: "🔧", desc: "How can you use AI, or other tools, to make your digital life work more the way you want?",
    benefit: "You learn to identify and express your own needs, how your digital world works, and you gain a greater sense of control over your digital environment." },
];

// Helper lookups
export const layerById = (id) => LAYERS.find((l) => l.id === id);
export const scenarioById = (id) => SCENARIOS.find((s) => s.id === id);
export const findQuestion = (qId) => {
  for (const layer of LAYERS) {
    const q = layer.questions.find((qu) => qu.id === qId);
    if (q) return { ...q, layer: layer.label, layerId: layer.id, layerIcon: layer.icon };
  }
  return null;
};
