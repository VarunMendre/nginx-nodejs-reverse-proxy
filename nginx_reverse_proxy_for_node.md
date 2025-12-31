# NGINX Reverse Proxy for Node.js

## 📌 Project Overview
This project demonstrates a **production-grade NGINX reverse proxy** placed in front of a **Node.js backend application**.

The goal of this project is **not just deployment**, but to deeply understand:
- How client requests flow through NGINX
- How NGINX forwards, modifies, and protects requests
- How variables, headers, timeouts, and logs work together in real systems

This project represents a **real-world backend + DevOps foundation** used in production environments.

---

## 🎯 What This Project Demonstrates

✔ NGINX as a Reverse Proxy  
✔ Request & response flow control  
✔ Header forwarding and manipulation  
✔ Use of NGINX variables  
✔ Timeout management  
✔ Secure server hardening  
✔ Graceful backend failure handling  
✔ Access and error logging  

---

## 🧱 High-Level Architecture

```
┌───────────┐        HTTP Request        ┌──────────────────┐        Internal Request        ┌──────────────┐
│  Client   │ ────────────────────────▶ │      NGINX       │ ───────────────────────────▶ │   Node.js    │
│ (Browser) │                            │  Reverse Proxy  │                              │   Backend    │
└───────────┘ ◀──────────────────────── │                  │ ◀─────────────────────────── │ (Port 4000) │
        HTTP Response                     └──────────────────┘        Backend Response       └──────────────┘
```

NGINX acts as a **gatekeeper**:
- Clients never talk directly to Node.js
- All traffic is filtered, modified, and controlled by NGINX

---

## 🔄 Request Flow (Step-by-Step)

```
1️⃣ Client sends HTTP request to api.myapp.com
2️⃣ NGINX receives the request
3️⃣ NGINX extracts client metadata using variables
4️⃣ NGINX forwards request to Node.js (localhost:4000)
5️⃣ Node.js processes the request
6️⃣ Response flows back through NGINX
7️⃣ NGINX sends final response to client
```

If Node.js is down:
```
Client ──▶ NGINX ──▶ Fallback Response (503)
```

---

## ⚙️ Core NGINX Directives Explained

### 🔹 `worker_processes auto;`
Automatically scales NGINX workers based on CPU cores for optimal performance.

---

### 🔹 `events { worker_connections 1000; }`
Controls how many simultaneous connections each worker can handle.

---

### 🔹 `server` Block
Defines a **virtual host** that handles traffic for `api.myapp.com`.

---

### 🔹 `location` Directive
Controls how NGINX handles different URL paths.

Used here for:
- Main reverse proxy (`/`)
- Internal error handling (`= /error.html`)
- Backend fallback (`@fallback`)

---

## 🔁 Reverse Proxy Core

### 🔹 `proxy_pass`
```nginx
proxy_pass http://localhost:4000;
```
Forwards incoming client requests to the Node.js backend.

---

## 📡 Header Forwarding (Very Important)

These headers preserve **client identity and request context**:

| Header | Purpose |
|------|--------|
| `Host` | Original domain requested by client |
| `X-Real-IP` | Actual client IP address |
| `X-Forwarded-For` | Full proxy forwarding chain |
| `X-Forwarded-Proto` | Original protocol (HTTP/HTTPS) |
| `X-Forwarded-Port` | Port used by client |

Without these, backend logs and security logic break.

---

## 🔢 NGINX Variables Used

| Variable | Meaning |
|-------|--------|
| `$remote_addr` | Client IP |
| `$proxy_add_x_forwarded_for` | Appends client IP to forwarding chain |
| `$scheme` | Request protocol |
| `$server_port` | Port on which NGINX received request |
| `$http_host` | Host header sent by client |

Variables allow NGINX to dynamically adapt to each request.

---

## ⏱ Timeout Management

| Directive | Purpose |
|--------|--------|
| `proxy_connect_timeout` | Time to establish backend connection |
| `proxy_send_timeout` | Time to send request to backend |
| `proxy_read_timeout` | Time to wait for backend response |

Prevents hanging requests and resource exhaustion.

---

## 🛡 Security Hardening

- `server_tokens off` hides NGINX version
- `more_clear_headers Server` removes server fingerprint

Reduces attack surface in production environments.

---

## 🚨 Error & Fallback Handling

### 🔹 Internal Error Page
```nginx
location = /error.html { internal; }
```
Prevents direct access to error pages.

### 🔹 Fallback Location
```nginx
location @fallback
```
Used when backend is unavailable, returning a clean 503 response.

---

## 📝 Logging

- **Access Logs** → track all incoming requests
- **Error Logs** → debug failures and backend issues

Logging is critical for observability and debugging.

---

## 🚀 How to Run

1. Ensure Node.js backend is running on port `4000`
2. Place this configuration in NGINX
3. Test configuration
4. Reload NGINX

```
sudo nginx -t
sudo systemctl reload nginx
```

---

## 🧠 Why This Project Is Important

Most developers treat NGINX as a black box.

This project teaches:
- Real request flow
- Proxy-based architecture
- Production-safe configuration
- DevOps-level thinking

This knowledge is essential before:
- Zero-downtime deployments
- CI/CD pipelines
- Load balancing
- HTTPS & SSL

---

## 📈 Next Logical Steps

- PM2 Cluster Mode with NGINX
- Zero-downtime deployments
- HTTPS using Certbot or Cloudflare
- Multi-backend routing

---

## 👨‍💻 Author

**Varun Mendre**  
Backend Developer | Node.js | DevOps Fundamentals

---

## ⭐ Final Note

If you understand every section of this README, you are **ready to deploy real production backend systems**.

Happy building 🚀

