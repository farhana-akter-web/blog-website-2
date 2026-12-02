/* ==========================================================================
   Single Article Page Controller (Reader, TOC, Progress, Likes, Comments)
   ========================================================================== */

(function () {
  function getQueryParam(name) {
    const params = new URLSearchParams(window.location.search);
    return params.get(name);
  }

  function buildTableOfContents(articleBodyEl, tocContainer) {
    if (!articleBodyEl || !tocContainer) return;
    const headings = articleBodyEl.querySelectorAll("h2, h3");
    if (!headings.length) {
      tocContainer.closest(".sidebar-widget")?.classList.add("d-none");
      return;
    }

    const items = [];
    headings.forEach((h, i) => {
      const id = "section-" + (i + 1);
      h.id = id;
      const indent = h.tagName === "H3" ? "ps-3" : "";
      items.push(
        `<a href="#${id}" class="toc-link ${indent}">${window.BlogApp.escapeHtml(h.textContent)}</a>`
      );
    });
    tocContainer.innerHTML = items.join("");
  }

  function setupReadingProgress(articleEl) {
    const bar = document.getElementById("readingProgress");
    if (!bar || !articleEl) return;

    const update = () => {
      const rect = articleEl.getBoundingClientRect();
      const total = articleEl.offsetHeight - window.innerHeight * 0.6;
      const scrolled = Math.max(0, -rect.top + 80);
      const pct = total > 0 ? Math.min(100, (scrolled / total) * 100) : 100;
      bar.style.width = pct.toFixed(1) + "%";
    };

    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  function renderComments(postId) {
    const listEl = document.getElementById("commentsList");
    const countEl = document.getElementById("commentsCount");
    if (!listEl) return;

    const comments = window.BlogApp.getComments(postId);
    if (countEl) countEl.textContent = comments.length;

    if (!comments.length) {
      listEl.innerHTML = `
        <div class="text-body-secondary small py-3">
          No comments yet. Start the discussion below!
        </div>
      `;
      return;
    }

    const { escapeHtml } = window.BlogApp;
    listEl.innerHTML = comments
      .map(
        (c) => `
      <div class="p-3 rounded-3 border mb-3" style="background-color: var(--blog-surface-muted);">
        <div class="d-flex align-items-center justify-content-between mb-1">
          <span class="fw-semibold small">${escapeHtml(c.name)}</span>
          <span class="text-body-secondary" style="font-size:0.75rem">${escapeHtml(c.createdAt)}</span>
        </div>
        <p class="mb-0 small">${escapeHtml(c.text)}</p>
      </div>
    `
      )
      .join("");
  }

  function initPostPage() {
    const allPosts = window.BlogApp.getAllPosts();
    const id = getQueryParam("id");
    const post = (id && window.BlogApp.getPostById(id)) || allPosts[0];

    if (!post) return;
    document.title = `${post.title} — Lumina Editorial`;

    const { escapeHtml, formatDate } = window.BlogApp;
    const headerEl = document.getElementById("articleHeader");
    const bodyEl = document.getElementById("articleBody");
    const authorCardEl = document.getElementById("authorBioCard");
    const relatedEl = document.getElementById("relatedPostsGrid");

    if (headerEl) {
      headerEl.innerHTML = `
        <div class="d-flex flex-wrap align-items-center gap-2 mb-3">
          <a href="index.html" class="text-decoration-none small text-body-secondary">
            <i class="bi bi-arrow-left me-1"></i>All Articles
          </a>
          <span class="text-body-tertiary">/</span>
          <span class="category-badge">${escapeHtml(post.category)}</span>
        </div>
        <h1 class="display-5 fw-bold lh-sm mb-3">${escapeHtml(post.title)}</h1>
        <p class="lead text-body-secondary mb-4">${escapeHtml(post.excerpt)}</p>

        <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 py-3 border-top border-bottom mb-4">
          <div class="d-flex align-items-center gap-3">
            <span class="avatar-circle" style="width:42px;height:42px;background-color:${escapeHtml(post.author.color)}">${escapeHtml(post.author.initials)}</span>
            <div>
              <div class="fw-bold">${escapeHtml(post.author.name)}</div>
              <div class="small text-body-secondary">${escapeHtml(post.author.role)} · ${formatDate(post.date)} · ${post.readTime} min read</div>
            </div>
          </div>

          <div class="d-flex align-items-center gap-2">
            <button type="button" class="btn btn-sm btn-outline-secondary rounded-pill px-3" id="postLikeBtn">
              <i class="bi ${post.userLiked ? "bi-heart-fill text-danger" : "bi-heart"} me-1"></i>
              <span id="postLikeCount">${post.displayLikes}</span>
            </button>
            <button type="button" class="btn btn-sm btn-outline-secondary rounded-pill px-3" id="postBookmarkBtn">
              <i class="bi ${window.BlogApp.isBookmarked(post.id) ? "bi-bookmark-fill text-primary" : "bi-bookmark"} me-1"></i>
              <span>${window.BlogApp.isBookmarked(post.id) ? "Saved" : "Save"}</span>
            </button>
            <button type="button" class="btn btn-sm btn-outline-secondary rounded-pill px-3" id="copyLinkBtn">
              <i class="bi bi-share me-1"></i> Share
            </button>
          </div>
        </div>

        <div class="rounded-4 overflow-hidden mb-4 border shadow-sm">
          <img src="${escapeHtml(post.cover)}" alt="${escapeHtml(post.title)}" class="w-100 object-fit-cover" style="max-height:460px;">
        </div>
      `;
    }

    if (bodyEl) {
      const tagsMarkup = (post.tags || [])
        .map((t) => `<span class="tag-chip">#${escapeHtml(t)}</span>`)
        .join(" ");

      bodyEl.innerHTML = `
        <div class="article-prose">${post.content}</div>
        <div class="d-flex flex-wrap align-items-center gap-2 pt-4 mt-4 border-top">
          <span class="small fw-semibold text-body-secondary me-1">Tags:</span>
          ${tagsMarkup}
        </div>
      `;

      buildTableOfContents(bodyEl, document.getElementById("articleToc"));
      setupReadingProgress(bodyEl);
    }

    if (authorCardEl) {
      authorCardEl.innerHTML = `
        <div class="d-flex align-items-start gap-3">
          <span class="avatar-circle" style="width:52px;height:52px;font-size:1rem;background-color:${escapeHtml(post.author.color)}">${escapeHtml(post.author.initials)}</span>
          <div>
            <div class="small text-uppercase fw-bold text-body-secondary">Written by</div>
            <h3 class="h5 fw-bold mb-1">${escapeHtml(post.author.name)}</h3>
            <div class="small text-primary mb-2">${escapeHtml(post.author.role)}</div>
            <p class="small text-body-secondary mb-0">${escapeHtml(post.author.bio)}</p>
          </div>
        </div>
      `;
    }

    // Bind interactive actions
    const likeBtn = document.getElementById("postLikeBtn");
    if (likeBtn) {
      likeBtn.addEventListener("click", () => {
        const isNowLiked = window.BlogApp.toggleLike(post.id);
        const updated = window.BlogApp.getPostById(post.id);
        likeBtn.innerHTML = `
          <i class="bi ${isNowLiked ? "bi-heart-fill text-danger" : "bi-heart"} me-1"></i>
          <span>${updated.displayLikes}</span>
        `;
      });
    }

    const bookmarkBtn = document.getElementById("postBookmarkBtn");
    if (bookmarkBtn) {
      bookmarkBtn.addEventListener("click", () => {
        const added = window.BlogApp.toggleBookmark(post.id);
        bookmarkBtn.innerHTML = `
          <i class="bi ${added ? "bi-bookmark-fill text-primary" : "bi-bookmark"} me-1"></i>
          <span>${added ? "Saved" : "Save"}</span>
        `;
        window.BlogApp.showToast(
          added ? "Article bookmarked!" : "Removed from bookmarks.",
          "primary"
        );
      });
    }

    const copyBtn = document.getElementById("copyLinkBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          window.BlogApp.showToast("Article link copied to clipboard!", "success");
        } catch {
          window.BlogApp.showToast("Copy the URL from your browser address bar to share.", "primary");
        }
      });
    }

    // Related posts
    if (relatedEl) {
      const related = allPosts
        .filter((p) => p.id !== post.id)
        .sort((a, b) => (a.category === post.category ? -1 : 1))
        .slice(0, 3);

      relatedEl.innerHTML = related
        .map(
          (r) => `
        <div class="col-md-4">
          <article class="post-card">
            <a href="post.html?id=${encodeURIComponent(r.id)}" class="post-card-img-wrap d-block">
              <img src="${escapeHtml(r.cover)}" alt="${escapeHtml(r.title)}" loading="lazy">
            </a>
            <div class="post-card-body">
              <span class="category-badge mb-2 align-self-start">${escapeHtml(r.category)}</span>
              <h3 class="h6 mb-2">
                <a href="post.html?id=${encodeURIComponent(r.id)}" class="post-card-title">${escapeHtml(r.title)}</a>
              </h3>
              <div class="mt-auto small text-body-secondary">${formatDate(r.date)} · ${r.readTime} min read</div>
            </div>
          </article>
        </div>
      `
        )
        .join("");
    }

    // Comments
    renderComments(post.id);
    const commentForm = document.getElementById("commentForm");
    if (commentForm) {
      commentForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("commentName").value.trim();
        const text = document.getElementById("commentText").value.trim();
        if (!name || !text) {
          window.BlogApp.showToast("Please enter both your name and comment.", "warning");
          return;
        }
        window.BlogApp.addComment(post.id, { name, text });
        commentForm.reset();
        renderComments(post.id);
        window.BlogApp.showToast("Comment posted!", "success");
      });
    }
  }

  document.addEventListener("DOMContentLoaded", initPostPage);
})();
