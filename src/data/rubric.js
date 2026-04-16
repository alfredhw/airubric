// Static rubric data. Keep this file UI-free so it can be swapped out, versioned,
// or imported by an alternate renderer (e.g. a static HTML export or a script).

export const RUBRIC_VERSION = "2026-04";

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
      { id: "s1", text: "Does the tool disclose its source base?", options: ["Yes, in detail", "Partially", "No / unclear"], weights: [3, 1, 0], why: "Opacity about sources is itself a red flag. If a vendor won't tell you what's indexed, you can't assess coverage." },
      { id: "s2", text: "Does the source base cover your discipline adequately?", options: ["Strong coverage", "Gaps exist", "Poor or unknown"], weights: [3, 1, 0], why: "A tool optimized for biomedical literature may be near-useless for humanities — and vice versa." },
      { id: "s3", text: "Can you bring your own sources (documents, databases)?", options: ["Yes", "Limited", "No"], weights: [3, 1, 0], why: "BYO-source capability turns a generic tool into one that fits your actual workflow — and sidesteps coverage gaps." },
      { id: "s4", text: "Does it include peer-reviewed and gray literature?", options: ["Both", "Peer-reviewed only", "Unclear mix"], weights: [3, 2, 0], why: "Gray literature (reports, preprints, dissertations) is essential in many fields. 'Unclear mix' is worse than 'peer-reviewed only' because you can't calibrate trust." },
      { id: "s5", text: "How does the tool search its sources?", options: ["Semantic / hybrid / agentic search", "Boolean + reranking", "Pure Boolean or unclear"], weights: [3, 1, 0],
        hint: "Does it just convert your query to keywords, or does it understand meaning? Tools using semantic search or agentic retrieval find papers that use different terminology for the same concept.",
        why: "The 'horseless carriage' problem. A great source base wrapped in LLM-to-Boolean search still misses papers that use different terminology for the same concept." },
    ],
  },
  {
    id: "model", label: "Models", icon: "🧠",
    short: "What AI models power it?",
    desc: 'Can include a mix of "fast" and "thinking" models—not always of the user\'s choosing.',
    pitfall: 'A "Mini" model may be fast and cheap, but might also be a poor reader and summarizer. Take a tool\'s article summary as an indication of interest, rather than a close reading.',
    questions: [
      { id: "m1", text: "Does the tool disclose which model(s) it uses?", options: ["Yes, specific models named", "Vague (e.g. 'proprietary AI')", "No"], weights: [3, 1, 0], why: "Named models let you check capability, training cutoff, and known limitations. 'Proprietary AI' is a black box." },
      { id: "m2", text: "Can you choose or switch between models?", options: ["Yes", "Limited options", "No choice"], weights: [3, 1, 0], why: "Task-matching — a cheap fast model for triage, a reasoning model for synthesis — makes tools dramatically more useful." },
      { id: "m3", text: "How does the model handle long or complex documents?", options: ["Well (large context, reasoning)", "Adequately", "Poorly or untested"], weights: [3, 1, 0], why: "Most research documents are long. A model that degrades at 20k tokens is unusable for full-paper analysis." },
      { id: "m4", text: "Does it use reasoning/thinking models for complex tasks?", options: ["Yes", "Sometimes", "No / fast models only"], weights: [3, 1, 0], why: "Synthesis across multiple sources is a reasoning task. Fast models summarize plausibly but miss cross-document patterns." },
    ],
  },
  {
    id: "wrapper", label: "Wrapper", icon: "🎛️",
    short: "What's the interface and feature set?",
    desc: "The wrapper is the interface that provides the look, feel, and features that make the tool unique.",
    pitfall: "Every tool has bells and whistles that change all the time. Some are fantastic, but others may be objectively terrible or directly contrary to the educational mission.",
    questions: [
      { id: "w1", text: "Does the interface support your research workflow?", options: ["Integrates well", "Requires adaptation", "Disruptive"], weights: [3, 1, 0], why: "A tool you stop using after a week isn't a tool. Workflow fit beats feature count." },
      { id: "w2", text: "Can you export results in useful formats (BibTeX, CSV, etc.)?", options: ["Yes, multiple formats", "Limited export", "No export"], weights: [3, 1, 0], why: "No export = vendor lock-in. Your citations should live in your reference manager, not in someone else's SaaS." },
      { id: "w3", text: "Does the tool provide citations or source links for claims?", options: ["Always with links", "Sometimes", "Rarely or never"], weights: [3, 1, 0], why: "Unsourced claims can't be verified and may be hallucinated. Citations are the minimum bar for research use." },
      { id: "w4", text: "Are the 'bells and whistles' genuinely useful or just noise?", options: ["Mostly useful", "Mixed", "Mostly distracting"], weights: [3, 1, 0], why: "Features designed to impress buyers often conflict with what users and students actually need." },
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
    keyQuestions: ["s2", "s4", "s5", "m3", "m4", "w2"],
  },
  {
    id: "grad", label: "Graduate Student", icon: "📖",
    desc: "You're building a literature review, managing a growing Zotero library, and learning your field's landscape.",
    priorities: ["source", "wrapper"],
    tips: [
      "You need breadth — a tool that surfaces adjacent or interdisciplinary work is especially valuable. Semantic search excels here.",
      "Citation chaining (finding what cites a paper, and what it cites) is critical for lit reviews.",
      "Wrapper features like concept mapping, tagging, and organization can accelerate your work.",
      "Be skeptical of AI-generated 'literature reviews' — use them for orientation, not as finished products.",
      "Learning to build your own tools (MCP servers, custom prompts) pays off long-term.",
    ],
    watchFor: [
      "Tools that generate confident-sounding but incomplete literature reviews",
      "Poor citation export that creates cleanup work in your reference manager",
      "Features designed to impress rather than to support deep, sustained engagement with sources",
    ],
    keyQuestions: ["s2", "s3", "s5", "w1", "w2", "w3"],
  },
  {
    id: "undergrad", label: "Undergraduate", icon: "🎒",
    desc: "You're new to research and need help finding sources, understanding articles, and building arguments.",
    priorities: ["wrapper", "model"],
    tips: [
      "The wrapper's usability matters most — can you figure it out quickly and get results?",
      "Look for tools that explain why a source is relevant, not just that it exists.",
      "Summaries can help you decide what to read, but you still need to read the actual articles.",
      "Be cautious of tools that do too much — you're here to learn the research process.",
      "Your library likely provides access to tools; ask a librarian before paying for subscriptions.",
    ],
    watchFor: [
      "Tools that write your paper for you rather than helping you understand your sources",
      "Hallucinated citations — always verify that a paper actually exists before citing it",
      "Paywalled features that your institution may already provide through another route",
    ],
    keyQuestions: ["w1", "w3", "w4", "m1", "s1"],
  },
  {
    id: "instructor", label: "Instructor", icon: "👩‍🏫",
    desc: "You're deciding whether to recommend, require, or restrict an AI tool in your course.",
    priorities: ["wrapper", "source"],
    tips: [
      "Start with learning outcomes: does this tool support or shortcut what you want students to learn?",
      "Free tier availability matters — students shouldn't need to pay for a required tool.",
      "Transparency is key: can students see what sources the tool used and how it reached conclusions?",
      "Consider whether the tool teaches transferable skills or locks students into one vendor's ecosystem.",
      "Teaching students to build tools (even simple ones) may be more valuable than teaching them to use one.",
    ],
    watchFor: [
      "Tools that bypass the learning process entirely (e.g., generating complete lit reviews from a prompt)",
      "Wrapper features that encourage shortcuts incompatible with your course objectives",
      "Vendor marketing that conflates 'engagement' with 'learning'",
      "Data privacy issues — does the tool retain student queries or uploaded documents?",
    ],
    keyQuestions: ["w4", "w3", "s1", "m1", "w1"],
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
    keyQuestions: ["s1", "s2", "s4", "s5", "m1", "m2", "w2", "w3"],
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
