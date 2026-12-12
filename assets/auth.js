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
const usernameField = document.getElementById("usernameField");
const usernameInput = document.getElementById("usernameInput");
const authSubmit = document.getElementById("authSubmit");
const authStatus = document.getElementById("authStatus");
const userPanel = document.getElementById("userPanel");
const userEmail = document.getElementById("userEmail");
const logoutBtn = document.getElementById("logoutBtn");
const loginOpenBtn = document.getElementById("loginOpenBtn");
const loginNoteText = document.getElementById("loginNoteText");
const footer = document.querySelector("footer");

const accountBar = document.createElement("div");
accountBar.className = "auth-account-bar hidden";
accountBar.innerHTML = '<span class="auth-account-email"></span><button type="button" class="auth-account-logout">登出</button>';
footer.appendChild(accountBar);
const accountEmail = accountBar.querySelector(".auth-account-email");
const accountLogout = accountBar.querySelector(".auth-account-logout");

let mode = "login";
let siteSession = null;
let siteUser = null;
const authClient = window.supabase && SUPABASE_URL && SUPABASE_ANON_KEY
  ? supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

window.siteSession = siteSession;
window.siteUser = null;
function openDrawer() { body.classList.add("drawer-open"); drawer.setAttribute("aria-hidden", "false"); logo.setAttribute("aria-expanded", "true"); drawerClose.focus(); }
function closeDrawer() { if (!body.classList.contains("drawer-open")) return; body.classList.remove("drawer-open"); drawer.setAttribute("aria-hidden", "true"); logo.setAttribute("aria-expanded", "false"); logo.focus(); }
window.openSiteDrawer = openDrawer;

function setMode(nextMode) {
  mode = nextMode;
  loginTab.classList.toggle("active", mode === "login");
  registerTab.classList.toggle("active", mode === "register");
  authSubmit.textContent = mode === "login" ? "登入" : "註冊";
  passwordInput.autocomplete = mode === "login" ? "current-password" : "new-password";
  usernameField.classList.toggle("hidden", mode === "login");
  if (mode === "login") usernameInput.value = "";
  authStatus.textContent = authClient ? "" : "認證服務尚未配置，目前僅顯示介面。";
}

function updateSession(session) {
  if (session && session.user) {
    const email = session.user.email || "";
    const metadata = session.user.user_metadata || {};
    const displayName = metadata.username || (email ? email.split("@")[0] : "訪客");
    siteSession = session;
    siteUser = { email: email, name: displayName };
    userPanel.classList.remove("hidden");
    authForm.classList.add("hidden");
    userEmail.textContent = displayName;
    accountBar.classList.remove("hidden");
    accountEmail.textContent = `Hello, ${displayName}`;
    accountEmail.title = email;
  } else {
    siteSession = null;
    siteUser = null;
    userPanel.classList.add("hidden");
    authForm.classList.remove("hidden");
    accountBar.classList.add("hidden");
  }
  var mailSendBtn = document.getElementById('mailSend');
  if (mailSendBtn) mailSendBtn.disabled = !siteSession;
  var mailName = document.getElementById('mailName');
  var mailEmail = document.getElementById('mailEmail');
  if (siteUser) {
    if (mailName) { mailName.value = siteUser.email; mailName.readOnly = true; }
    if (mailEmail) mailEmail.value = siteUser.email;
  } else {
    if (mailName) { mailName.value = ""; mailName.readOnly = false; }
    if (mailEmail) mailEmail.value = "";
  }
  if (loginNoteText) {
    loginNoteText.textContent = siteSession ? "已登入，可直接留言。" : "請先登入：點左上角「laiwenchin」打開登入視窗，或點下方按鈕登入。";
  }
  if (loginOpenBtn) loginOpenBtn.classList.toggle("hidden", !!siteSession);
  window.siteSession = siteSession;
  window.siteUser = siteUser;
}

function translateAuthError(error) {
  const message = (error && error.message) || "";
  if (/invalid login credentials/i.test(message)) return "電郵或密碼不正確。";
  if (/already registered|already exists/i.test(message)) return "這個電郵已經註冊。";
  if (/password.*at least|weak password/i.test(message)) return "密碼長度不足，請換一個更長的密碼。";
  if (/rate limit|too many/i.test(message)) return "嘗試太頻繁，請稍後再試。";
  if (/email.*confirm|not confirmed/i.test(message)) return "請先到郵箱點確認連結，再回來登入。";
  return "連線失敗，請稍後再試。";
}

async function handleLogout() {
  if (!authClient) return;
  await authClient.auth.signOut();
  updateSession(null);
  authForm.reset();
  usernameInput.value = "";
  authStatus.textContent = "已登出";
}

logo.addEventListener("click", openDrawer);
if (loginOpenBtn) loginOpenBtn.addEventListener("click", openDrawer);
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
  const username = usernameInput.value.trim();

  if (mode === "register" && !username) {
    authStatus.textContent = "請填寫使用者名稱";
    return;
  }

  authStatus.textContent = "處理中…";

  try {
    if (mode === "login") {
      const { data, error } = await authClient.auth.signInWithPassword({ email, password });
      if (error) {
        authStatus.textContent = translateAuthError(error);
        return;
      }
      authStatus.textContent = "登入成功";
      updateSession(data.session);
    } else {
      const { data, error } = await authClient.auth.signUp({
        email,
        password,
        options: { data: { username } }
      });
      if (error) {
        authStatus.textContent = translateAuthError(error);
        return;
      }
      authStatus.textContent = "註冊成功；若開啟郵箱驗證，請先到郵箱點確認連結。";
      updateSession(data.session);
    }
  } catch (error) {
    authStatus.textContent = translateAuthError(error);
  }
});

logoutBtn.addEventListener("click", handleLogout);
accountLogout.addEventListener("click", handleLogout);

if (authClient) {
  authClient.auth.onAuthStateChange((_event, session) => updateSession(session));
  authClient.auth.getSession().then(({ data }) => updateSession(data.session));
}

setMode("login");
