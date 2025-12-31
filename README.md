# 🚀 NGINX Reverse Proxy for Node.js

<div align="center">

![NGINX](https://img.shields.io/badge/NGINX-009639?style=for-the-badge&logo=nginx&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)

**Production-Grade Reverse Proxy Architecture**

[📖 View Interactive Diagram](#-interactive-architecture-diagram) • [⚙️ Configuration](#-nginx-configuration) • [🚀 Quick Start](#-quick-start)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Interactive Architecture Diagram](#-interactive-architecture-diagram)
- [Key Features](#-key-features)
- [Architecture Flow](#-architecture-flow)
- [NGINX Configuration](#-nginx-configuration)
- [Request Flow Details](#-request-flow-details)
- [Core Directives](#-core-directives)
- [Header Forwarding](#-header-forwarding)
- [Security Features](#-security-features)
- [Error Handling](#-error-handling)
- [Quick Start](#-quick-start)
- [Testing](#-testing)
- [Next Steps](#-next-steps)

---

## 🎯 Overview

This project demonstrates a **production-ready NGINX reverse proxy** configuration for a Node.js backend application. It's designed to help you understand:

- 🔄 **Request Flow**: How client requests travel through NGINX to your backend
- 🛡️ **Security**: Server hardening and header manipulation
- ⚡ **Performance**: Connection management and timeout handling
- 📊 **Observability**: Access and error logging
- 🔧 **Reliability**: Graceful error handling and fallback mechanisms

> 💡 **Learning Focus**: This isn't just about deployment—it's about understanding how reverse proxies work in production environments.

---

## 🎨 Interactive Architecture Diagram

**👉 [Click here to view the interactive animated diagram](diagram.html)** or open `diagram.html` in your browser.

The interactive diagram features:
- ✨ **Animated request flow** showing data movement
- 🖱️ **Clickable components** for detailed information
- 🎭 **Visual feedback** on interactions
- 📱 **Responsive design** for all devices

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 🔄 **Reverse Proxy** | All client requests routed through NGINX |
| 🔒 **Security Hardening** | Hidden server tokens, removed headers |
| 📡 **Header Forwarding** | Preserves client IP, protocol, and host information |
| ⏱️ **Timeout Management** | Prevents hanging requests and resource exhaustion |
| 🚨 **Error Handling** | Graceful fallback when backend is unavailable |
| 📝 **Comprehensive Logging** | Access and error logs for debugging |
| 🎯 **Variable Usage** | Dynamic request adaptation using NGINX variables |

---

## 🏗️ Architecture Flow

### High-Level Overview

```
┌─────────────┐
│   Client    │
│  (Browser)  │
└──────┬──────┘
       │ HTTP Request
       │ (Port 80)
       ▼
┌─────────────────┐
│  NGINX Reverse  │
│     Proxy       │
│  (Port 80)      │
└──────┬──────────┘
       │ Internal Request
       │ (localhost:4000)
       ▼
┌─────────────┐
│   Node.js   │
│  Backend    │
│ (Port 4000) │
└─────────────┘
```

### Request Journey

1. **Client** sends HTTP request to `api.myapp.com`
2. **NGINX** receives and processes the request
3. **NGINX** extracts client metadata (IP, headers, protocol)
4. **NGINX** forwards request to Node.js backend
5. **Node.js** processes the request
6. **Response** flows back through NGINX
7. **Client** receives the final response

---

## ⚙️ NGINX Configuration

### Global Settings

```nginx
worker_processes auto;              # Auto-scale based on CPU cores
worker_connections 1000;            # Connections per worker
```

### Server Block

```nginx
server {
    server_name api.myapp.com;
    listen 127.0.0.1:80;
    
    # Security
    server_tokens off;
    more_clear_headers Server;
    
    # Reverse Proxy
    location / {
        proxy_pass http://localhost:4000;
        # ... header forwarding and timeouts
    }
}
```

---

## 🔄 Request Flow Details

### Normal Flow

```
Client Request
    │
    ├─► NGINX receives request
    │   ├─► Extract client IP ($remote_addr)
    │   ├─► Extract protocol ($scheme)
    │   └─► Extract host ($http_host)
    │
    ├─► NGINX forwards to Node.js
    │   ├─► Add X-Real-IP header
    │   ├─► Add X-Forwarded-For header
    │   ├─► Add X-Forwarded-Proto header
    │   └─► Add X-Forwarded-Port header
    │
    ├─► Node.js processes request
    │
    └─► Response returns through NGINX to client
```

### Error Flow (Backend Down)

```
Client Request
    │
    ├─► NGINX receives request
    │
    ├─► NGINX attempts connection to Node.js
    │   └─► Connection fails (timeout/refused)
    │
    └─► NGINX returns 503 (Service Unavailable)
        └─► Fallback handler activated
```

---

## 🔧 Core Directives

### Worker Configuration

| Directive | Purpose |
|-----------|---------|
| `worker_processes auto` | Automatically scales workers based on CPU cores |
| `worker_connections 1000` | Maximum simultaneous connections per worker |

### Proxy Configuration

| Directive | Purpose |
|-----------|---------|
| `proxy_pass` | Forwards requests to backend server |
| `proxy_set_header` | Modifies headers before forwarding |
| `proxy_connect_timeout` | Time to establish backend connection (10s) |
| `proxy_send_timeout` | Time to send request to backend (30s) |
| `proxy_read_timeout` | Time to wait for backend response (60s) |

---

## 📡 Header Forwarding

These headers are **critical** for preserving client context:

| Header | Variable | Purpose |
|--------|----------|---------|
| `Host` | `$http_host` | Original domain requested by client |
| `X-Real-IP` | `$remote_addr` | Actual client IP address |
| `X-Forwarded-For` | `$proxy_add_x_forwarded_for` | Full proxy forwarding chain |
| `X-Forwarded-Proto` | `$scheme` | Original protocol (HTTP/HTTPS) |
| `X-Forwarded-Port` | `$server_port` | Port used by client |

> ⚠️ **Important**: Without these headers, your backend cannot identify the real client IP or protocol, breaking security and logging features.

---

## 🛡️ Security Features

### Server Hardening

- ✅ **Hidden Server Tokens**: `server_tokens off` hides NGINX version
- ✅ **Removed Headers**: `more_clear_headers Server` removes server fingerprint
- ✅ **Internal Error Pages**: Prevents direct access to error pages

### Benefits

- Reduces attack surface
- Prevents information disclosure
- Hardens against reconnaissance

---

## 🚨 Error Handling

### Fallback Mechanism

```nginx
location @fallback {
    return 503 "<html>Service Temporarily Unavailable</html>";
}
```

### Error Page Protection

```nginx
location = /error.html {
    internal;  # Only accessible internally by NGINX
}
```

### Error Scenarios Handled

- Backend connection timeout
- Backend service unavailable
- Backend returns error status codes
- Network failures

---

## 🚀 Quick Start

### Prerequisites

- Node.js installed
- NGINX installed
- Root/sudo access for NGINX configuration

### Step 1: Start Node.js Backend

```bash
node app.mjs
```

The server will start on `http://localhost:4000`

### Step 2: Configure NGINX

1. Copy `nginx.conf` to your NGINX configuration directory:
   ```bash
   sudo cp nginx.conf /etc/nginx/nginx.conf
   ```

2. Update log paths in `nginx.conf` to match your system

3. Test the configuration:
   ```bash
   sudo nginx -t
   ```

4. Reload NGINX:
   ```bash
   sudo systemctl reload nginx
   ```

### Step 3: Test the Setup

```bash
# Test from command line
curl -H "Host: api.myapp.com" http://localhost/

# Or add to /etc/hosts for browser testing
# 127.0.0.1 api.myapp.com
```

---

## 🧪 Testing

### Verify Request Flow

1. **Check Node.js logs**: Should show forwarded headers
2. **Check NGINX access log**: Should show incoming requests
3. **Check NGINX error log**: Should be empty if everything works

### Test Error Handling

1. Stop Node.js backend
2. Send request to NGINX
3. Should receive 503 response

---

## 📊 NGINX Variables Reference

| Variable | Description |
|----------|-------------|
| `$remote_addr` | Client IP address |
| `$proxy_add_x_forwarded_for` | Appends client IP to forwarding chain |
| `$scheme` | Request protocol (http/https) |
| `$server_port` | Port on which NGINX received request |
| `$http_host` | Host header sent by client |
| `$host` | Server name or host header |

---

## 📝 Logging

### Access Logs

Track all incoming requests:
- Client IP
- Request method and path
- Response status
- Response time

### Error Logs

Debug failures and backend issues:
- Connection errors
- Timeout errors
- Backend failures

---

## 🎓 Why This Matters

Understanding reverse proxies is essential for:

- ✅ **Zero-downtime deployments**
- ✅ **Load balancing**
- ✅ **SSL/TLS termination**
- ✅ **CI/CD pipelines**
- ✅ **Production architecture**

Most developers treat NGINX as a black box. This project breaks down every component to build real understanding.

---

## 🚀 Next Steps

After mastering this setup, explore:

- [ ] **PM2 Cluster Mode** with NGINX load balancing
- [ ] **Zero-downtime deployments** with blue-green strategy
- [ ] **HTTPS/SSL** using Certbot or Cloudflare
- [ ] **Multi-backend routing** for microservices
- [ ] **Rate limiting** and DDoS protection
- [ ] **Caching strategies** for performance

---

## 👨‍💻 Author

**Varun Mendre**  
Backend Developer | Node.js | DevOps Fundamentals

---

## ⭐ Final Note

If you understand every section of this README, you are **ready to deploy real production backend systems**.

**Happy building! 🚀**

---

<div align="center">

**Made with ❤️ for learning production-grade DevOps**

[⬆ Back to Top](#-nginx-reverse-proxy-for-nodejs)

</div>

