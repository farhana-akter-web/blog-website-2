/* ==========================================================================
   Homepage Controller (Hero, Filters, Search, Sort, Pagination, Sidebar)
   ========================================================================== */

(function () {
  const PAGE_SIZE = 4;

  const state = {
    category: "All",
    tag: "",
    search: "",
    sort: "latest",
    visibleCount: PAGE_SIZE
  };

  function getFilteredPosts() {
    const all = window.BlogApp.getAllPosts();
    const q = state.search.trim().toLowerCase();

    let list = all.filter((post) => {
      const catMatch = state.category === "All" || post.category === state.category;
      const tagMatch =
        !state.tag ||
        (Array.isArray(post.tags) &&
          post.tags.some((t) => t.toLowerCase() === state.tag.toLowerCase()));
      const searchMatch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.author.name.toLowerCase().includes(q) ||
        (post.tags || []).some((t) => t.toLowerCase().includes(q));
      return catMatch && tagMatch && searchMatch;
    });

    if (state.sort === "popular") {
      list.sort((a, b) => b.displayLikes - a.displayLikes);
    } else if (state.sort === "quick") {
      list.sort((a, b) => a.readTime - b.readTime);
    } else {
      list.sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    return list;
  }

  function renderHero() {
    const heroFeaturedEl = document.getElementById("heroFeaturedContainer");
    const heroSpotlightEl = document.getElementById("heroSpotlightContainer");
    if (!heroFeaturedEl || !heroSpotlightEl) return;

    const posts = window.BlogApp.getAllPosts();
    if (!posts.length) return;

    const featured = posts.find((p) => p.featured) || posts[0];
    const spotlights = posts.filter((p) => p.id !== featured.id).slice(0, 3);
    const { escapeHtml, formatDate } = window.BlogApp;

    heroFeaturedEl.innerHTML = `
      <article class="hero-featured-card">
        <div class="row g-0 align-items-stretch">
          <div class="col-lg-6">
            <a href="post.html?id=${encodeURIComponent(featured.id)}" class="d-block h-100">
              <img src="${escapeHtml(featured.cover)}" alt="${escapeHtml(featured.title)}" class="hero-featured-img">
            </a>
          </div>
          <div class="col-lg-6 d-flex flex-column justify-content-between p-4 p-xl-5">
            <div>
              <div class="d-flex align-items-center justify-content-between mb-3">
                <span class="category-badge">
                  <i class="bi bi-stars"></i> Featured · ${escapeHtml(featured.category)}
                </span>
                <span class="small text-body-secondary">
                  <i class="bi bi-clock me-1"></i>${featured.readTime} min read
                </span>
              </div>
              <h1 class="h2 fw-bold mb-3 lh-sm">
                <a href="post.html?id=${encodeURIComponent(featured.id)}" class="text-decoration-none text-body">
                  ${escapeHtml(featured.title)}
                </a>
              </h1>
              <p class="text-body-secondary mb-4">${escapeHtml(featured.excerpt)}</p>
            </div>
            <div class="d-flex align-items-center justify-content-between pt-3 border-top">
              <div class="d-flex align-items-center gap-2">
                <span class="avatar-circle" style="background-color:${escapeHtml(featured.author.color)}">${escapeHtml(featured.author.initials)}</span>
                <div>
                  <div class="fw-semibold small">${escapeHtml(featured.author.name)}</div>
                  <div class="text-body-secondary" style="font-size:0.76rem">${formatDate(featured.date)}</div>
                </div>
              </div>
              <a href="post.html?id=${encodeURIComponent(featured.id)}" class="btn btn-accent rounded-pill px-4">
                Read Story <i class="bi bi-arrow-right ms-1"></i>
              </a>
            </div>
          </div>
        </div>
      </article>
    `;

    heroSpotlightEl.innerHTML = spotlights
      .map(
        (post) => `
      <a href="post.html?id=${encodeURIComponent(post.id)}" class="spotlight-item d-flex align-items-center gap-3 text-decoration-none">
        <img src="${escapeHtml(post.cover)}" alt="${escapeHtml(post.title)}" class="spotlight-thumb">
        <div class="overflow-hidden">
          <div class="text-uppercase fw-bold mb-1" style="font-size:0.7rem;color:var(--blog-accent);letter-spacing:0.05em;">
            ${escapeHtml(post.category)}
          </div>
          <h3 class="h6 fw-bold text-body mb-1 text-truncate">${escapeHtml(post.title)}</h3>
          <div class="small text-body-secondary">${formatDate(post.date)} · ${post.readTime} min read</div>
        </div>
      </a>
    `
      )
      .join("");
  }

  function renderCategoryFilters() {
    const wrap = document.getElementById("categoryFilterBar");
    if (!wrap) return;

    const posts = window.BlogApp.getAllPosts();
    const categories = ["All", ...new Set(posts.map((p) => p.category))];

    wrap.innerHTML = categories
      .map(
        (cat) => `
      <button type="button" class="filter-pill ${state.category === cat ? "active" : ""}" data-cat="${window.BlogApp.escapeHtml(cat)}">
        ${window.BlogApp.escapeHtml(cat)}
      </button>
    `
      )
      .join("");

    wrap.querySelectorAll("[data-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.category = btn.getAttribute("data-cat");
        state.visibleCount = PAGE_SIZE;
        renderCategoryFilters();
        renderPostsGrid();
      });
    });
  }

  function renderPostsGrid() {
    const grid = document.getElementById("postsGrid");
    const countLabel = document.getElementById("resultsCountLabel");
    const loadMoreBtn = document.getElementById("loadMoreBtn");
    const activeTagBanner = document.getElementById("activeTagFilterBanner");
    if (!grid) return;

    const filtered = getFilteredPosts();
    const visible = filtered.slice(0, state.visibleCount);
    const { escapeHtml, formatDate, isBookmarked } = window.BlogApp;

    if (countLabel) {
      countLabel.textContent = `Showing ${visible.length} of ${filtered.length} ${
        filtered.length === 1 ? "article" : "articles"
      }`;
    }

    if (activeTagBanner) {
      if (state.tag) {
        activeTagBanner.classList.remove("d-none");
        activeTagBanner.innerHTML = `
          <span>Filtered by tag: <strong>#${escapeHtml(state.tag)}</strong></span>
          <button type="button" class="btn btn-sm btn-link text-decoration-none p-0 ms-2" id="clearTagBtn">Clear</button>
        `;
        document.getElementById("clearTagBtn").addEventListener("click", () => {
          state.tag = "";
          renderSidebar();
          renderPostsGrid();
        });
      } else {
        activeTagBanner.classList.add("d-none");
      }
    }

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="col-12">
          <div class="surface-card p-5 text-center">
            <i class="bi bi-journal-x fs-1 text-body-secondary opacity-50 d-block mb-3"></i>
            <h3 class="h5 fw-bold mb-2">No matching articles found</h3>
            <p class="text-body-secondary mb-3">Try clearing your search query or selecting another category.</p>
            <button type="button" class="btn btn-accent rounded-pill px-4" id="resetFiltersBtn">Reset All Filters</button>
          </div>
        </div>
      `;
      if (loadMoreBtn) loadMoreBtn.classList.add("d-none");
      document.getElementById("resetFiltersBtn").addEventListener("click", () => {
        state.category = "All";
        state.tag = "";
        state.search = "";
        const searchInput = document.getElementById("searchPostsInput");
        if (searchInput) searchInput.value = "";
        renderCategoryFilters();
        renderSidebar();
        renderPostsGrid();
      });
      return;
    }

    grid.innerHTML = visible
      .map((post) => {
        const bookmarked = isBookmarked(post.id);
        return `
        <div class="col-md-6 animate-fade-up">
          <article class="post-card">
            <a href="post.html?id=${encodeURIComponent(post.id)}" class="post-card-img-wrap d-block">
              <img src="${escapeHtml(post.cover)}" alt="${escapeHtml(post.title)}" loading="lazy">
            </a>
            <div class="post-card-body">
              <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
                <span class="category-badge">${escapeHtml(post.category)}</span>
                <span class="small text-body-secondary">${post.readTime} min read</span>
              </div>
              <h2 class="h5 mb-2">
                <a href="post.html?id=${encodeURIComponent(post.id)}" class="post-card-title">${escapeHtml(post.title)}</a>
              </h2>
              <p class="post-card-excerpt mb-4">${escapeHtml(post.excerpt)}</p>

              <div class="mt-auto pt-3 border-top d-flex align-items-center justify-content-between gap-2">
                <div class="d-flex align-items-center gap-2 overflow-hidden">
                  <span class="avatar-circle" style="background-color:${escapeHtml(post.author.color)}">${escapeHtml(post.author.initials)}</span>
                  <div class="overflow-hidden">
                    <div class="fw-semibold small text-truncate">${escapeHtml(post.author.name)}</div>
                    <div class="text-body-secondary" style="font-size:0.74rem">${formatDate(post.date)}</div>
                  </div>
                </div>
                <div class="d-flex align-items-center gap-1 flex-shrink-0">
                  <button type="button" class="icon-action-btn ${post.userLiked ? "liked" : ""}" data-like-id="${escapeHtml(post.id)}" title="Like article">
                    <i class="bi ${post.userLiked ? "bi-heart-fill" : "bi-heart"}"></i>
                  </button>
                  <span class="small text-body-secondary me-1" style="min-width:1.4rem;">${post.displayLikes}</span>
                  <button type="button" class="icon-action-btn ${bookmarked ? "bookmarked" : ""}" data-bookmark-id="${escapeHtml(post.id)}" title="Bookmark article">
                    <i class="bi ${bookmarked ? "bi-bookmark-fill" : "bi-bookmark"}"></i>
                  </button>
                </div>
              </div>
            </div>
          </article>
        </div>
      `;
      })
      .join("");

    // Bind like & bookmark buttons
    grid.querySelectorAll("[data-like-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-like-id");
        window.BlogApp.toggleLike(id);
        renderPostsGrid();
        renderSidebar();
      });
    });

    grid.querySelectorAll("[data-bookmark-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-bookmark-id");
        const added = window.BlogApp.toggleBookmark(id);
        window.BlogApp.showToast(
          added ? "Saved to your reading list." : "Removed from reading list.",
          "primary"
        );
        renderPostsGrid();
      });
    });

    if (loadMoreBtn) {
      loadMoreBtn.classList.toggle("d-none", visible.length >= filtered.length);
    }
  }

  function renderSidebar() {
    const popularEl = document.getElementById("popularPostsWidget");
    const categoriesEl = document.getElementById("sidebarCategoriesWidget");
    const tagsEl = document.getElementById("sidebarTagsWidget");
    const posts = window.BlogApp.getAllPosts();
    const { escapeHtml } = window.BlogApp;

    if (popularEl) {
      const top = [...posts]
        .sort((a, b) => b.displayLikes - a.displayLikes)
        .slice(0, 4);

      popularEl.innerHTML = top
        .map(
          (p, idx) => `
        <a href="post.html?id=${encodeURIComponent(p.id)}" class="d-flex align-items-start gap-3 text-decoration-none py-2 ${idx < top.length - 1 ? "border-bottom" : ""}">
          <span class="fw-bold fs-5 text-body-tertiary" style="min-width:1.4rem">0${idx + 1}</span>
          <div>
            <div class="fw-semibold text-body small lh-sm mb-1">${escapeHtml(p.title)}</div>
            <div class="text-body-secondary" style="font-size:0.75rem">
              <i class="bi bi-heart-fill text-danger me-1"></i>${p.displayLikes} · ${p.readTime} min
            </div>
          </div>
        </a>
      `
        )
        .join("");
    }

    if (categoriesEl) {
      const counts = posts.reduce((acc, p) => {
        acc[p.category] = (acc[p.category] || 0) + 1;
        return acc;
      }, {});

      categoriesEl.innerHTML = Object.entries(counts)
        .map(
          ([cat, count]) => `
        <button type="button" class="btn btn-link text-decoration-none w-100 d-flex align-items-center justify-content-between py-2 px-2 rounded-2 text-body ${
          state.category === cat ? "bg-primary-subtle fw-semibold" : ""
        }" data-sidebar-cat="${escapeHtml(cat)}">
          <span>${escapeHtml(cat)}</span>
          <span class="badge rounded-pill text-bg-secondary">${count}</span>
        </button>
      `
        )
        .join("");

      categoriesEl.querySelectorAll("[data-sidebar-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.category = btn.getAttribute("data-sidebar-cat");
          state.visibleCount = PAGE_SIZE;
          renderCategoryFilters();
          renderSidebar();
          renderPostsGrid();
          document.getElementById("articlesFeedSection")?.scrollIntoView({ behavior: "smooth" });
        });
      });
    }

    if (tagsEl) {
      const tagSet = new Set();
      posts.forEach((p) => (p.tags || []).forEach((t) => tagSet.add(t)));
      tagsEl.innerHTML = [...tagSet]
        .slice(0, 14)
        .map(
          (tag) => `
        <button type="button" class="tag-chip ${state.tag === tag ? "active" : ""}" data-tag="${escapeHtml(tag)}">#${escapeHtml(tag)}</button>
      `
        )
        .join("");

      tagsEl.querySelectorAll("[data-tag]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const clicked = btn.getAttribute("data-tag");
          state.tag = state.tag === clicked ? "" : clicked;
          state.visibleCount = PAGE_SIZE;
          renderSidebar();
          renderPostsGrid();
          document.getElementById("articlesFeedSection")?.scrollIntoView({ behavior: "smooth" });
        });
      });
    }
  }

  function initHome() {
    renderHero();
    renderCategoryFilters();
    renderSidebar();
    renderPostsGrid();

    const searchInput = document.getElementById("searchPostsInput");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        state.search = e.target.value;
        state.visibleCount = PAGE_SIZE;
        renderPostsGrid();
      });
    }

    const sortSelect = document.getElementById("sortPostsSelect");
    if (sortSelect) {
      sortSelect.addEventListener("change", (e) => {
        state.sort = e.target.value;
        renderPostsGrid();
      });
    }

    const loadMoreBtn = document.getElementById("loadMoreBtn");
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener("click", () => {
        state.visibleCount += PAGE_SIZE;
        renderPostsGrid();
      });
    }

    document.addEventListener("blog:postCreated", () => {
      state.category = "All";
      state.tag = "";
      state.visibleCount = PAGE_SIZE;
      renderHero();
      renderCategoryFilters();
      renderSidebar();
      renderPostsGrid();
    });

    document.addEventListener("blog:stateChanged", () => {
      renderPostsGrid();
      renderSidebar();
    });
  }

  document.addEventListener("DOMContentLoaded", initHome);
})();
