// ==========================
// Senpai Talk JS - Fully Polished
// ==========================

// ---------- Global Variables ----------
let users = JSON.parse(localStorage.getItem('users')) || [];
let messages = JSON.parse(localStorage.getItem('messages')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

// ---------- Default Admin ----------
const defaultAdmin = {
    username: "sam_i88899",
    password: "7854818604",
    bio: "Admin of Senpai Talk",
    isAdmin: true,
    verified: true,
    color: "#f06595",
    followers: [56853],
    following: []
};
if (!users.find(u => u.username === defaultAdmin.username)) {
    users.push(defaultAdmin);
    localStorage.setItem('users', JSON.stringify(users));
}

// ==========================
// Utility Functions
// ==========================
function saveUsers() { localStorage.setItem('users', JSON.stringify(users)); }
function saveMessages() { localStorage.setItem('messages', JSON.stringify(messages)); }
function saveCurrentUser() { localStorage.setItem('currentUser', JSON.stringify(currentUser)); }
function randomColor() {
    let colors = ["#ff6b6b", "#f06595", "#ffca3a", "#4dabf7", "#1971c2", "#3a0ca3", "#6f00ff", "#00b4d8"];
    return colors[Math.floor(Math.random() * colors.length)];
}

// ==========================
// Day/Night Toggle
// ==========================
const modeBtn = document.getElementById('modeBtn');
if (modeBtn) {
    modeBtn.addEventListener('click', () => {
        if (document.body.classList.contains('day-mode')) {
            document.body.classList.remove('day-mode');
            document.body.classList.add('night-mode');
            modeBtn.textContent = "☀️ Day Mode";
        } else {
            document.body.classList.remove('night-mode');
            document.body.classList.add('day-mode');
            modeBtn.textContent = "🌙 Night Mode";
        }
    });
}

// ==========================
// Login / Signup
// ==========================
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const toggleLinks = document.querySelectorAll('#toggleLink');
const authMsg = document.getElementById('authMsg');

if (toggleLinks) {
    toggleLinks.forEach(link => {
        link.addEventListener('click', () => {
            loginForm.style.display = loginForm.style.display === "none" ? "block" : "none";
            signupForm.style.display = signupForm.style.display === "none" ? "block" : "none";
            authMsg.textContent = "";
            document.getElementById('form-title').textContent = loginForm.style.display === "block" ? "Login" : "Sign Up";
        });
    });
}

if (loginForm) {
    loginForm.addEventListener('submit', e => {
        e.preventDefault();
        const username = document.getElementById('loginUsername').value.trim();
        const password = document.getElementById('loginPassword').value.trim();
        if (!username || !password) { authMsg.textContent = "Please fill all fields!"; return; }

        const user = users.find(u => u.username === username && u.password === password);
        if (user) {
            currentUser = user; saveCurrentUser();
            window.location.href = "profile.html";
        } else { authMsg.textContent = "Invalid credentials!"; }
    });
}

if (signupForm) {
    signupForm.addEventListener('submit', e => {
        e.preventDefault();
        const username = document.getElementById('signupUsername').value.trim();
        const password = document.getElementById('signupPassword').value.trim();
        if (!username || !password) { authMsg.textContent = "Please fill all fields!"; return; }
        if (users.find(u => u.username === username)) { authMsg.textContent = "Username already exists!"; return; }

        const newUser = {
            username,
            password,
            bio: "This is your bio",
            isAdmin: false,
            verified: false,
            color: randomColor(),
            followers: [],
            following: []
        };
        users.push(newUser); saveUsers();
        currentUser = newUser; saveCurrentUser();
        window.location.href = "profile.html";
    });
}

// ==========================
// Profile Page
// ==========================
const profileAvatar = document.getElementById('profileAvatar');
const profileUsername = document.getElementById('profileUsername');
const profileBio = document.getElementById('profileBio');
const editProfileBtn = document.getElementById('editProfileBtn');
const followBtn = document.getElementById('followBtn');
const searchUser = document.getElementById('searchUser');
const searchResults = document.getElementById('searchResults');

function loadProfile() {
    if (!currentUser) return;
    profileAvatar.textContent = currentUser.username.charAt(0).toUpperCase();
    profileAvatar.style.background = currentUser.color;
    profileAvatar.className = "avatar";
    if (currentUser.isAdmin) profileAvatar.classList.add("admin");

    profileUsername.textContent = currentUser.username + (currentUser.verified ? " ✅" : "");
    profileBio.textContent = currentUser.bio;

    if (currentUser.isAdmin) followBtn.style.display = "none";
    else {
        followBtn.style.display = "inline-block";
        followBtn.textContent = currentUser.following.includes(currentUser.username) ? "Following" : "Follow";
    }
}

if (editProfileBtn) {
    editProfileBtn.addEventListener('click', () => {
        const newBio = prompt("Enter your new bio:", currentUser.bio);
        if (newBio !== null) {
            currentUser.bio = newBio;
            saveCurrentUser();
            users[users.findIndex(u => u.username === currentUser.username)].bio = newBio;
            saveUsers();
            loadProfile();
        }
    });
}

if (followBtn) {
    followBtn.addEventListener('click', () => {
        let index = users.findIndex(u => u.username === currentUser.username);
        if (!currentUser.following.includes(currentUser.username)) {
            currentUser.following.push(currentUser.username);
            followBtn.textContent = "Following";
        } else {
            currentUser.following = currentUser.following.filter(f => f !== currentUser.username);
            followBtn.textContent = "Follow";
        }
        saveCurrentUser();
        users[index] = currentUser; saveUsers();
    });
}

// ==========================
// Search Users
// ==========================
if (searchUser) {
    searchUser.addEventListener('input', () => {
        const query = searchUser.value.toLowerCase();
        searchResults.innerHTML = "";
        if (query.length === 0) return;
        users.filter(u => u.username.toLowerCase().includes(query) && u.username !== currentUser.username)
            .forEach(u => {
                const div = document.createElement('div');
                div.textContent = u.username + (u.verified ? " ✅" : "");
                div.style.color = u.color;
                div.addEventListener('click', () => {
                    currentUser = u; saveCurrentUser(); loadProfile();
                });
                searchResults.appendChild(div);
            });
    });
}
loadProfile();

// ==========================
// Chat Page
// ==========================
const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const sendBtn = document.getElementById('sendBtn');

function loadChat() {
    if (!chatMessages) return;
    chatMessages.innerHTML = "";
    const chatList = messages.filter(m =>
        (m.sender === currentUser.username || m.receiver === currentUser.username)
    );
    chatList.forEach(m => {
        const div = document.createElement('div');
        div.className = "message-bubble " + (m.sender === currentUser.username ? "sender" : "receiver");
        div.textContent = m.sender + ": " + m.content;
        chatMessages.appendChild(div);
    });
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

if (sendBtn) {
    sendBtn.addEventListener('click', () => {
        const text = chatInput.value.trim();
        if (!text) return;
        const receiver = prompt("Send to (username):");
        if (!receiver || !users.find(u => u.username === receiver)) { alert("Invalid username!"); return; }
        const msg = { sender: currentUser.username, receiver, content: text, timestamp: new Date().toISOString() };
        messages.push(msg); saveMessages();
        chatInput.value = "";
        loadChat();
    });
}

loadChat();