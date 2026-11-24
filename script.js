(() => {
  const PROTOCOL_INFO = {
    dns: {
      title: "DNS — Domain Name Resolution",
      desc: "Resolves hermes9186.github.io into GitHub Pages Fastly Anycast IPv4 addresses (185.199.108.153 – 185.199.111.153) and IPv6 addresses (2606:50c0:8000::153 – 2606:50c0:8003::153) over UDP port 53 before a TCP connection is established.",
      filter: 'dns && dns.qry.name contains "github.io"',
    },
    tcp: {
      title: "TCP — Reliable Connection Setup & Delivery",
      desc: "Establishes a reliable byte stream to port 443 via the 3-way handshake (SYN → SYN-ACK → ACK), manages congestion control and sliding windows, and guarantees in-order delivery of encrypted HTTP/2 frames.",
      filter: "tcp.port == 443 && (ip.addr == 185.199.108.153 || ip.addr == 185.199.109.153 || ip.addr == 185.199.110.153 || ip.addr == 185.199.111.153)",
    },
    tls: {
      title: "TLS 1.2 / 1.3 — Transport Layer Security",
      desc: "Authenticates the *.github.io server certificate, negotiates ephemeral Diffie-Hellman key exchange and ALPN (h2 / http/1.1), and encrypts all HTTP headers and webpage payloads.",
      filter: 'tls.handshake.extensions_server_name == "hermes9186.github.io" || tls',
    },
    https: {
      title: "HTTP/2 over HTTPS — Multiplexed Resource Transfer",
      desc: "GitHub Pages enforces HTTPS (HTTP port 80 returns 301 Moved Permanently). Over TLS, HTTP/2 multiplexes index.html, styles.css, and script.js over a single persistent TCP connection with header compression (HPACK).",
      filter: "http || http2 || tls.app_data",
    },
  };

  // Theme toggle
  const htmlEl = document.documentElement;
  const toggleBtn = document.getElementById("theme-toggle");
  const themeIcon = document.getElementById("theme-icon");
  const themeLabel = document.getElementById("theme-label");

  function applyTheme(theme) {
    htmlEl.setAttribute("data-theme", theme);
    if (theme === "light") {
      themeIcon.textContent = "☾";
      themeLabel.textContent = "Dark";
    } else {
      themeIcon.textContent = "☀";
      themeLabel.textContent = "Light";
    }
    try {
      localStorage.setItem("csi205_theme", theme);
    } catch (_) {
      // Ignore storage errors in private browsing
    }
  }

  try {
    const saved = localStorage.getItem("csi205_theme");
    if (saved === "light" || saved === "dark") {
      applyTheme(saved);
    }
  } catch (_) {}

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const current = htmlEl.getAttribute("data-theme") || "dark";
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }

  // Host & protocol metadata
  const hostEl = document.getElementById("meta-host");
  const protoEl = document.getElementById("meta-protocol");
  if (hostEl && window.location.hostname) {
    hostEl.textContent = window.location.hostname;
  }
  if (protoEl && window.location.protocol) {
    protoEl.textContent = window.location.protocol.replace(":", "").toUpperCase();
  }

  // Protocol stack tabs
  const tabs = document.querySelectorAll(".proto-tab");
  const protoTitle = document.getElementById("proto-title");
  const protoDesc = document.getElementById("proto-desc");
  const protoFilter = document.getElementById("proto-filter-code");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.getAttribute("data-proto");
      const info = PROTOCOL_INFO[key];
      if (!info) return;

      tabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");

      protoTitle.textContent = info.title;
      protoDesc.textContent = info.desc;
      protoFilter.textContent = info.filter;
    });
  });

  // Performance Navigation Timing snapshot
  function updateTimingMetrics() {
    const navEntries = performance.getEntriesByType("navigation");
    const noteEl = document.getElementById("timing-note");
    if (!navEntries || navEntries.length === 0) {
      if (noteEl) noteEl.textContent = "Navigation Timing API unavailable in this browser.";
      return;
    }

    const nav = navEntries[0];
    const dnsMs = Math.max(0, nav.domainLookupEnd - nav.domainLookupStart);
    const tcpMs = Math.max(0, nav.connectEnd - nav.connectStart);
    const ttfbMs = Math.max(0, nav.responseStart - nav.requestStart);
    const domMs = Math.max(0, nav.domContentLoadedEventEnd);
    const proto = nav.nextHopProtocol || window.location.protocol.replace(":", "");
    const sizeKb = nav.transferSize ? (nav.transferSize / 1024).toFixed(2) + " KB" : "Cached / Local";

    document.getElementById("metric-dns").textContent = `${dnsMs.toFixed(1)} ms`;
    document.getElementById("metric-tcp").textContent = `${tcpMs.toFixed(1)} ms`;
    document.getElementById("metric-ttfb").textContent = `${ttfbMs.toFixed(1)} ms`;
    document.getElementById("metric-dom").textContent = `${domMs.toFixed(1)} ms`;
    document.getElementById("metric-proto").textContent = proto.toUpperCase();
    document.getElementById("metric-size").textContent = sizeKb;

    if (noteEl) {
      noteEl.textContent = `Updated at ${new Date().toLocaleTimeString()} · Type: ${nav.type}`;
    }
  }

  window.addEventListener("load", () => {
    setTimeout(updateTimingMetrics, 120);
  });

  const refreshBtn = document.getElementById("refresh-timing");
  if (refreshBtn) {
    refreshBtn.addEventListener("click", updateTimingMetrics);
  }

  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
