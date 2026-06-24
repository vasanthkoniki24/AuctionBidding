const BASE = "http://localhost:8000";

function getToken() {
  return localStorage.getItem("token") || "";
}

export async function request(path, method = "GET", body = null, customToken) {
  const token = customToken ?? getToken();
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const data = await res.json();
  
  if (!res.ok) {
    // Correctly parse FastAPI 422 arrays to prevent [object Object]
    let errorMsg = "Request failed";
    if (typeof data.detail === "string") {
      errorMsg = data.detail;
    } else if (Array.isArray(data.detail)) {
      errorMsg = data.detail[0].msg; // Get the first validation error string
    }
    throw new Error(errorMsg);
  }
  
  return data;
}

export async function loginRequest(email, password) {
  // Send standard JSON with 'email' instead of form data with 'username'
  const res = await fetch(`${BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  
  const data = await res.json();
  
  if (!res.ok) {
    let errorMsg = "Login failed";
    if (typeof data.detail === "string") {
      errorMsg = data.detail;
    } else if (Array.isArray(data.detail)) {
      errorMsg = data.detail[0].msg; 
    }
    throw new Error(errorMsg);
  }
  
  return data;
}

// Auth
export const authApi = {
  register: (body)  => request("/auth/register", "POST", body),
  login:    (e, p)  => loginRequest(e, p),
  me:       (token) => request("/auth/me", "GET", null, token),
};

// Auctions
export const auctionApi = {
  list:     (params) => request(`/auctions?${new URLSearchParams(params)}`),
  get:      (id)     => request(`/auctions/${id}`),
  create:   (body)   => request("/auctions", "POST", body),
  update:   (id, body) => request(`/auctions/${id}`, "PUT", body),
  cancel:   (id)     => request(`/auctions/${id}`, "DELETE"),
  complete: (id)     => request(`/auctions/${id}/complete`, "POST"),
  suspend:  (id)     => request(`/auctions/${id}/suspend`, "POST"),
};

// Bids
export const bidApi = {
  place:         (body)      => request("/bids", "POST", body),
  forAuction:    (id, p)     => request(`/bids/${id}?${new URLSearchParams(p)}`),
  myHistory:     (p)         => request(`/bids/user/history?${new URLSearchParams(p)}`),
  myWon:         ()          => request("/bids/user/won"),
  myParticipated: ()         => request("/bids/user/participated"),
};