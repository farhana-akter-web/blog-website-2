/* ==========================================================================
   Shared Application Core (Theme, Storage, Bookmarks, Publish Modal, Toast)
   ========================================================================== */

(function () {
  const STORAGE_KEYS = {
    THEME: "lumina_blog_theme",
    CUSTOM_POSTS: "lumina_blog_custom_posts",
    LIKES: "lumina_blog_likes",
    BOOKMARKS: "lumina_blog_bookmarks",
    COMMENTS: "lumina_blog_comments",
    SUBSCRIBERS: "lumina_blog_subscribers"
  };

  function safeParse(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function safeSet(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDate(isoDate) {
    const d = new Date(isoDate + "T00:00:00");
    if (isNaN(d.getTime())) return isoDate;
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  }

  function slugify(text) {
    return (
      text
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "post-" + Date.now()
    );
  }

  // ---- Data Store API ----
  const BlogApp = {
    STORAGE_KEYS,
    escapeHtml,
    formatDate,

    getAllPosts() {
      const defaults = Array.isArray(window.DEFAULT_BLOG_POSTS)
        ? window.DEFAULT_BLOG_POSTS
        : [];
      const custom = safeParse(STORAGE_KEYS.CUSTOM_POSTS, []);
      const likedMap = this.getLikedMap();
      return [...custom, ...defaults].map((post) => ({
        ...post,
        userLiked: Boolean(likedMap[post.id]),
        displayLikes: (post.likes || 0) + (likedMap[post.id] ? 1 : 0)
      }));
    },

    getPostById(id) {
      return this.getAllPosts().find((p) => p.id === id) || null;
    },

    addCustomPost({ title, category, excerpt, body, authorName, tags, cover }) {
      const custom = safeParse(STORAGE_KEYS.CUSTOM_POSTS, []);
      const cleanBody = body
        .split(/\n{2,}/)
        .map((para) => `<p>${escapeHtml(para.trim()).replace(/\n/g, "<br>")}</p>`)
        .join("");

      const words = body.trim().split(/\s+/).filter(Boolean).length;
      const readTime = Math.max(1, Math.ceil(words / 180));
      const initials = (authorName || "Guest Writer")
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() || "")
        .join("") || "GW";

      const newPost = {
        id: slugify(title) + "-" + Date.now().toString(36),
        title: title.trim(),
        excerpt: excerpt.trim(),
        category,
        tags: tags.length ? tags : [category, "Community"],
        author: {
          name: authorName.trim() || "Guest Writer",
          role: "Contributing Author",
          initials,
          color: "#4f46e5",
          bio: "Community contributor sharing ideas and tutorials on Lumina Editorial."
        },
        date: new Date().toISOString().slice(0, 10),
        readTime,
        likes: 1,
        views: 1,
        featured: false,
        cover: cover || "assets/images/cover-dev.jpg",
        content: cleanBody
      };

      custom.unshift(newPost);
      safeSet(STORAGE_KEYS.CUSTOM_POSTS, custom);
      return newPost;
    },

    getLikedMap() {
      return safeParse(STORAGE_KEYS.LIKES, {});
    },

    toggleLike(postId) {
      const liked = this.getLikedMap();
      if (liked[postId]) {
        delete liked[postId];
      } else {
        liked[postId] = true;
      }
      safeSet(STORAGE_KEYS.LIKES, liked);
      return Boolean(liked[postId]);
    },

    getBookmarks() {
      return safeParse(STORAGE_KEYS.BOOKMARKS, []);
    },

    isBookmarked(postId) {
      return this.getBookmarks().includes(postId);
    },

    toggleBookmark(postId) {
      let bookmarks = this.getBookmarks();
      let added = false;
      if (bookmarks.includes(postId)) {
        bookmarks = bookmarks.filter((id) => id !== postId);
      } else {
        bookmarks.unshift(postId);
        added = true;
      }
      safeSet(STORAGE_KEYS.BOOKMARKS, bookmarks);
      this.updateBookmarkBadges();
      return added;
    },

    getComments(postId) {
      const all = safeParse(STORAGE_KEYS.COMMENTS, {});
      return all[postId] || [];
    },

    addComment(postId, { name, text }) {
      const all = safeParse(STORAGE_KEYS.COMMENTS, {});
      const list = all[postId] || [];
      const item = {
        id: "c-" + Date.now(),
        name: name.trim(),
        text: text.trim(),
        createdAt: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric"
        })
      };
      list.unshift(item);
      all[postId] = list;
      safeSet(STORAGE_KEYS.COMMENTS, all);
      return list;
    },

    subscribeEmail(email) {
      const list = safeParse(STORAGE_KEYS.SUBSCRIBERS, []);
      if (list.includes(email.toLowerCase())) {
        return { ok: true, already: true };
      }
      list.push(email.toLowerCase());
      safeSet(STORAGE_KEYS.SUBSCRIBERS, list);
      return { ok: true, already: false };
    },

    showToast(message, type = "primary") {
      let container = document.getElementById("globalToastContainer");
      if (!container) {
        container = document.createElement("div");
        container.id = "globalToastContainer";
        container.className = "toast-container position-fixed bottom-0 start-50 translate-middle-x p-3";
        container.style.zIndex = "1090";
        document.body.appendChild(container);
      }

      const bgClass =
        type === "success"
          ? "text-bg-success"
          : type === "warning"
          ? "text-bg-warning"
          : type === "danger"
          ? "text-bg-danger"
          : "text-bg-dark";

      const toastEl = document.createElement("div");
      toastEl.className = `toast align-items-center ${bgClass} border-0 shadow-lg`;
      toastEl.setAttribute("role", "alert");
      toastEl.innerHTML = `
        <div class="d-flex">
          <div class="toast-body fw-medium">${escapeHtml(message)}</div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
        </div>
      `;
      container.appendChild(toastEl);

      if (window.bootstrap && window.bootstrap.Toast) {
        const instance = new window.bootstrap.Toast(toastEl, { delay: 2600 });
        instance.show();
        toastEl.addEventListener("hidden.bs.toast", () => toastEl.remove());
      } else {
        setTimeout(() => toastEl.remove(), 2600);
      }
    },

    // ---- Theme Handling ----
    initTheme() {
      const saved = safeParse(STORAGE_KEYS.THEME, null);
      const prefersDark =
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;
      const theme = saved || (prefersDark ? "dark" : "light");
      this.applyTheme(theme);

      document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const current =
            document.documentElement.getAttribute("data-bs-theme") || "light";
          const next = current === "dark" ? "light" : "dark";
          this.applyTheme(next);
          safeSet(STORAGE_KEYS.THEME, next);
        });
      });
    },

    applyTheme(theme) {
      document.documentElement.setAttribute("data-bs-theme", theme);
      document.querySelectorAll("[data-theme-icon]").forEach((icon) => {
        icon.className =
          theme === "dark" ? "bi bi-sun-fill" : "bi bi-moon-stars-fill";
      });
    },

    updateBookmarkBadges() {
      const count = this.getBookmarks().length;
      document.querySelectorAll("[data-bookmark-count]").forEach((badge) => {
        badge.textContent = count;
        badge.classList.toggle("d-none", count === 0);
      });
    },

    renderBookmarksModal() {
      const listEl = document.getElementById("savedBookmarksList");
      if (!listEl) return;
      const ids = this.getBookmarks();
      const posts = ids.map((id) => this.getPostById(id)).filter(Boolean);

      if (!posts.length) {
        listEl.innerHTML = `
          <div class="text-center py-4 text-body-secondary">
            <i class="bi bi-bookmark fs-1 d-block mb-2 opacity-50"></i>
            <p class="mb-0">No saved articles yet. Click the bookmark icon on any story to read it later.</p>
          </div>
        `;
        return;
      }

      listEl.innerHTML = posts
        .map(
          (p) => `
          <div class="d-flex align-items-center justify-content-between gap-3 p-2 rounded-3 border mb-2">
            <div class="d-flex align-items-center gap-3 overflow-hidden">
              <img src="${escapeHtml(p.cover)}" alt="" width="56" height="44" class="rounded object-fit-cover flex-shrink-0">
              <div class="overflow-hidden">
                <a href="post.html?id=${encodeURIComponent(p.id)}" class="fw-semibold text-decoration-none text-body d-block text-truncate">${escapeHtml(p.title)}</a>
                <small class="text-body-secondary">${escapeHtml(p.category)} · ${p.readTime} min read</small>
              </div>
            </div>
            <button type="button" class="btn btn-sm btn-outline-danger flex-shrink-0" data-remove-bookmark="${escapeHtml(p.id)}" title="Remove bookmark">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        `
        )
        .join("");

      listEl.querySelectorAll("[data-remove-bookmark]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-remove-bookmark");
          this.toggleBookmark(id);
          this.renderBookmarksModal();
          document.dispatchEvent(new CustomEvent("blog:stateChanged"));
        });
      });
    },

    initGlobalUI() {
      this.initTheme();
      this.updateBookmarkBadges();

      // Back to top button
      const topBtn = document.getElementById("backToTopBtn");
      if (topBtn) {
        window.addEventListener("scroll", () => {
          topBtn.classList.toggle("show", window.scrollY > 360);
        });
        topBtn.addEventListener("click", () => {
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      }

      // Bookmarks modal refresh on open
      const bookmarksModal = document.getElementById("bookmarksModal");
      if (bookmarksModal) {
        bookmarksModal.addEventListener("show.bs.modal", () => {
          this.renderBookmarksModal();
        });
      }

      // Write Post Form
      const writeForm = document.getElementById("writePostForm");
      if (writeForm) {
        writeForm.addEventListener("submit", (e) => {
          e.preventDefault();
          const title = document.getElementById("newPostTitle").value.trim();
          const category = document.getElementById("newPostCategory").value;
          const authorName = document.getElementById("newPostAuthor").value.trim();
          const cover = document.getElementById("newPostCover").value;
          const tagsRaw = document.getElementById("newPostTags").value;
          const excerpt = document.getElementById("newPostExcerpt").value.trim();
          const body = document.getElementById("newPostBody").value.trim();

          if (!title || !excerpt || !body) {
            this.showToast("Please fill in the title, summary, and article content.", "warning");
            return;
          }

          const tags = tagsRaw
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
            .slice(0, 5);

          const created = this.addCustomPost({
            title,
            category,
            excerpt,
            body,
            authorName,
            tags,
            cover
          });

          writeForm.reset();
          const modalEl = document.getElementById("writePostModal");
          if (modalEl && window.bootstrap) {
            const modal = window.bootstrap.Modal.getInstance(modalEl);
            modal && modal.hide();
          }
          this.showToast("Article published successfully!", "success");
          document.dispatchEvent(
            new CustomEvent("blog:postCreated", { detail: created })
          );
        });
      }

      // Footer / Sidebar Newsletter forms
      document.querySelectorAll("[data-newsletter-form]").forEach((form) => {
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const input = form.querySelector("input[type='email']");
          const email = input ? input.value.trim() : "";
          if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            this.showToast("Please enter a valid email address.", "warning");
            return;
          }
          const res = this.subscribeEmail(email);
          form.reset();
          this.showToast(
            res.already
              ? "You are already subscribed to our weekly digest!"
              : "Welcome aboard! Weekly stories will land in your inbox.",
            "success"
          );
        });
      });
    }
  };

  window.BlogApp = BlogApp;
  document.addEventListener("DOMContentLoaded", () => BlogApp.initGlobalUI());
})();
