const SUPABASE_URL = "https://atejpklsxoylozmdicml.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_NCNlneZycN160b5_Ir2liw_DXVIQD2D";

const body = document.body;
const logo = document.querySelector(".logo");
const overlay = document.getElementById("drawerOverlay");
const drawer = document.getElementById("authDrawer");
const drawerClose = document.getElementById("drawerClose");
const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");
const authForm = document.getElementById("authForm");
const emailInput = document.getElementById("emailInput");
const passwordInput = document.getElementById("passwordInput");
const authSubmit = document.getElementById("authSubmit");
const authStatus = document.getElementById("authStatus");
const userPanel = document.getElementById("userPanel");
const userEmail = document.getElementById("userEmail");
const logoutBtn = document.getElementById("logoutBtn");

let mode = "login";
const authClient = window.supabase && SUPABASE_URL && SUPABASE_ANON_KEY
  ? supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

function openDrawer() { body.classList.add("drawer-open"); }
function closeDrawer() { body.classList.remove("drawer-open"); }

function setMode(nextMode) {
  mode = nextMode;
  loginTab.classList.toggle("active", mode === "login");
  registerTab.classList.toggle("active", mode === "register");
  authSubmit.textContent = mode === "login" ? "登入" : "註冊";
  passwordInput.autocomplete = mode === "login" ? "current-password" : "new-password";
  authStatus.textContent = authClient ? "" : "認證服務尚未配置，目前僅顯示介面。";
}

function updateSession(session) {
  if (session && session.user) {
    userPanel.classList.remove("hidden");
    authForm.classList.add("hidden");
    userEmail.textContent = session.user.email || "";
  } else {
    userPanel.classList.add("hidden");
    authForm.classList.remove("hidden");
  }
}

logo.addEventListener("click", openDrawer);
overlay.addEventListener("click", closeDrawer);
drawerClose.addEventListener("click", closeDrawer);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeDrawer();
});

loginTab.addEventListener("click", () => setMode("login"));
registerTab.addEventListener("click", () => setMode("register"));

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!authClient) {
    authStatus.textContent = "認證服務尚未配置，目前僅顯示介面。";
    return;
  }

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  authStatus.textContent = "處理中…";

  try {
    if (mode === "login") {
      const { data, error } = await authClient.auth.signInWithPassword({ email, password });
      if (error) {
        authStatus.textContent = error.message;
        return;
      }
      authStatus.textContent = "登入成功";
      updateSession(data.session);
    } else {
      const { data, error } = await authClient.auth.signUp({ email, password });
      if (error) {
        authStatus.textContent = error.message;
        return;
      }
      authStatus.textContent = "註冊成功；若開啟郵箱驗證，請先到郵箱點確認連結。";
      updateSession(data.session);
    }
  } catch (error) {
    authStatus.textContent = error.message || "連線失敗，請稍後再試。";
  }
});

logoutBtn.addEventListener("click", async () => {
  if (!authClient) return;
  await authClient.auth.signOut();
  updateSession(null);
  authForm.reset();
  authStatus.textContent = "已登出";
});

if (authClient) {
  authClient.auth.onAuthStateChange((_event, session) => updateSession(session));
  authClient.auth.getSession().then(({ data }) => updateSession(data.session));
}

setMode("login");
