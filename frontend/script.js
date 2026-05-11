/* ─── CONFIG ──────────────────────────────────────────── */
const API = "http://localhost:5000/api";

/* ─── TOAST NOTIFICATIONS ─────────────────────────────── */
function toast(msg, type = "success") {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.innerHTML = `<span>${type === "success" ? "✓" : "✕"}</span> ${msg}`;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

/* ─── AVATAR COLOR ────────────────────────────────────── */
const AVATAR_COLORS = [
  "linear-gradient(135deg,#7c6aff,#6040ff)",
  "linear-gradient(135deg,#ff6a9b,#ff4d6d)",
  "linear-gradient(135deg,#6affcc,#00c4a0)",
  "linear-gradient(135deg,#ffa96a,#ff6a6a)",
  "linear-gradient(135deg,#6aaeff,#6a6aff)",
];

function avatarColor(name = "") {
  const i = [...name].reduce((s, c) => s + c.charCodeAt(0), 0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[i];
}

function avatarLetter(name = "") {
  return (name[0] || "?").toUpperCase();
}

/* ─── NAV STATE ───────────────────────────────────────── */
function updateNav() {
  const loggedIn = !!localStorage.getItem("token");
  const loginEl = document.getElementById("navLogin");
  const regEl   = document.getElementById("navRegister");
  const logoutEl = document.getElementById("navLogout");
  if (loginEl)  loginEl.style.display  = loggedIn ? "none" : "";
  if (regEl)    regEl.style.display    = loggedIn ? "none" : "";
  if (logoutEl) logoutEl.style.display = loggedIn ? "" : "none";
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  toast("Logged out.");
  setTimeout(() => window.location.href = "/login.html", 800);
}

/* ─── LOADING BUTTON ──────────────────────────────────── */
function setLoading(btn, loading) {
  if (!btn) return;
  if (loading) {
    btn._orig = btn.innerHTML;
    btn.innerHTML = `<div class="spinner"></div>`;
    btn.disabled = true;
  } else {
    btn.innerHTML = btn._orig || btn.innerHTML;
    btn.disabled = false;
  }
}

/* ─── REGISTER ────────────────────────────────────────── */
async function register(event) {
  event.preventDefault();
  const btn = document.getElementById("registerBtn");
  setLoading(btn, true);

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;

  try {
    const res = await fetch(`${API}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();

    if (res.ok) {
      toast("Account created! Redirecting to login…");
      setTimeout(() => window.location.href = "/login.html", 1200);
    } else {
      toast(data.error || data.details || "Registration failed.", "error");
      setLoading(btn, false);
    }
  } catch {
    toast("Could not connect to server.", "error");
    setLoading(btn, false);
  }
}

/* ─── LOGIN ───────────────────────────────────────────── */
async function login(event) {
  event.preventDefault();
  const btn = document.getElementById("loginBtn");
  setLoading(btn, true);

  const username = document.getElementById("login-username").value.trim();
  const password = document.getElementById("login-password").value;

  try {
    const res = await fetch(`${API}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();

    if (res.ok && data.token) {
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      toast("Welcome back!");
      setTimeout(() => window.location.href = "/", 900);
    } else {
      toast(data.error || data.message || "Login failed.", "error");
      setLoading(btn, false);
    }
  } catch {
    toast("Could not connect to server.", "error");
    setLoading(btn, false);
  }
}

/* ─── CREATE POST ─────────────────────────────────────── */
async function createPost(event) {
  event.preventDefault();
  const btn  = document.getElementById("postBtn");
  const area = document.getElementById("postContent");
  const content = area.value.trim();
  if (!content) return;

  setLoading(btn, true);

  try {
    const res = await fetch(`${API}/posts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({ content }),
    });

    if (res.ok) {
      area.value = "";
      toast("Post published!");
      loadPosts();
    } else {
      const data = await res.json();
      toast(data.error || "Failed to post.", "error");
    }
  } catch {
    toast("Could not connect to server.", "error");
  }
  setLoading(btn, false);
}

/* ─── RENDER POST ─────────────────────────────────────── */
function renderPost(p, currentUserId) {
  const name   = p.user?.username || "Unknown";
  const letter = avatarLetter(name);
  const color  = avatarColor(name);
  const time   = new Date(p.createdAt).toLocaleString(undefined, {
    month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
  });
  const liked  = currentUserId && p.likes?.includes(currentUserId);

  const div = document.createElement("div");
  div.className = "post-card card";
  div.innerHTML = `
    <div class="post-header">
      <div class="avatar" style="background:${color}">${letter}</div>
      <div class="post-meta">
        <div class="post-username">@${name}</div>
        <div class="post-time">${time}</div>
      </div>
    </div>
    <div class="post-content">${escHtml(p.content)}</div>
    <div class="post-footer">
      <button class="btn btn-like ${liked ? "liked" : ""}" onclick="likePost('${p._id}', this)">
        ${liked ? "♥" : "♡"} ${p.likes?.length || 0}
      </button>
    </div>
  `;
  return div;
}

function escHtml(str) {
  return str.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
}

/* ─── LOAD POSTS ──────────────────────────────────────── */
async function loadPosts() {
  const container = document.getElementById("postsContainer");
  if (!container) return;

  try {
    const res   = await fetch(`${API}/posts`);
    const posts = await res.json();

    const userData      = localStorage.getItem("user");
    const currentUser   = userData ? JSON.parse(userData) : null;
    const currentUserId = currentUser?._id || currentUser?.id;

    container.innerHTML = "";

    if (!posts.length) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="icon">🌐</div>
          <p>No posts yet. Be the first to post!</p>
        </div>`;
      return;
    }

    posts.forEach((p, i) => {
      const el = renderPost(p, currentUserId);
      el.style.animationDelay = `${i * 0.06}s`;
      container.appendChild(el);
    });
  } catch {
    container.innerHTML = `<div class="empty-state"><div class="icon">⚠️</div><p>Could not load posts.</p></div>`;
  }
}

/* ─── LIKE POST ───────────────────────────────────────── */
async function likePost(postId, btn) {
  try {
    const res = await fetch(`${API}/posts/${postId}/like`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` },
    });

    if (res.ok) {
      const post = await res.json();
      const liked = btn.classList.toggle("liked");
      btn.innerHTML = `${liked ? "♥" : "♡"} ${post.likes?.length || 0}`;
    } else {
      toast("Login to like posts.", "error");
    }
  } catch {
    toast("Could not connect to server.", "error");
  }
}

/* ─── LOAD PROFILE ────────────────────────────────────── */
async function loadProfile() {
  const userData = localStorage.getItem("user");
  if (!userData) {
    document.getElementById("profile-username").textContent = "Not logged in";
    return;
  }

  const user = JSON.parse(userData);
  const name = user.username || "You";

  // Avatar
  const avatarEl = document.getElementById("profileAvatar");
  if (avatarEl) {
    avatarEl.textContent = avatarLetter(name);
    avatarEl.style.background = avatarColor(name);
  }

  const usernameEl = document.getElementById("profile-username");
  const handleEl  = document.getElementById("profileHandle");
  const bioEl     = document.getElementById("profile-bio");

  if (usernameEl) usernameEl.textContent = name;
  if (handleEl)   handleEl.textContent   = `@${name}`;
  if (bioEl)      bioEl.textContent      = user.bio || "No bio yet.";

  // Load posts for this user
  try {
    const res   = await fetch(`${API}/posts`);
    const posts = await res.json();
    const myPosts = posts.filter(p =>
      (p.user?.username || p.user) === name ||
      (p.user?._id || p.user) === (user._id || user.id)
    );

    const countEl = document.getElementById("postCount");
    if (countEl) countEl.textContent = myPosts.length;

    const container = document.getElementById("user-posts");
    if (container) {
      container.innerHTML = "";
      if (!myPosts.length) {
        container.innerHTML = `<div class="empty-state"><div class="icon">📭</div><p>No posts yet.</p></div>`;
      } else {
        myPosts.forEach((p, i) => {
          const el = renderPost(p, user._id || user.id);
          el.style.animationDelay = `${i * 0.06}s`;
          container.appendChild(el);
        });
      }
    }
  } catch {
    toast("Could not load posts.", "error");
  }
}

async function followUser() {
  toast("Follow feature coming soon!", "success");
}

/* ─── INIT ────────────────────────────────────────────── */
updateNav();

const path = window.location.pathname;

if (path === "/" || path.endsWith("index.html")) {
  // Greeting
  const greetEl = document.getElementById("feedGreeting");
  if (greetEl) {
    const userData = localStorage.getItem("user");
    if (userData) {
      const u = JSON.parse(userData);
      greetEl.textContent = `Hey, @${u.username} 👋`;
    }
  }

  // Show compose if logged in
  if (localStorage.getItem("token")) {
    const fc = document.getElementById("postFormContainer");
    if (fc) fc.style.display = "block";
  }

  loadPosts();
}

if (path === "/profile" || path.endsWith("profile.html")) {
  loadProfile();
}