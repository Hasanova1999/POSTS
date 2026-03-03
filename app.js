// Post sayını yeniləyirik
postCount.textContent = `${posts.length} post`;
// Hər post üçün kart yaradılıb grid-ə əlavə olunur
posts.forEach((post, i) => {
  post._index = i;
  postsGrid.appendChild(createPostCard(post));
});

// ===== Modal (Açılan Pəncərə) Funksiyaları =====
/**
* Seçilmiş postun detallarını modal pəncərədə açır.
* Eyni zamanda postun şərhlərini yükləyir.
* @param {Object} post - Açılacaq post obyekti
*/
function openModal(post) {
  const user = usersMap[post.userId] || { name: `İstifadəçi ${post.userId}` };
  modalUser.textContent = `👤 ${user.name}`;
  modalTitle.textContent = post.title;
  modalBody.textContent = post.body;
  commentsList.innerHTML = "";
  commentsLoader.style.display = "flex";
  // Modalı açırıq və arxa fonu scroll-dan qoruyuruq
  modalOverlay.classList.add("active");
  document.body.style.overflow = "hidden";
  // Şərhləri yükləyirik
  loadComments(post.id);
}

/**
* Modal pəncərəni bağlayır və scroll-u bərpa edir.
*/
function closeModal() {
  modalOverlay.classList.remove("active");
  document.body.style.overflow = "";
}

/**
* Hər istifadəçi üçün unikal gradient rəng qaytarır.
* İstifadəçi ID-sinə əsasən rəng seçilir.
* @param {number} userId - İstifadəçinin ID-si
* @returns {string} - CSS gradient dəyəri
*/
function getColorForUser(userId) {
  const colors = [
    "linear-gradient(135deg, #6c5ce7, #a29bfe)",
    "linear-gradient(135deg, #00cec9, #55efc4)",
    "linear-gradient(135deg, #fd79a8, #e84393)",
    "linear-gradient(135deg, #fdcb6e, #f39c12)",
    "linear-gradient(135deg, #74b9ff, #0984e3)",
    "linear-gradient(135deg, #ff7675, #d63031)",
    "linear-gradient(135deg, #55efc4, #00b894)",
    "linear-gradient(135deg, #dfe6e9, #b2bec3)",
    "linear-gradient(135deg, #fab1a0, #e17055)",
    "linear-gradient(135deg, #81ecec, #00cec9)",
  ];
  return colors[(userId - 1) % colors.length];
}

// ===== UI Göstərmə Funksiyaları =====
function showLoader() {
  loader.style.display = "flex";
  errorState.style.display = "none";
  emptyState.style.display = "none";
  postsGrid.innerHTML = "";
}

function hideLoader() {
  loader.style.display = "none";
}

function showError(message) {
  hideLoader();
  errorText.textContent = message;
  errorState.style.display = "block";
}

function showEmpty() {
  hideLoader();
  emptyState.style.display = "block";
}

function hideEmpty() {
  emptyState.style.display = "none";
}

// ===== Post Kartı Yaratma =====
function createPostCard(post) {
  const user = usersMap[post.userId] || { name: `İstifadəçi ${post.userId}` };
  const initials = getInitials(user.name);
  const avatarBg = getColorForUser(post.userId);

  const card = document.createElement("div");
  card.className = "post-card";
  card.style.animationDelay = `${(post._index || 0) * 0.05}s`;

  card.innerHTML = `
    <div class="post-card__user">
      <span class="post-card__user-avatar" style="background:${avatarBg}">${initials}</span>
      ${user.name}
    </div>
    <h2 class="post-card__title">${post.title}</h2>
    <p class="post-card__excerpt">${post.body}</p>
    <div class="post-card__footer">
      <span class="post-card__id">#${post.id}</span>
      <span class="post-card__read">Ətraflı →</span>
    </div>
  `;

  card.addEventListener("click", () => openModal(post));
  return card;
}

// ===== Postları Ekranda Göstərmə =====
function renderPosts(posts) {
  postsGrid.innerHTML = "";
  hideEmpty();

  if (posts.length === 0) {
    showEmpty();
    postCount.textContent = "0 post";
    return;
  }

  postCount.textContent = `${posts.length} post`;

  posts.forEach((post, i) => {
    post._index = i;
    postsGrid.appendChild(createPostCard(post));
  });
}

// ===== Şərhləri Yükləmə =====
async function loadComments(postId) {
  try {
    const comments = await PostService.getComments(postId);
    commentsLoader.style.display = "none";

    if (comments.length === 0) {
      commentsList.innerHTML =
        "<p style=\"color:var(--text-muted);font-size:0.85rem\">Şərh yoxdur</p>";
      return;
    }

    commentsList.innerHTML = comments
      .map((c) => {
        const initials = getInitials(c.name);
        return `
          <div class="comment-card">
            <div class="comment-card__header">
              <span class="comment-card__avatar">${initials}</span>
              <div class="comment-card__meta">
                <div class="comment-card__name">${c.name}</div>
                <div class="comment-card__email">${c.email}</div>
              </div>
            </div>
            <p class="comment-card__body">${c.body}</p>
          </div>
        `;
      })
      .join("");
  } catch {
    commentsLoader.style.display = "none";
    commentsList.innerHTML =
      "<p style=\"color:var(--danger);font-size:0.85rem\">Şərhlər yüklənə bilmədi</p>";
  }
}

// ===== Event Listeners =====
searchInput.addEventListener("input", handleSearch);
retryBtn.addEventListener("click", init);
modalClose.addEventListener("click", closeModal);

modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

init();

// ===== Axtarış Funksiyası =====
function handleSearch() {
  const query = searchInput.value.trim().toLowerCase();

  if (!query) {
    renderPosts(allPosts);
    return;
  }

  const filtered = allPosts.filter((post) => {
    const userName = (usersMap[post.userId]?.name || "").toLowerCase();
    return (
      post.title.toLowerCase().includes(query) ||
      post.body.toLowerCase().includes(query) ||
      userName.includes(query)
    );
  });

  renderPosts(filtered);
}

// ===== Tətbiqi İşə Salma =====
async function init() {
  showLoader();
  try {
    const [posts, users] = await Promise.all([
      PostService.getPosts(),
      PostService.getUsers(),
    ]);

    users.forEach((u) => (usersMap[u.id] = u));
    allPosts = posts;

    hideLoader();
    renderPosts(allPosts);
  } catch (err) {
    showError(`Postları yükləmək mümkün olmadı: ${err.message}`);
  }
}
