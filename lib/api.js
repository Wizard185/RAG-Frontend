const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("rag_token");
}

function getHeaders(isJson = true) {
  const headers = {};
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  if (isJson) headers["Content-Type"] = "application/json";
  return headers;
}

// Helper to handle API responses
async function handleResponse(response) {
  // 1. Check if the token is invalid/expired (401 Unauthorized)
  if (response.status === 401) {
    console.warn("Session expired or token malformed. Logging out...");
    
    // Force clear local storage
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      
      // Redirect to login immediately
      window.location.href = "/login";
    }
    
    throw new Error("Session expired. Please login again.");
  }

  // 2. Parse JSON
  const data = await response.json();

  // 3. Handle other errors
  if (!response.ok) {
    const error = (data && data.message) || response.statusText;
    throw new Error(error);
  }

  return data;
}

// Auth
export async function signup(name, email, password) {
  const res = await fetch(`${API_BASE}/auth/signup`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ name, email, password }),
  });
  return handleResponse(res);
}

export async function login(email, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ email, password }),
  });
  return handleResponse(res);
}

export async function getMe() {
  const res = await fetch(`${API_BASE}/users/me`, {
    headers: getHeaders(),
  });
  return handleResponse(res);
}

export async function updateProfile(name) {
  const res = await fetch(`${API_BASE}/users/profile`, {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify({ name }),
  });
  return handleResponse(res);
}

export async function changePassword(currentPassword, newPassword) {
  const res = await fetch(`${API_BASE}/users/password`, {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  return handleResponse(res);
}

// Chats
export async function createChat(mode, subjectId) {
  const body = { mode };
  if (subjectId) body.subjectId = subjectId;
  const res = await fetch(`${API_BASE}/chats`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(body),
  });
  return handleResponse(res);
}

export async function getChats(mode) {
  const url = mode ? `${API_BASE}/chats?mode=${mode}` : `${API_BASE}/chats`;
  const res = await fetch(url, { headers: getHeaders() });
  return handleResponse(res);
}

export async function getChat(chatId) {
  const res = await fetch(`${API_BASE}/chats/${chatId}`, {
    headers: getHeaders(),
  });
  return handleResponse(res);
}

export async function deleteChat(chatId) {
  const res = await fetch(`${API_BASE}/chats/${chatId}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  return handleResponse(res);
}

export async function askQuestion(chatId, question) {
  const res = await fetch(`${API_BASE}/chats/${chatId}/question`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ question }),
  });
  return handleResponse(res);
}

export async function askQuestionStream(chatId, question) {
  const res = await fetch(`${API_BASE}/chats/${chatId}/question`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ question }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || "Failed to start stream");
  }

  return res; // Returns the raw response to read the body stream
}
// Upload
// Inside lib/api.js

export async function uploadDocument(file, mode, subjectId, chatId) { // 👈 Add chatId here
  const formData = new FormData();
  formData.append("file", file);
  formData.append("mode", mode || "resume");
  
  if (subjectId) formData.append("subjectId", subjectId);
  if (chatId) formData.append("chatId", chatId); // 👈 Append it to the form data

  const res = await fetch(`${API_BASE}/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getToken()}` },
    body: formData,
  });
  
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Upload failed");
  return data;
}

export async function updateChatTitle(chatId, title) {
  const res = await fetch(`${API_BASE}/chats/${chatId}/title`, {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify({ title }),
  });
  return handleResponse(res);
}
export async function googleAuthenticate(idToken) {
  const res = await fetch(`${API_BASE}/auth/google`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
  });
  return handleResponse(res);
}


