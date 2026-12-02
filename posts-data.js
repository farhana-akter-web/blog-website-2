/* ==========================================================================
   Default Editorial Blog Posts Dataset
   Stored in JS so the site works seamlessly over both HTTP and file://
   ========================================================================== */

window.DEFAULT_BLOG_POSTS = [
  {
    id: "ai-native-web-architecture-2026",
    title: "Designing AI-Native Web Interfaces That Feel Effortless",
    excerpt:
      "How modern product teams move beyond chat sidebars to weave contextual intelligence directly into typography, layout, and user workflows.",
    category: "AI & Future",
    tags: ["AI", "UI/UX", "Architecture", "Product"],
    author: {
      name: "Arafat Rahman",
      role: "Principal Product Architect",
      initials: "AR",
      color: "#4f46e5",
      bio: "Arafat writes about front-end architecture, human-centered AI systems, and resilient design tokens."
    },
    date: "2026-11-28",
    readTime: 7,
    likes: 184,
    views: 4210,
    featured: true,
    cover: "assets/images/cover-ai.jpg",
    content: `
      <p>Over the past two years, nearly every web application added a glowing sparkle button in the corner. Yet the most memorable digital products rarely treat intelligence as an isolated chat box—they treat it as invisible infrastructure that reduces friction before the user even asks.</p>

      <h2>Moving Beyond the Prompt Box</h2>
      <p>Good interface design anticipates intent. Instead of forcing readers or operators to write multi-sentence prompts, AI-native interfaces surface structured suggestions, inline summaries, and smart defaults at the exact moment of decision.</p>
      <blockquote>"The best interface is one that adapts to your intent without demanding that you learn a new syntax."</blockquote>

      <h2>Three Principles for Calm Intelligence</h2>
      <ul>
        <li><strong>Progressive Disclosure:</strong> Keep primary workflows clean and reveal deeper automation only when confidence is high.</li>
        <li><strong>Reversible Actions:</strong> Every automated edit or classification should offer a one-click undo state.</li>
        <li><strong>Transparent Latency:</strong> Use subtle skeleton states and streaming feedback so the interface always feels responsive.</li>
      </ul>

      <h3>Structuring Resilient Front-End State</h3>
      <p>When combining deterministic UI state with asynchronous suggestions, isolate optimistic updates from verified server state:</p>
      <pre><code>async function applySmartSuggestion(cardId, suggestion) {
  const previous = store.snapshot(cardId);
  store.update(cardId, { ...suggestion, pending: true });
  try {
    await api.commit(cardId, suggestion);
    store.update(cardId, { pending: false });
  } catch (err) {
    store.restore(cardId, previous);
    notify("Could not apply suggestion. Restored previous state.");
  }
}</code></pre>

      <h2>Looking Ahead</h2>
      <p>Whether you are building an editorial CMS, a developer dashboard, or an e-commerce storefront, clarity remains the ultimate competitive advantage. Technology should sharpen human judgment—never clutter it.</p>
    `
  },
  {
    id: "bootstrap-5-custom-design-systems",
    title: "Crafting Bespoke Design Systems on Top of Bootstrap 5",
    excerpt:
      "Stop shipping generic templates. Learn how to pair CSS custom properties with Bootstrap's grid and utilities for a distinct editorial identity.",
    category: "Design",
    tags: ["Bootstrap", "CSS", "Design Systems", "Typography"],
    author: {
      name: "Nadia Karim",
      role: "Design Systems Lead",
      initials: "NK",
      color: "#0ea5e9",
      bio: "Nadia specializes in scalable CSS architecture, accessible color palettes, and editorial web typography."
    },
    date: "2026-11-24",
    readTime: 6,
    likes: 142,
    views: 3180,
    featured: false,
    cover: "assets/images/cover-design.jpg",
    content: `
      <p>Bootstrap 5 gives teams a battle-tested responsive grid, accessible interactive components, and consistent spacing utilities out of the box. The secret to making a Bootstrap site look custom-built lies in layering intentional typography, surface tokens, and restrained elevation on top.</p>

      <h2>Start with Surface & Accent Tokens</h2>
      <p>Rather than overriding dozens of component classes individually, define semantic CSS variables for your canvas, elevated cards, borders, and accent colors. Switching between light and dark themes then becomes instantaneous.</p>
      <pre><code>:root {
  --blog-bg: #f8fafc;
  --blog-surface: #ffffff;
  --blog-accent: #4f46e5;
}

[data-bs-theme="dark"] {
  --blog-bg: #0b1120;
  --blog-surface: #111827;
  --blog-accent: #818cf8;
}</code></pre>

      <h2>Typography Hierarchy Matters Most</h2>
      <p>Pair a crisp geometric sans-serif for navigation and metadata with generous line-height in article bodies. Keep line lengths between 60 and 75 characters for effortless long-form reading.</p>
      <blockquote>"Whitespace is not empty space—it is the breathing room that gives every headline authority."</blockquote>

      <h2>Micro-Interactions Without Bloat</h2>
      <p>A subtle 4px lift on card hover, soft border highlights, and crisp pill transitions create tactile polish without heavy JavaScript animation libraries.</p>
    `
  },
  {
    id: "modern-vanilla-js-state-patterns",
    title: "Clean Vanilla JavaScript Patterns for Interactive Web Apps",
    excerpt:
      "You don't always need a heavy framework. Discover how modular Vanilla JS, custom events, and localStorage keep static sites fast and maintainable.",
    category: "Programming",
    tags: ["JavaScript", "Frontend", "Performance", "Clean Code"],
    author: {
      name: "Tanvir Hasan",
      role: "Senior Frontend Engineer",
      initials: "TH",
      color: "#10b981",
      bio: "Tanvir builds zero-dependency browser tools, high-speed web apps, and developer education resources."
    },
    date: "2026-11-19",
    readTime: 8,
    likes: 169,
    views: 3890,
    featured: false,
    cover: "assets/images/cover-dev.jpg",
    content: `
      <p>Modern browsers ship with extraordinary native capabilities: template literals, ES modules, CSS custom properties, IntersectionObserver, and fast DOM APIs. For content-driven sites and interactive blogs, clean Vanilla JavaScript delivers instant load times and zero build friction.</p>

      <h2>Centralize State Around Pure Render Functions</h2>
      <p>Instead of scattering DOM mutations across click handlers, maintain a single state object and re-render only the affected container when filters or search queries change.</p>
      <pre><code>const state = {
  category: "All",
  search: "",
  sort: "latest"
};

function applyFilters(posts) {
  return posts
    .filter(p => state.category === "All" || p.category === state.category)
    .filter(p => p.title.toLowerCase().includes(state.search));
}</code></pre>

      <h2>Persist Reader Preferences Gracefully</h2>
      <p>Wrapping <code>localStorage</code> reads and writes in safe helper functions ensures your theme toggle, saved bookmarks, and reader comments never crash even in restricted browsing modes.</p>
      <ul>
        <li>Always parse JSON inside a <code>try/catch</code> block.</li>
        <li>Namespace storage keys (e.g., <code>lumina_blog_bookmarks</code>) to avoid collisions.</li>
        <li>Provide immediate visual feedback via non-blocking toast notifications.</li>
      </ul>
    `
  },
  {
    id: "deep-work-rituals-for-creators",
    title: "Deep Work Rituals: Building Focus in an Always-On World",
    excerpt:
      "Practical daily systems for writers, developers, and designers who want to produce meaningful work without burning out.",
    category: "Lifestyle",
    tags: ["Productivity", "Writing", "Habits", "Focus"],
    author: {
      name: "Samira Chowdhury",
      role: "Editorial Director",
      initials: "SC",
      color: "#f59e0b",
      bio: "Samira leads editorial strategy and writes essays on creative discipline, sustainable pacing, and digital minimalism."
    },
    date: "2026-11-14",
    readTime: 5,
    likes: 118,
    views: 2740,
    featured: false,
    cover: "assets/images/cover-lifestyle.jpg",
    content: `
      <p>Attention is the rarest resource in modern creative work. Between group chats, notifications, and endless feeds, an uninterrupted ninety-minute block can feel nearly impossible—unless you protect it by design.</p>

      <h2>Design Your Starting Cue</h2>
      <p>Great creative sessions rarely begin with willpower alone. A consistent physical ritual—clearing your desk, brewing coffee, closing every unrelated browser tab—signals to your brain that deep focus has started.</p>
      <blockquote>"Protect your first two hours of the morning for creation, before the rest of the world sets your agenda."</blockquote>

      <h2>Separate Drafting from Editing</h2>
      <p>When writing code or prose, trying to perfect every sentence in real time kills momentum. Give yourself permission to draft fast, then switch hats later to refine structure, edge cases, and clarity.</p>
    `
  },
  {
    id: "web-performance-core-vitals-checklist",
    title: "The Practical 2026 Checklist for Sub-Second Web Performance",
    excerpt:
      "From responsive images and font-display strategies to eliminating layout shifts—everything you need for blazing-fast pages.",
    category: "Technology",
    tags: ["Performance", "SEO", "Web", "Architecture"],
    author: {
      name: "Tanvir Hasan",
      role: "Senior Frontend Engineer",
      initials: "TH",
      color: "#10b981",
      bio: "Tanvir builds zero-dependency browser tools, high-speed web apps, and developer education resources."
    },
    date: "2026-11-10",
    readTime: 6,
    likes: 95,
    views: 2150,
    featured: false,
    cover: "assets/images/cover-dev.jpg",
    content: `
      <p>Speed is a feature readers feel before they read a single headline. Slow sites quietly erode trust, engagement, and search rankings.</p>

      <h2>Lock Down Image Aspect Ratios</h2>
      <p>Cumulative Layout Shift (CLS) often happens when cover images load without reserved dimensions. Using CSS <code>aspect-ratio: 16 / 10;</code> guarantees smooth, zero-jump rendering across every screen size.</p>

      <h2>Optimize Critical Assets First</h2>
      <ul>
        <li>Use <code>display=swap</code> on web fonts so text remains immediately readable.</li>
        <li>Lazy-load below-the-fold media with <code>loading="lazy"</code>.</li>
        <li>Keep JavaScript execution lean and defer non-critical work.</li>
      </ul>
    `
  },
  {
    id: "dark-mode-color-theory-guide",
    title: "Why Pure Black Fails: Mastering Dark Mode Color Theory",
    excerpt:
      "Learn how slate surfaces, restrained contrast ratios, and elevation layers make dark interfaces comfortable for long reading sessions.",
    category: "Design",
    tags: ["Dark Mode", "UI/UX", "CSS", "Accessibility"],
    author: {
      name: "Nadia Karim",
      role: "Design Systems Lead",
      initials: "NK",
      color: "#0ea5e9",
      bio: "Nadia specializes in scalable CSS architecture, accessible color palettes, and editorial web typography."
    },
    date: "2026-11-05",
    readTime: 5,
    likes: 131,
    views: 2980,
    featured: false,
    cover: "assets/images/cover-design.jpg",
    content: `
      <p>True <code>#000000</code> backgrounds paired with <code>#ffffff</code> text create harsh halation that fatigues readers' eyes within minutes. Professional dark themes rely on deep slate or charcoal tones that preserve depth and hierarchy.</p>

      <h2>Use Elevation Through Surface Brightness</h2>
      <p>In light mode, shadows communicate depth. In dark mode, subtle lightness steps—for example <code>#0b1120</code> for the page background and <code>#111827</code> for cards—define clear spatial layers without visual noise.</p>

      <h2>Desaturate Brand Accents Slightly</h2>
      <p>Vibrant indigo or emerald hues that look balanced on white paper can vibrate uncomfortably against dark surfaces. Shifting accents slightly lighter and softer keeps buttons readable and refined.</p>
    `
  },
  {
    id: "local-first-apps-browser-storage",
    title: "Local-First Thinking: Making Web Apps Work Offline & Instantly",
    excerpt:
      "Why storing user drafts, preferences, and reading lists directly in the browser creates a snappier, more trustworthy experience.",
    category: "Programming",
    tags: ["JavaScript", "LocalStorage", "Architecture", "Web"],
    author: {
      name: "Arafat Rahman",
      role: "Principal Product Architect",
      initials: "AR",
      color: "#4f46e5",
      bio: "Arafat writes about front-end architecture, human-centered AI systems, and resilient design tokens."
    },
    date: "2026-10-29",
    readTime: 7,
    likes: 109,
    views: 2390,
    featured: false,
    cover: "assets/images/cover-ai.jpg",
    content: `
      <p>Users shouldn't lose a thoughtful comment or blog draft because of a brief network hiccup. Local-first patterns treat browser storage as an instant primary cache, keeping interactions immediate.</p>

      <h2>Instant Feedback Loops</h2>
      <p>When a reader bookmarks an article or publishes a new post in a static publishing studio, updating local storage immediately delivers desktop-class responsiveness with zero server round-trip delay.</p>
      <pre><code>function saveBookmark(postId) {
  const saved = JSON.parse(localStorage.getItem("bookmarks") || "[]");
  if (!saved.includes(postId)) saved.push(postId);
  localStorage.setItem("bookmarks", JSON.stringify(saved));
}</code></pre>
    `
  },
  {
    id: "editorial-writing-for-engineers",
    title: "How Technical Writing Accelerates Your Engineering Career",
    excerpt:
      "Documenting what you learn clarifies your thinking, helps teammates scale, and builds long-term credibility across the industry.",
    category: "Lifestyle",
    tags: ["Writing", "Career", "Engineering", "Productivity"],
    author: {
      name: "Samira Chowdhury",
      role: "Editorial Director",
      initials: "SC",
      color: "#f59e0b",
      bio: "Samira leads editorial strategy and writes essays on creative discipline, sustainable pacing, and digital minimalism."
    },
    date: "2026-10-21",
    readTime: 4,
    likes: 88,
    views: 1920,
    featured: false,
    cover: "assets/images/cover-lifestyle.jpg",
    content: `
      <p>The clearest thinkers in any engineering organization are rarely the ones who hoard complexity—they are the ones who explain hard systems simply.</p>

      <h2>Write for Yourself Six Months Ago</h2>
      <p>You don't need to invent a brand-new algorithm to publish a valuable blog post. Explaining how you debugged a tricky layout issue or structured a clean API saves dozens of fellow developers hours of guesswork.</p>
      <blockquote>"Teaching in public turns private struggle into durable shared knowledge."</blockquote>
    `
  }
];
