import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Camera, Mic, Home, Search, ShoppingBag, User, BarChart2, Bell,
  ChevronLeft, ChevronRight, Globe, Check, X, Edit3, MapPin, Package,
  TrendingUp, Star, Filter, Plus, LogOut, ArrowRight, Upload, Loader2,
  ClipboardList, Store, Settings, AlertCircle, Heart, Sparkles, ScanLine, Gem, Hammer, Shirt
} from "lucide-react";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar
} from "recharts";

/* =========================================================================
   CONFIG
   -------------------------------------------------------------------------
   Every field name below matches API_Contracts.md character-for-character.
   Point this at the real backend once it's deployed — nothing else in this
   file needs to change. Until then, every call below falls back to mock
   data that is shaped exactly like the contract, so the app is fully
   demoable offline.
   ========================================================================= */
const API_BASE_URL = "https://sih-artisan-app-8kor.onrender.com"; // <-- change to the real backend URL

/* =========================================================================
   DESIGN TOKENS
   ========================================================================= */
const GlobalStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,500&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap');

    :root {
      --bg: #EFE7D8;
      --ivory: #F9F4E9;
      --card: #F6F2E8;
      --card-raised: #FCF9F2;
      --ink: #1C1712;
      --ink-soft: #6B6153;
      --ink-faint: #9A9080;
      --indigo: #26315A;
      --indigo-dark: #171F3D;
      --marigold: #E8A33D;
      --marigold-dark: #B87F22;
      --saffron: #E29A2E;
      --terracotta: #BE5A34;
      --terracotta-dark: #9A4526;
      --brick: #A63D40;
      --moss: #55673F;
      --sage: #7C8A5E;
      --hairline: #DFD5C0;
      --hairline-soft: rgba(28,23,18,0.08);
      --radius: 16px;
    }

    * { box-sizing: border-box; }

    .aa-root {
      font-family: 'Inter', sans-serif;
      color: var(--ink);
      background: var(--bg);
      background-image:
        radial-gradient(circle at 1px 1px, rgba(32,27,20,0.05) 1px, transparent 0);
      background-size: 18px 18px;
      min-height: 100vh;
      display: flex;
      align-items: flex-start;
      justify-content: center;
      padding: 24px 12px;
    }

    .aa-phone {
      width: 100%;
      max-width: 400px;
      min-height: 780px;
      background: var(--bg);
      border-radius: 34px;
      border: 8px solid var(--ink);
      box-shadow: 0 24px 60px rgba(32,27,20,0.35);
      overflow: hidden;
      position: relative;
      display: flex;
      flex-direction: column;
    }

    .aa-display, .aa-font-display {
      font-family: 'Fraunces', serif;
    }
    .aa-mono {
      font-family: 'IBM Plex Mono', monospace;
    }

    .aa-screen {
      flex: 1;
      overflow-y: auto;
      padding-bottom: 84px;
      position: relative;
    }
    .aa-screen::-webkit-scrollbar { width: 0; }

    .aa-topbar {
      position: sticky;
      top: 0;
      z-index: 10;
      background: var(--bg);
      padding: 18px 18px 12px 18px;
      display: flex;
      align-items: center;
      gap: 10px;
      border-bottom: 1px solid var(--hairline);
    }

    .aa-iconbtn {
      width: 36px; height: 36px;
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      background: var(--card);
      border: 1px solid var(--hairline);
      color: var(--ink);
      cursor: pointer;
      flex-shrink: 0;
      transition: transform .15s ease, background .15s ease;
    }
    .aa-iconbtn:hover { background: var(--card-raised); transform: translateY(-1px); }
    .aa-iconbtn:active { transform: scale(0.94); }

    .aa-bottomnav {
      position: absolute;
      bottom: 0; left: 0; right: 0;
      height: 72px;
      background: var(--card-raised);
      border-top: 1px solid var(--hairline);
      display: flex;
      align-items: center;
      justify-content: space-around;
      padding-bottom: 6px;
      z-index: 20;
    }
    .aa-navitem {
      display: flex; flex-direction: column; align-items: center; gap: 3px;
      color: var(--ink-faint);
      cursor: pointer;
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: .02em;
      transition: color .15s ease;
      background: none; border: none;
    }
    .aa-navitem.active { color: var(--indigo); }

    .aa-card {
      background: var(--card);
      border: 1px solid var(--hairline);
      border-radius: var(--radius);
      padding: 16px;
    }

    .aa-tag-card {
      background: var(--card-raised);
      border: 1.5px dashed var(--ink-faint);
      border-radius: 14px;
      padding: 16px;
      position: relative;
    }
    .aa-tag-card::before {
      content: '';
      position: absolute;
      top: -7px; left: 22px;
      width: 14px; height: 14px;
      background: var(--bg);
      border: 1.5px dashed var(--ink-faint);
      border-radius: 50%;
    }

    .aa-btn-primary {
      background: var(--indigo);
      color: #F6F2E8;
      border: none;
      border-radius: 12px;
      padding: 13px 18px;
      font-weight: 600;
      font-size: 14.5px;
      display: flex; align-items: center; justify-content: center; gap: 8px;
      cursor: pointer;
      transition: background .15s ease, transform .1s ease;
      width: 100%;
    }
    .aa-btn-primary:hover { background: var(--indigo-dark); }
    .aa-btn-primary:active { transform: scale(0.98); }
    .aa-btn-primary:disabled { opacity: .5; cursor: not-allowed; }

    .aa-btn-accent {
      background: var(--marigold);
      color: #201B14;
      border: none;
      border-radius: 12px;
      padding: 13px 18px;
      font-weight: 700;
      font-size: 14.5px;
      display: flex; align-items: center; justify-content: center; gap: 8px;
      cursor: pointer;
      width: 100%;
      transition: background .15s ease, transform .1s ease;
    }
    .aa-btn-accent:hover { background: var(--marigold-dark); }
    .aa-btn-accent:active { transform: scale(0.98); }

    .aa-btn-ghost {
      background: transparent;
      color: var(--ink);
      border: 1.5px solid var(--hairline);
      border-radius: 12px;
      padding: 12px 18px;
      font-weight: 600;
      font-size: 14px;
      display: flex; align-items: center; justify-content: center; gap: 8px;
      cursor: pointer;
      width: 100%;
    }
    .aa-btn-ghost:hover { background: var(--card); }

    .aa-input {
      width: 100%;
      background: var(--card-raised);
      border: 1.5px solid var(--hairline);
      border-radius: 10px;
      padding: 11px 13px;
      font-family: 'Inter', sans-serif;
      font-size: 14px;
      color: var(--ink);
      outline: none;
    }
    .aa-input:focus { border-color: var(--indigo); }
    .aa-input::placeholder { color: var(--ink-faint); }

    .aa-label {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: .06em;
      text-transform: uppercase;
      color: var(--ink-soft);
      margin-bottom: 6px;
      display: block;
    }

    .aa-chip {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 5px 11px;
      border-radius: 100px;
      border: 1px solid var(--hairline);
      background: var(--card-raised);
      font-size: 12px;
      font-weight: 600;
      color: var(--ink-soft);
      cursor: pointer;
      white-space: nowrap;
    }
    .aa-chip.active { background: var(--indigo); color: #F6F2E8; border-color: var(--indigo); }

    .aa-stamp {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 11px;
      font-weight: 600;
      padding: 3px 9px;
      border-radius: 100px;
      border: 1px solid currentColor;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .aa-status-pending { color: var(--marigold-dark); }
    .aa-status-shipped { color: var(--indigo); }
    .aa-status-delivered { color: var(--moss); }

    .aa-product-card {
      background: var(--card);
      border: 1px solid var(--hairline);
      border-radius: var(--radius);
      overflow: hidden;
      cursor: pointer;
      transition: transform .15s ease, box-shadow .15s ease;
    }
    .aa-product-card:hover { transform: translateY(-3px); box-shadow: 0 10px 24px rgba(32,27,20,0.12); }
    .aa-product-thumb {
      width: 100%; aspect-ratio: 1/1; object-fit: cover;
      background: var(--hairline);
      display: block;
    }

    .aa-fade-in { animation: aaFade .35s ease both; }
    @keyframes aaFade { from { opacity:0; transform: translateY(6px);} to { opacity:1; transform: translateY(0);} }

    .aa-spin { animation: aaSpin 1s linear infinite; }
    @keyframes aaSpin { to { transform: rotate(360deg); } }

    .aa-scroll-x {
      display: flex; gap: 8px; overflow-x: auto; padding-bottom: 4px;
    }
    .aa-scroll-x::-webkit-scrollbar { display: none; }

    /* ---------- Editorial type & structure ---------- */
    .aa-eyebrow {
      font-size: 10.5px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;
      color: var(--terracotta-dark);
      display: flex; align-items: center; gap: 6px;
    }
    .aa-eyebrow::before { content: ''; width: 14px; height: 1.5px; background: var(--terracotta); display: inline-block; }
    .aa-h1 { font-family: 'Fraunces', serif; font-weight: 600; line-height: 1.04; letter-spacing: -0.01em; }
    .aa-section-title { font-family: 'Fraunces', serif; font-size: 19px; font-weight: 600; letter-spacing: -0.01em; }
    .aa-link-btn { background: none; border: none; cursor: pointer; font-size: 12px; font-weight: 700; color: var(--terracotta-dark); display: inline-flex; align-items: center; gap: 3px; padding: 0; }

    /* ---------- Hero ---------- */
    .aa-hero {
      position: relative;
      width: 100%;
      min-height: 340px;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      overflow: hidden;
      background: var(--indigo);
    }
    .aa-hero img {
      position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
      transform: scale(1.02);
    }
    .aa-hero::after {
      content: '';
      position: absolute; inset: 0;
      background: linear-gradient(180deg, rgba(23,20,15,0.15) 0%, rgba(20,16,10,0.35) 55%, rgba(15,12,8,0.92) 100%);
    }
    .aa-hero-content { position: relative; z-index: 2; padding: 22px 20px 24px; color: #F9F4E9; }
    .aa-hero-eyebrow {
      font-size: 10.5px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase;
      color: var(--saffron); margin-bottom: 10px; display: flex; align-items: center; gap: 6px;
    }
    .aa-hero-headline {
      font-family: 'Fraunces', serif; font-weight: 600; font-size: 33px; line-height: 1.06;
      letter-spacing: -0.01em; text-wrap: balance;
    }
    .aa-hero-sub { font-size: 13px; color: rgba(249,244,233,0.82); margin-top: 10px; max-width: 280px; line-height: 1.5; }

    /* ---------- Category tiles ---------- */
    .aa-cat-tile {
      position: relative; border-radius: 14px; overflow: hidden; cursor: pointer;
      aspect-ratio: 1/0.85; flex-shrink: 0;
      box-shadow: 0 6px 16px rgba(28,23,18,0.14);
    }
    .aa-cat-tile img { width: 100%; height: 100%; object-fit: cover; transition: transform .4s ease; }
    .aa-cat-tile:hover img { transform: scale(1.08); }
    .aa-cat-tile::after {
      content: '';
      position: absolute; inset: 0;
      background: linear-gradient(180deg, rgba(20,16,10,0.05) 30%, rgba(15,12,8,0.78) 100%);
    }
    .aa-cat-tile-label {
      position: absolute; left: 10px; bottom: 9px; z-index: 2;
      color: #F9F4E9; font-weight: 700; font-size: 12.5px; text-transform: capitalize;
      letter-spacing: .01em;
    }

    /* ---------- Premium product card ---------- */
    .aa-pcard {
      position: relative; cursor: pointer; background: none;
    }
    .aa-pcard-media {
      position: relative; width: 100%; aspect-ratio: 1/1.08; border-radius: 14px; overflow: hidden;
      background: var(--hairline);
    }
    .aa-pcard-media img {
      width: 100%; height: 100%; object-fit: cover; display: block;
      transition: transform .5s cubic-bezier(.2,.7,.3,1);
    }
    .aa-pcard:hover .aa-pcard-media img { transform: scale(1.07); }
    .aa-pcard-fav {
      position: absolute; top: 8px; right: 8px; z-index: 3;
      width: 28px; height: 28px; border-radius: 50%;
      background: rgba(249,244,233,0.88);
      backdrop-filter: blur(2px);
      display: flex; align-items: center; justify-content: center;
      border: none; cursor: pointer;
      transition: transform .15s ease;
    }
    .aa-pcard-fav:active { transform: scale(0.88); }
    .aa-pcard-body { padding: 9px 2px 0; }
    .aa-pcard-title {
      font-size: 12.5px; font-weight: 600; line-height: 1.3; color: var(--ink);
      overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
    }
    .aa-pcard-meta { font-size: 10.5px; color: var(--ink-faint); display: flex; align-items: center; gap: 3px; margin-top: 3px; }
    .aa-pcard-price { font-family: 'Fraunces', serif; font-weight: 600; font-size: 14.5px; color: var(--terracotta-dark); margin-top: 4px; }

    /* ---------- AI flow ---------- */
    .aa-flow-wrap { display: flex; flex-direction: column; align-items: center; padding: 10px 8px 4px; }
    .aa-flow-step {
      display: flex; align-items: center; gap: 10px; width: 100%;
      opacity: 0.3; transform: translateY(4px);
      transition: opacity .5s ease, transform .5s ease;
    }
    .aa-flow-step.aa-flow-active { opacity: 1; transform: translateY(0); }
    .aa-flow-step.aa-flow-done { opacity: 0.55; transform: translateY(0); }
    .aa-flow-dot {
      width: 26px; height: 26px; border-radius: 50%; flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
      background: var(--card-raised); border: 1.5px solid var(--hairline);
      transition: background .3s ease, border-color .3s ease;
    }
    .aa-flow-step.aa-flow-active .aa-flow-dot, .aa-flow-step.aa-flow-done .aa-flow-dot {
      background: var(--indigo); border-color: var(--indigo);
    }
    .aa-flow-line {
      width: 1.5px; height: 22px; background: var(--hairline); margin-left: 12.5px;
    }
    .aa-flow-text { font-size: 12.5px; font-weight: 600; color: var(--ink-soft); }
    .aa-flow-step.aa-flow-active .aa-flow-text, .aa-flow-step.aa-flow-done .aa-flow-text { color: var(--ink); }
    .aa-pulse-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--saffron); animation: aaPulse 1.1s ease-in-out infinite; }
    @keyframes aaPulse { 0%,100% { opacity: .35; transform: scale(0.8);} 50% { opacity: 1; transform: scale(1.1);} }

    /* ---------- Floating add / nav polish ---------- */
    .aa-bottomnav {
      backdrop-filter: blur(6px);
    }
    .aa-fab {
      position: absolute; top: -22px; left: 50%; transform: translateX(-50%);
      width: 52px; height: 52px; border-radius: 50%;
      background: var(--terracotta);
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 10px 22px rgba(190,90,52,0.45), 0 0 0 6px var(--bg);
      border: none; cursor: pointer; color: #F9F4E9;
      transition: transform .15s ease;
    }
    .aa-fab:active { transform: translateX(-50%) scale(0.92); }

    /* ---------- Detail hero image ---------- */
    .aa-detail-media { position: relative; width: 100%; aspect-ratio: 1/1; overflow: hidden; }
    .aa-detail-media img { width: 100%; height: 100%; object-fit: cover; }
    .aa-detail-backbtn {
      position: absolute; top: 14px; left: 14px; z-index: 4;
      width: 36px; height: 36px; border-radius: 50%;
      background: rgba(249,244,233,0.9); backdrop-filter: blur(2px);
      display: flex; align-items: center; justify-content: center; border: none; cursor: pointer;
    }

    .aa-divider { height: 1px; background: var(--hairline); margin: 16px 0; border: none; }
  `}</style>
);

/* =========================================================================
   MOCK DATA — shaped EXACTLY like API_Contracts.md.
   Used only when a real fetch to API_BASE_URL fails (offline demo mode).
   ========================================================================= */
const MOCK_BUYERS = [
  { buyer_id: "buy_12", name: "Rajasthan Handicrafts Co-op", match_score: 0.91 },
  { buyer_id: "buy_45", name: "Local Craft Fair - Jaipur", match_score: 0.84 },
  { buyer_id: "buy_78", name: "Heritage Home Decor Exports", match_score: 0.77 },
];

const CATEGORIES = ["pottery", "textile", "jewelry", "woodwork"];

let mockProductSeq = 456;
let mockOrderSeq = 900;
const mockProductsDB = [
  {
    product_id: "prod_101",
    artisan_id: "art_123",
    image_url: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=600&q=80",
    category: "pottery",
    material: "clay",
    colors: ["brown", "beige"],
    style: "handmade traditional",
    title: { en: "Handmade Traditional Clay Pot", hi: "हस्तनिर्मित पारंपरिक मिट्टी का बर्तन" },
    description: {
      en: "A beautifully handcrafted clay pot in warm earthen tones, shaped using traditional wheel techniques.",
      hi: "पारंपरिक तकनीकों से बना यह मिट्टी का बर्तन भूरे रंग में बेहद खूबसूरत है।",
    },
    tags: ["pottery", "clay", "handmade", "traditional"],
    price_suggested: 450,
    price_final: 500,
    location: "Jaipur, Rajasthan",
    views: 214, inquiries: 18, orders: 6,
  },
  {
    product_id: "prod_102",
    artisan_id: "art_123",
    image_url: "https://images.unsplash.com/photo-1528291151377-e001e17e7e04?w=600&q=80",
    category: "textile",
    material: "cotton",
    colors: ["indigo", "white"],
    style: "block print",
    title: { en: "Hand Block-Printed Cotton Stole", hi: "हाथ से छपा सूती स्टोल" },
    description: {
      en: "Soft cotton stole hand block-printed with an indigo dye motif, made by artisans in Bagru.",
      hi: "बागरू के कारीगरों द्वारा नील रंग से हाथ से छापा गया मुलायम सूती स्टोल।",
    },
    tags: ["textile", "cotton", "block-print", "indigo"],
    price_suggested: 620,
    price_final: 650,
    location: "Bagru, Rajasthan",
    views: 132, inquiries: 9, orders: 3,
  },
];

const mockOrdersDB = [
  { order_id: "ord_900", product_id: "prod_101", buyer_id: "buy_12", quantity: 2, status: "shipped", artisan_id: "art_123" },
  { order_id: "ord_901", product_id: "prod_102", buyer_id: "buy_45", quantity: 1, status: "pending", artisan_id: "art_123" },
  { order_id: "ord_902", product_id: "prod_101", buyer_id: "buy_78", quantity: 1, status: "delivered", artisan_id: "art_123" },
];

/* =========================================================================
   API LAYER
   Every function sends/returns the exact JSON shape from API_Contracts.md.
   On network failure (no backend deployed yet) it resolves with mock data
   in the same shape, so the UI never needs to know the difference.
   ========================================================================= */
async function callApi(path, method, body) {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error("bad status");
    return await res.json();
  } catch (e) {
    throw e; // caller decides the mock fallback for this endpoint
  }
}

const api = {
  // POST /api/auth/signup
  async signup({ name, phone, role, location }) {
    try {
      return await callApi("/api/auth/signup", "POST", { name, phone, role, location });
    } catch {
      return { token: "mock_token_" + Date.now(), user_id: "user_" + Math.floor(Math.random() * 9000) };
    }
  },
  // POST /api/auth/login
  async login({ phone, otp }) {
    try {
      return await callApi("/api/auth/login", "POST", { phone, otp });
    } catch {
      return { token: "mock_token_" + Date.now(), user_id: "art_123" };
    }
  },
  // POST /api/cv/recognize
  async recognizeImage({ image_base64 }) {
    try {
      return await callApi("/api/cv/recognize", "POST", { image_base64 });
    } catch {
      const cat = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
      const byCat = {
        pottery: { material: "clay", colors: ["brown", "beige"], style: "handmade traditional" },
        textile: { material: "cotton", colors: ["indigo", "white"], style: "block print" },
        jewelry: { material: "silver", colors: ["silver", "turquoise"], style: "oxidised traditional" },
        woodwork: { material: "sheesham wood", colors: ["brown", "amber"], style: "hand-carved" },
      }[cat];
      return { category: cat, ...byCat, confidence: +(0.7 + Math.random() * 0.25).toFixed(2) };
    }
  },
  // POST /api/nlp/generate-catalog
  async generateCatalog({ category, material, colors, style, languages }) {
    try {
      return await callApi("/api/nlp/generate-catalog", "POST", { category, material, colors, style, languages });
    } catch {
      const titleEn = `Handmade ${style ? style.split(" ")[0] : ""} ${material} ${category}`.replace(/\s+/g, " ").trim();
      return {
        en: {
          title: titleEn.replace(/\b\w/g, (c) => c.toUpperCase()),
          description: `A beautifully handcrafted ${category} made from ${material}, finished in a ${style} style with ${colors.join(" and ")} tones.`,
        },
        hi: {
          title: `हस्तनिर्मित ${category}`,
          description: `यह ${category} ${material} से हाथ से बनाया गया है, ${style} शैली में।`,
        },
        tags: [category, material, "handmade", ...(style ? style.split(" ") : [])].slice(0, 6),
      };
    }
  },
  // POST /api/nlp/speech-to-text
  async speechToText({ audio_base64, language }) {
    try {
      return await callApi("/api/nlp/speech-to-text", "POST", { audio_base64, language });
    } catch {
      return {
        transcribed_text:
          language === "hi" ? "यह मिट्टी का बना हुआ बर्तन है" : "This is a handmade product with traditional craftsmanship",
      };
    }
  },
  // POST /api/market/suggest-price
  async suggestPrice({ category, material, size, location }) {
    try {
      return await callApi("/api/market/suggest-price", "POST", { category, material, size, location });
    } catch {
      const base = { pottery: 350, textile: 500, jewelry: 900, woodwork: 700 }[category] || 400;
      const min = base, max = Math.round(base * 1.4);
      return {
        suggested_price_range: { min, max },
        suggested_price: Math.round((min + max) / 2),
        reasoning: `Based on average prices for similar ${material} ${category} items sold near ${location || "this region"}.`,
      };
    }
  },
  // POST /api/market/match-buyers
  async matchBuyers({ product_id, category, location, price }) {
    try {
      return await callApi("/api/market/match-buyers", "POST", { product_id, category, location, price });
    } catch {
      return { recommended_buyers: MOCK_BUYERS };
    }
  },
  // POST /api/products
  async createProduct(payload) {
    try {
      return await callApi("/api/products", "POST", payload);
    } catch {
      mockProductSeq += 1;
      const product_id = `prod_${mockProductSeq}`;
      mockProductsDB.unshift({ ...payload, product_id, views: 0, inquiries: 0, orders: 0 });
      return { product_id, status: "created" };
    }
  },
  // GET /api/products/{product_id}
  async getProduct(product_id) {
    try {
      return await callApi(`/api/products/${product_id}`, "GET");
    } catch {
      return mockProductsDB.find((p) => p.product_id === product_id) || null;
    }
  },
  // GET /api/products?artisan_id=art_123
  async listProductsByArtisan(artisan_id) {
    try {
      return await callApi(`/api/products?artisan_id=${artisan_id}`, "GET");
    } catch {
      return mockProductsDB.filter((p) => p.artisan_id === artisan_id);
    }
  },
  async listAllProducts() {
    try {
      return await callApi(`/api/products`, "GET");
    } catch {
      return mockProductsDB;
    }
  },
  // PUT /api/products/{product_id}
  async updateProduct(product_id, payload) {
    try {
      return await callApi(`/api/products/${product_id}`, "PUT", payload);
    } catch {
      const idx = mockProductsDB.findIndex((p) => p.product_id === product_id);
      if (idx >= 0) mockProductsDB[idx] = { ...mockProductsDB[idx], ...payload };
      return { product_id, status: "updated" };
    }
  },
  // DELETE /api/products/{product_id}
  async deleteProduct(product_id) {
    try {
      return await callApi(`/api/products/${product_id}`, "DELETE");
    } catch {
      const idx = mockProductsDB.findIndex((p) => p.product_id === product_id);
      if (idx >= 0) mockProductsDB.splice(idx, 1);
      return { product_id, status: "deleted" };
    }
  },
  // POST /api/orders
  async createOrder({ product_id, buyer_id, quantity }) {
    try {
      return await callApi("/api/orders", "POST", { product_id, buyer_id, quantity });
    } catch {
      mockOrderSeq += 1;
      const order_id = `ord_${mockOrderSeq}`;
      const product = mockProductsDB.find((p) => p.product_id === product_id);
      mockOrdersDB.unshift({
        order_id, product_id, buyer_id, quantity, status: "pending",
        artisan_id: product ? product.artisan_id : "art_123",
      });
      return { order_id, status: "created" };
    }
  },
  // GET /api/orders?artisan_id=... or ?buyer_id=...
  async listOrders({ artisan_id, buyer_id }) {
    try {
      const qs = artisan_id ? `artisan_id=${artisan_id}` : `buyer_id=${buyer_id}`;
      return await callApi(`/api/orders?${qs}`, "GET");
    } catch {
      if (artisan_id) return mockOrdersDB.filter((o) => o.artisan_id === artisan_id);
      return mockOrdersDB.filter((o) => o.buyer_id === buyer_id);
    }
  },
  // PUT /api/orders/{order_id}/status
  async updateOrderStatus(order_id, status) {
    try {
      return await callApi(`/api/orders/${order_id}/status`, "PUT", { status });
    } catch {
      const idx = mockOrdersDB.findIndex((o) => o.order_id === order_id);
      if (idx >= 0) mockOrdersDB[idx].status = status;
      return { order_id, status };
    }
  },
  // GET /api/analytics/{artisan_id}
  async getAnalytics(artisan_id) {
    try {
      return await callApi(`/api/analytics/${artisan_id}`, "GET");
    } catch {
      return {
        total_views: 214,
        total_inquiries: 18,
        total_orders: 6,
        trending_categories: ["pottery", "textiles"],
        monthly_sales: [
          { month: "April", sales: 2100 },
          { month: "May", sales: 2600 },
          { month: "June", sales: 3200 },
          { month: "July", sales: 4100 },
        ],
      };
    }
  },
};

/* =========================================================================
   SMALL UI PRIMITIVES
   ========================================================================= */
const TopBar = ({ title, onBack, right }) => (
  <div className="aa-topbar">
    {onBack ? (
      <button className="aa-iconbtn" onClick={onBack} aria-label="Back">
        <ChevronLeft size={18} />
      </button>
    ) : (
      <div style={{ width: 36 }} />
    )}
    <div className="aa-display" style={{ fontSize: 18, fontWeight: 600, flex: 1 }}>{title}</div>
    {right || <div style={{ width: 36 }} />}
  </div>
);

const BottomNav = ({ role, active, onNavigate }) => {
  const artisanItems = [
    { key: "home", label: "Home", icon: Home },
    { key: "myProducts", label: "Storefront", icon: Store },
    { key: "camera", label: "Add", icon: Plus },
    { key: "orders", label: "Orders", icon: ClipboardList },
    { key: "profile", label: "Profile", icon: User },
  ];
  const buyerItems = [
    { key: "home", label: "Home", icon: Home },
    { key: "search", label: "Search", icon: Search },
    { key: "orders", label: "Orders", icon: ShoppingBag },
    { key: "notifications", label: "Alerts", icon: Bell },
    { key: "profile", label: "Profile", icon: User },
  ];
  const items = role === "buyer" ? buyerItems : artisanItems;
  return (
    <div className="aa-bottomnav">
      {items.map(({ key, label, icon: Icon }) =>
        role === "artisan" && key === "camera" ? (
          <button key={key} className="aa-fab" onClick={() => onNavigate(key)} aria-label={label}>
            <Icon size={22} strokeWidth={2.4} />
          </button>
        ) : (
          <button
            key={key}
            className={`aa-navitem ${active === key ? "active" : ""}`}
            onClick={() => onNavigate(key)}
          >
            <Icon size={19} strokeWidth={active === key ? 2.4 : 2} />
            {label}
          </button>
        )
      )}
    </div>
  );
};

const Field = ({ label, children }) => (
  <div style={{ marginBottom: 14 }}>
    <span className="aa-label">{label}</span>
    {children}
  </div>
);

const StatusStamp = ({ status }) => (
  <span className={`aa-stamp aa-status-${status}`}>
    <span style={{ width: 6, height: 6, borderRadius: "50%", background: "currentColor" }} />
    {status}
  </span>
);

const CATEGORY_STYLE = {
  pottery: { icon: Package, bg: "linear-gradient(150deg,#BE5A34,#8C3F22)" },
  textile: { icon: Shirt, bg: "linear-gradient(150deg,#26315A,#171F3D)" },
  jewelry: { icon: Gem, bg: "linear-gradient(150deg,#E29A2E,#B87F22)" },
  woodwork: { icon: Hammer, bg: "linear-gradient(150deg,#55673F,#3C4A2A)" },
};

/* Premium product card — visual only, same data/handlers as before */
const ProductCard = ({ product, onOpen, language = "en" }) => {
  const [fav, setFav] = useState(false);
  const t = language;
  return (
    <div className="aa-pcard" onClick={() => onOpen(product.product_id)}>
      <div className="aa-pcard-media">
        <img src={product.image_url} alt={product.title?.[t] || product.title?.en} />
        <button
          className="aa-pcard-fav"
          onClick={(e) => { e.stopPropagation(); setFav((f) => !f); }}
          aria-label="Save"
        >
          <Heart size={13} color={fav ? "var(--terracotta)" : "var(--ink)"} fill={fav ? "var(--terracotta)" : "none"} />
        </button>
      </div>
      <div className="aa-pcard-body">
        <div className="aa-pcard-title">{product.title?.[t] || product.title?.en}</div>
        {product.location && (
          <div className="aa-pcard-meta"><MapPin size={9} /> {product.location.split(",")[0]}</div>
        )}
        <div className="aa-pcard-price">₹{product.price_final}</div>
      </div>
    </div>
  );
};

/* =========================================================================
   SCREENS
   ========================================================================= */

function SplashScreen({ onChoose }) {
  return (
    <div className="aa-screen aa-fade-in" style={{ padding: 0, display: "flex", flexDirection: "column", height: "100%" }}>
      <div className="aa-hero" style={{ minHeight: 420 }}>
        <img src="https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=900&q=80" alt="Handmade clay pottery" />
        <div className="aa-hero-content">
          <div className="aa-hero-eyebrow"><Sparkles size={11} /> Kaarigar Bazaar</div>
          <div className="aa-hero-headline">Crafted by hands.<br />Found by you.</div>
          <div className="aa-hero-sub">AI-assisted market linkage that turns a single photo into a listing — and connects it straight to buyers who want it.</div>
        </div>
      </div>

      <div style={{ padding: "22px 20px 26px", flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div className="aa-eyebrow" style={{ marginBottom: 14, justifyContent: "center" }}>Continue as</div>
        <div style={{ display: "flex", gap: 12 }}>
          <button
            className="aa-tag-card"
            style={{ flex: 1, textAlign: "center", cursor: "pointer", background: "var(--card-raised)" }}
            onClick={() => onChoose("artisan")}
          >
            <Store size={22} style={{ margin: "0 auto 8px", color: "var(--terracotta)" }} />
            <div style={{ fontWeight: 700, fontSize: 14 }}>Artisan</div>
            <div style={{ fontSize: 11.5, color: "var(--ink-soft)", marginTop: 2 }}>I make & sell crafts</div>
          </button>
          <button
            className="aa-tag-card"
            style={{ flex: 1, textAlign: "center", cursor: "pointer", background: "var(--card-raised)" }}
            onClick={() => onChoose("buyer")}
          >
            <ShoppingBag size={22} style={{ margin: "0 auto 8px", color: "var(--indigo)" }} />
            <div style={{ fontWeight: 700, fontSize: 14 }}>Buyer</div>
            <div style={{ fontSize: 11.5, color: "var(--ink-soft)", marginTop: 2 }}>I want to discover crafts</div>
          </button>
        </div>
      </div>
    </div>
  );
}

function AuthScreen({ role, onAuthed }) {
  const [step, setStep] = useState("phone"); // phone -> otp
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const sendOtp = async () => {
    if (!phone || phone.length < 10) return;
    setLoading(true);
    await api.signup({ name: name || "New User", phone, role, location });
    setLoading(false);
    setStep("otp");
  };

  const verifyOtp = async () => {
    setLoading(true);
    const res = await api.login({ phone, otp: otp || "1234" });
    setLoading(false);
    onAuthed({ user_id: res.user_id, token: res.token, name: name || "New User", phone, role, location });
  };

  return (
    <div className="aa-screen aa-fade-in" style={{ padding: 24, display: "flex", flexDirection: "column", justifyContent: "center", minHeight: "100%" }}>
      <div className="aa-display" style={{ fontSize: 24, fontWeight: 600, marginBottom: 4 }}>
        {step === "phone" ? "Sign up / Log in" : "Verify your number"}
      </div>
      <div style={{ color: "var(--ink-soft)", fontSize: 13.5, marginBottom: 26 }}>
        {step === "phone" ? `Continuing as ${role}` : `We sent a code to ${phone}`}
      </div>

      {step === "phone" ? (
        <>
          <Field label="Full name">
            <input className="aa-input" placeholder="e.g. Meera Devi" value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Phone number">
            <input className="aa-input" placeholder="98XXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="numeric" />
          </Field>
          <Field label="Location">
            <input className="aa-input" placeholder="e.g. Jaipur, Rajasthan" value={location} onChange={(e) => setLocation(e.target.value)} />
          </Field>
          <button className="aa-btn-primary" onClick={sendOtp} disabled={loading}>
            {loading ? <Loader2 size={16} className="aa-spin" /> : <>Send OTP <ArrowRight size={16} /></>}
          </button>
        </>
      ) : (
        <>
          <Field label="Enter OTP">
            <input className="aa-input" placeholder="4-digit code" value={otp} onChange={(e) => setOtp(e.target.value)} inputMode="numeric" style={{ letterSpacing: 6, fontSize: 18, textAlign: "center" }} />
          </Field>
          <button className="aa-btn-primary" onClick={verifyOtp} disabled={loading}>
            {loading ? <Loader2 size={16} className="aa-spin" /> : <>Verify & continue <Check size={16} /></>}
          </button>
          <button className="aa-btn-ghost" style={{ marginTop: 10 }} onClick={() => setStep("phone")}>Change number</button>
        </>
      )}
    </div>
  );
}

function HomeArtisanScreen({ user, products, onOpenProduct, onNavigate }) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const firstName = user.name.split(" ")[0];

  return (
    <>
      <TopBar
        title={<span className="aa-eyebrow">Your storefront</span>}
        right={<button className="aa-iconbtn" onClick={() => onNavigate("notifications")}><Bell size={17} /></button>}
      />
      <div className="aa-screen aa-fade-in" style={{ padding: "16px 18px 0" }}>
        <div className="aa-h1" style={{ fontSize: 26 }}>{greeting}, {firstName}.</div>
        <div style={{ fontSize: 13, color: "var(--ink-soft)", marginTop: 4, marginBottom: 18 }}>
          Here's how your craft is doing today.
        </div>

        <button
          onClick={() => onNavigate("camera")}
          style={{
            position: "relative", width: "100%", border: "none", cursor: "pointer",
            borderRadius: 16, overflow: "hidden", padding: 0, minHeight: 118,
            display: "flex", alignItems: "center", marginBottom: 20,
            background: "linear-gradient(120deg, var(--terracotta) 0%, #9A4526 100%)",
            boxShadow: "0 12px 26px rgba(190,90,52,0.32)",
          }}
        >
          <div style={{ padding: "18px 20px", textAlign: "left", color: "#F9F4E9", flex: 1 }}>
            <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, fontSize: 19 }}>Add your craft</div>
            <div style={{ fontSize: 12, opacity: 0.85, marginTop: 4, maxWidth: 190 }}>Snap a photo — AI writes the listing for you</div>
          </div>
          <div style={{
            width: 56, height: 56, borderRadius: "50%", background: "rgba(249,244,233,0.16)",
            border: "1.5px solid rgba(249,244,233,0.5)",
            display: "flex", alignItems: "center", justifyContent: "center", marginRight: 18, flexShrink: 0,
          }}>
            <Camera size={22} color="#F9F4E9" />
          </div>
        </button>

        <button
          onClick={() => onNavigate("analytics")}
          style={{ display: "flex", gap: 10, marginBottom: 24, width: "100%", background: "none", border: "none", cursor: "pointer", padding: 0 }}
        >
          {[["Views", "214", TrendingUp], ["Inquiries", "18", Star], ["Orders", "6", Package]].map(([label, val, Icon]) => (
            <div key={label} style={{ flex: 1, textAlign: "center", padding: "12px 6px", borderRight: label !== "Orders" ? "1px solid var(--hairline)" : "none" }}>
              <Icon size={15} style={{ margin: "0 auto 6px", color: "var(--terracotta)" }} />
              <div className="aa-mono" style={{ fontWeight: 700, fontSize: 17, color: "var(--ink)" }}>{val}</div>
              <div style={{ fontSize: 10.5, color: "var(--ink-soft)", marginTop: 1 }}>{label}</div>
            </div>
          ))}
        </button>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12 }}>
          <div className="aa-section-title">Your crafts</div>
          <button className="aa-link-btn" onClick={() => onNavigate("myProducts")}>View all <ChevronRight size={13} /></button>
        </div>
        {products.length === 0 ? (
          <div style={{ textAlign: "center", padding: "30px 10px", color: "var(--ink-soft)", fontSize: 13.5, border: "1px dashed var(--hairline)", borderRadius: 14 }}>
            No products yet — tap "Add your craft" to list your first piece.
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, paddingBottom: 8 }}>
            {products.slice(0, 4).map((p) => (
              <ProductCard key={p.product_id} product={p} onOpen={onOpenProduct} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function HomeBuyerScreen({ user, products, onOpenProduct, onNavigate }) {
  return (
    <div className="aa-screen aa-fade-in" style={{ padding: 0 }}>
      <div className="aa-hero" style={{ minHeight: 300 }}>
        <img src="https://images.unsplash.com/photo-1528291151377-e001e17e7e04?w=900&q=80" alt="Handloom textile craft" />
        <button className="aa-iconbtn" style={{ position: "absolute", top: 16, right: 16, zIndex: 3, background: "rgba(249,244,233,0.9)" }} onClick={() => onNavigate("search")}>
          <Search size={16} />
        </button>
        <div className="aa-hero-content">
          <div className="aa-hero-eyebrow"><Sparkles size={11} /> Discover</div>
          <div className="aa-hero-headline" style={{ fontSize: 27 }}>Crafted by hands.<br />Found by you.</div>
          <div className="aa-hero-sub">Genuine, hand-made pieces sourced directly from artisans across India.</div>
        </div>
      </div>

      <div style={{ padding: "20px 18px 0" }}>
        <div className="aa-eyebrow" style={{ marginBottom: 12 }}>Browse by craft</div>
        <div className="aa-scroll-x" style={{ marginBottom: 24, gap: 12 }}>
          {CATEGORIES.map((c) => {
            const meta = CATEGORY_STYLE[c] || CATEGORY_STYLE.pottery;
            const Icon = meta.icon;
            return (
              <div key={c} className="aa-cat-tile" style={{ width: 100, background: meta.bg }} onClick={() => onNavigate("search")}>
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon size={30} color="rgba(249,244,233,0.35)" />
                </div>
                <div className="aa-cat-tile-label">{c}</div>
              </div>
            );
          })}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12 }}>
          <div className="aa-section-title">Featured for you</div>
          <button className="aa-link-btn" onClick={() => onNavigate("search")}>See all <ChevronRight size={13} /></button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, paddingBottom: 8 }}>
          {products.map((p) => (
            <ProductCard key={p.product_id} product={p} onOpen={onOpenProduct} />
          ))}
        </div>
      </div>
    </div>
  );
}

const AI_FLOW_STEPS = ["Photo captured", "Understanding your craft…", "Detecting category, material & style", "Your listing is ready"];

function CameraUploadScreen({ onCaptured, onBack }) {
  const fileRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [flowStep, setFlowStep] = useState(0);

  const handleFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const proceed = async () => {
    setBusy(true);
    setFlowStep(0);
    const image_base64 = preview.split(",")[1] || preview;
    const t1 = setTimeout(() => setFlowStep(1), 250);
    const t2 = setTimeout(() => setFlowStep(2), 900);
    await onCaptured(image_base64, preview);
    clearTimeout(t1); clearTimeout(t2);
    setFlowStep(3);
    setBusy(false);
  };

  return (
    <>
      <TopBar title="Add a craft" onBack={onBack} />
      <div className="aa-screen aa-fade-in" style={{ padding: 18 }}>
        {!busy ? (
          <>
            <div className="aa-eyebrow" style={{ marginBottom: 10 }}>Step 1 of 2</div>
            <div
              className="aa-tag-card"
              style={{
                aspectRatio: "1/1", display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center", cursor: "pointer",
                overflow: "hidden", padding: 0,
              }}
              onClick={() => fileRef.current && fileRef.current.click()}
            >
              {preview ? (
                <img src={preview} alt="preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <>
                  <Camera size={34} color="var(--ink-soft)" />
                  <div style={{ marginTop: 10, fontWeight: 600, fontSize: 13.5 }}>Tap to capture or choose a photo</div>
                  <div style={{ fontSize: 11.5, color: "var(--ink-soft)", marginTop: 4 }}>Good light, plain background works best</div>
                </>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" capture="environment" style={{ display: "none" }} onChange={(e) => handleFile(e.target.files[0])} />

            <div style={{ marginTop: 16, display: "flex", gap: 10 }}>
              <button className="aa-btn-ghost" onClick={() => fileRef.current && fileRef.current.click()}>
                <Upload size={15} /> {preview ? "Retake" : "Choose photo"}
              </button>
            </div>

            <button className="aa-btn-primary" style={{ marginTop: 18, background: "var(--terracotta)" }} disabled={!preview} onClick={proceed}>
              Use this photo <ArrowRight size={16} />
            </button>
          </>
        ) : (
          <div style={{ paddingTop: 20 }}>
            <div style={{ borderRadius: 16, overflow: "hidden", marginBottom: 26, position: "relative" }}>
              <img src={preview} alt="" style={{ width: "100%", aspectRatio: "1/1", objectFit: "cover", filter: "saturate(0.9)" }} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(20,16,10,0.05), rgba(20,16,10,0.55))" }} />
              <div style={{ position: "absolute", left: 14, bottom: 12, color: "#F9F4E9", fontWeight: 700, fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>
                <ScanLine size={15} /> Reading the photo
              </div>
            </div>
            <div className="aa-flow-wrap">
              {AI_FLOW_STEPS.map((label, i) => (
                <React.Fragment key={label}>
                  <div className={`aa-flow-step ${i === flowStep ? "aa-flow-active" : i < flowStep ? "aa-flow-done" : ""}`}>
                    <div className="aa-flow-dot">
                      {i < flowStep ? <Check size={12} color="#F9F4E9" /> : i === flowStep ? <span className="aa-pulse-dot" /> : null}
                    </div>
                    <div className="aa-flow-text">{label}</div>
                  </div>
                  {i < AI_FLOW_STEPS.length - 1 && <div className="aa-flow-line" />}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function ReviewProductScreen({ draft, setDraft, language, setLanguage, onPublish, onBack, artisanLocation }) {
  const [recording, setRecording] = useState(false);
  const [busyField, setBusyField] = useState(null);

  const handleMic = async () => {
    setRecording(true);
    // In production this records real audio via MediaRecorder and sends
    // audio_base64 to /api/nlp/speech-to-text. For this demo build we
    // simulate a short recording, matching the contract's request/response shape.
    await new Promise((r) => setTimeout(r, 900));
    const res = await api.speechToText({ audio_base64: "demo_audio_base64", language });
    setDraft((d) => ({
      ...d,
      description: { ...d.description, [language]: res.transcribed_text },
    }));
    setRecording(false);
  };

  const regenerateText = async () => {
    setBusyField("catalog");
    const res = await api.generateCatalog({
      category: draft.category, material: draft.material, colors: draft.colors,
      style: draft.style, languages: ["en", "hi"],
    });
    setDraft((d) => ({ ...d, title: { en: res.en.title, hi: res.hi.title }, description: { en: res.en.description, hi: res.hi.description }, tags: res.tags }));
    setBusyField(null);
  };

  const t = language;

  return (
    <>
      <TopBar
        title="Review product"
        onBack={onBack}
        right={
          <button className="aa-iconbtn" onClick={() => setLanguage(t === "en" ? "hi" : "en")} title="Toggle language">
            <Globe size={16} />
          </button>
        }
      />
      <div className="aa-screen aa-fade-in" style={{ padding: 18 }}>
        <div className="aa-eyebrow" style={{ marginBottom: 10 }}><Sparkles size={11} /> Step 2 of 2 — your listing is ready</div>
        <img src={draft.imagePreview} alt="product" style={{ width: "100%", aspectRatio: "1/1", objectFit: "cover", borderRadius: 16 }} />

        <div className="aa-tag-card" style={{ marginTop: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}><ScanLine size={13} color="var(--terracotta)" /> AI inspection tag</div>
            <span className="aa-stamp" style={{ color: "var(--moss)" }}>
              {Math.round((draft.confidence || 0) * 100)}% match
            </span>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span className="aa-chip active">{draft.category}</span>
            <span className="aa-chip">{draft.material}</span>
            <span className="aa-chip">{draft.style}</span>
            {draft.colors.map((c) => <span key={c} className="aa-chip">{c}</span>)}
          </div>
        </div>

        <div style={{ marginTop: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="aa-label" style={{ marginBottom: 0 }}>Title ({t.toUpperCase()})</span>
            <button onClick={regenerateText} style={{ background: "none", border: "none", color: "var(--terracotta-dark)", fontSize: 11.5, fontWeight: 700, cursor: "pointer", display: "flex", gap: 4, alignItems: "center" }}>
              {busyField === "catalog" ? <Loader2 size={12} className="aa-spin" /> : <Edit3 size={12} />} Regenerate
            </button>
          </div>
          <input
            className="aa-input aa-font-display"
            style={{ fontSize: 17, fontWeight: 600, padding: "12px 13px" }}
            value={draft.title[t]}
            onChange={(e) => setDraft((d) => ({ ...d, title: { ...d.title, [t]: e.target.value } }))}
          />
        </div>

        <Field label={`Description (${t.toUpperCase()})`}>
          <div style={{ position: "relative" }}>
            <textarea
              className="aa-input"
              rows={4}
              value={draft.description[t]}
              onChange={(e) => setDraft((d) => ({ ...d, description: { ...d.description, [t]: e.target.value } }))}
              style={{ resize: "none", paddingRight: 42 }}
            />
            <button
              className="aa-iconbtn"
              onClick={handleMic}
              style={{
                position: "absolute", right: 6, bottom: 6, width: 30, height: 30,
                background: recording ? "var(--brick)" : "var(--card)",
                color: recording ? "#fff" : "var(--ink)",
              }}
              title="Speak instead of typing"
            >
              <Mic size={14} />
            </button>
          </div>
          {recording && <div style={{ fontSize: 11, color: "var(--brick)", marginTop: 4 }}>Listening…</div>}
        </Field>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
          {draft.tags.map((tag) => <span key={tag} className="aa-mono" style={{ fontSize: 10.5, background: "var(--card-raised)", border: "1px solid var(--hairline)", borderRadius: 6, padding: "3px 7px" }}>#{tag}</span>)}
        </div>

        <div className="aa-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <span className="aa-label" style={{ marginBottom: 0 }}>Price</span>
            <span style={{ fontSize: 11, color: "var(--ink-soft)" }}>
              Suggested ₹{draft.price_suggested_range?.min}–₹{draft.price_suggested_range?.max}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span className="aa-mono" style={{ fontWeight: 700 }}>₹</span>
            <input
              className="aa-input"
              type="number"
              value={draft.price_final}
              onChange={(e) => setDraft((d) => ({ ...d, price_final: Number(e.target.value) }))}
            />
          </div>
          <div style={{ fontSize: 11, color: "var(--ink-soft)", marginTop: 8, lineHeight: 1.5 }}>{draft.reasoning}</div>
        </div>

        <button className="aa-btn-accent" style={{ marginTop: 20, background: "var(--terracotta)", color: "#F9F4E9" }} onClick={onPublish}>
          Publish craft <ArrowRight size={16} />
        </button>
      </div>
    </>
  );
}

function MatchedBuyersScreen({ buyers, onDone }) {
  return (
    <>
      <TopBar title="" />
      <div className="aa-screen aa-fade-in" style={{ padding: 18 }}>
        <div style={{ textAlign: "center", padding: "16px 10px 24px" }}>
          <div style={{ width: 52, height: 52, borderRadius: "50%", background: "var(--moss)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
            <Check size={24} color="#F9F4E9" />
          </div>
          <div className="aa-h1" style={{ fontSize: 22 }}>You're live.</div>
          <div style={{ fontSize: 13, color: "var(--ink-soft)", marginTop: 6 }}>Here are buyers who match this listing</div>
        </div>

        {buyers.map((b, i) => (
          <React.Fragment key={b.buyer_id}>
            {i > 0 && <hr className="aa-divider" style={{ margin: "12px 0" }} />}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>{b.name}</div>
                <div className="aa-mono" style={{ fontSize: 11, color: "var(--ink-soft)" }}>{b.buyer_id}</div>
              </div>
              <span className="aa-stamp" style={{ color: "var(--terracotta-dark)" }}>{Math.round((b.match_score || 0) * 100)}% match</span>
            </div>
          </React.Fragment>
        ))}

        <button className="aa-btn-primary" style={{ marginTop: 24, background: "var(--indigo)" }} onClick={onDone}>Back to storefront</button>
      </div>
    </>
  );
}

function MyProductsScreen({ products, onOpenProduct, onNavigate }) {
  return (
    <>
      <TopBar title={<span className="aa-eyebrow">My storefront</span>} right={<button className="aa-iconbtn" style={{ background: "var(--terracotta)", borderColor: "var(--terracotta)", color: "#F9F4E9" }} onClick={() => onNavigate("camera")}><Plus size={17} /></button>} />
      <div className="aa-screen aa-fade-in" style={{ padding: "16px 18px" }}>
        {products.length === 0 ? (
          <div style={{ textAlign: "center", padding: 30, color: "var(--ink-soft)", fontSize: 13.5, border: "1px dashed var(--hairline)", borderRadius: 14 }}>
            Nothing here yet. List your first craft to get started.
          </div>
        ) : products.map((p, i) => (
          <React.Fragment key={p.product_id}>
            {i > 0 && <hr className="aa-divider" style={{ margin: "14px 0" }} />}
            <div style={{ display: "flex", gap: 14, cursor: "pointer" }} onClick={() => onOpenProduct(p.product_id)}>
              <img src={p.image_url} alt={p.title.en} style={{ width: 74, height: 74, borderRadius: 12, objectFit: "cover", flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 13.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.title.en}</div>
                <div className="aa-pcard-price" style={{ marginTop: 3, fontSize: 15 }}>₹{p.price_final}</div>
                <div style={{ display: "flex", gap: 10, marginTop: 6, fontSize: 10.5, color: "var(--ink-soft)" }}>
                  <span>{p.views ?? 0} views</span><span>{p.inquiries ?? 0} inquiries</span><span>{p.orders ?? 0} orders</span>
                </div>
              </div>
              <ChevronRight size={16} color="var(--ink-faint)" style={{ flexShrink: 0, alignSelf: "center" }} />
            </div>
          </React.Fragment>
        ))}
      </div>
    </>
  );
}

function SearchFilterScreen({ allProducts, onOpenProduct, onBack }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(null);

  const filtered = allProducts.filter((p) => {
    const matchesQuery = !query || p.title.en.toLowerCase().includes(query.toLowerCase()) || p.tags.some((t) => t.includes(query.toLowerCase()));
    const matchesCategory = !category || p.category === category;
    return matchesQuery && matchesCategory;
  });

  return (
    <>
      <TopBar title="Search crafts" onBack={onBack} />
      <div className="aa-screen aa-fade-in" style={{ padding: 18 }}>
        <div style={{ position: "relative", marginBottom: 12 }}>
          <Search size={15} style={{ position: "absolute", left: 12, top: 12, color: "var(--ink-faint)" }} />
          <input className="aa-input" style={{ paddingLeft: 34 }} placeholder="Search by name, craft, tag…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="aa-scroll-x" style={{ marginBottom: 16 }}>
          <span className={`aa-chip ${!category ? "active" : ""}`} onClick={() => setCategory(null)}><Filter size={11} /> All</span>
          {CATEGORIES.map((c) => (
            <span key={c} className={`aa-chip ${category === c ? "active" : ""}`} onClick={() => setCategory(c)}>{c}</span>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: 30, color: "var(--ink-soft)", fontSize: 13.5, border: "1px dashed var(--hairline)", borderRadius: 14 }}>No crafts match your search.</div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, paddingBottom: 8 }}>
            {filtered.map((p) => (
              <ProductCard key={p.product_id} product={p} onOpen={onOpenProduct} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function ProductDetailScreen({ product, role, language, onBack, onOrder }) {
  const [qty, setQty] = useState(1);
  const [placing, setPlacing] = useState(false);
  const [fav, setFav] = useState(false);
  if (!product) return null;
  const t = language;

  const place = async () => {
    setPlacing(true);
    await onOrder(product.product_id, qty);
    setPlacing(false);
  };

  const CatIcon = (CATEGORY_STYLE[product.category] || CATEGORY_STYLE.pottery).icon;

  return (
    <div className="aa-screen aa-fade-in" style={{ padding: 0 }}>
      <div className="aa-detail-media">
        <img src={product.image_url} alt={product.title[t]} />
        <button className="aa-detail-backbtn" onClick={onBack} aria-label="Back"><ChevronLeft size={18} /></button>
        <button className="aa-pcard-fav" style={{ top: 14, right: 14, width: 36, height: 36 }} onClick={() => setFav((f) => !f)} aria-label="Save">
          <Heart size={15} color={fav ? "var(--terracotta)" : "var(--ink)"} fill={fav ? "var(--terracotta)" : "none"} />
        </button>
      </div>

      <div style={{ padding: "20px 20px 4px" }}>
        <div className="aa-eyebrow"><CatIcon size={12} /> {product.category} · {product.material}</div>
        <div className="aa-h1" style={{ fontSize: 25, marginTop: 8 }}>{product.title[t]}</div>
        <div style={{ fontSize: 12, color: "var(--ink-soft)", display: "flex", alignItems: "center", gap: 4, marginTop: 8 }}>
          <MapPin size={12} /> {product.location}
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginTop: 16 }}>
          <div style={{ fontFamily: "'Fraunces', serif", fontSize: 26, fontWeight: 600, color: "var(--terracotta-dark)" }}>₹{product.price_final}</div>
          {product.price_suggested && product.price_suggested !== product.price_final && (
            <div className="aa-mono" style={{ fontSize: 12, color: "var(--ink-faint)", textDecoration: "line-through" }}>₹{product.price_suggested}</div>
          )}
        </div>

        <hr className="aa-divider" />

        <div className="aa-label">Description</div>
        <div style={{ fontSize: 13.5, color: "var(--ink-soft)", lineHeight: 1.65 }}>{product.description[t]}</div>

        <hr className="aa-divider" />

        <div className="aa-label">Artisan</div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 42, height: 42, borderRadius: "50%", background: "var(--indigo)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Store size={17} color="#F9F4E9" />
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 13 }}>Independent craftsperson</div>
            <div style={{ fontSize: 11.5, color: "var(--ink-soft)" }}>Based in {product.location}</div>
          </div>
        </div>

        {product.tags?.length > 0 && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 18 }}>
            {product.tags.map((tag) => (
              <span key={tag} className="aa-mono" style={{ fontSize: 10.5, background: "var(--card-raised)", border: "1px solid var(--hairline)", borderRadius: 6, padding: "3px 7px" }}>#{tag}</span>
            ))}
          </div>
        )}

        {role === "buyer" && (
          <div style={{ marginTop: 24, paddingBottom: 4 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <span className="aa-label" style={{ marginBottom: 0 }}>Quantity</span>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <button className="aa-iconbtn" onClick={() => setQty((q) => Math.max(1, q - 1))}>-</button>
                <span className="aa-mono" style={{ fontWeight: 700 }}>{qty}</span>
                <button className="aa-iconbtn" onClick={() => setQty((q) => q + 1)}>+</button>
              </div>
            </div>
            <button className="aa-btn-accent" style={{ background: "var(--terracotta)", color: "#F9F4E9" }} disabled={placing} onClick={place}>
              {placing ? <Loader2 size={16} className="aa-spin" /> : <>Place order · ₹{product.price_final * qty} <ArrowRight size={16} /></>}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function OrdersScreen({ orders, products, role, onOpenOrder }) {
  return (
    <>
      <TopBar title="Orders" />
      <div className="aa-screen aa-fade-in" style={{ padding: 18 }}>
        {orders.length === 0 ? (
          <div className="aa-card" style={{ textAlign: "center", padding: 30, color: "var(--ink-soft)", fontSize: 13.5 }}>No orders yet.</div>
        ) : orders.map((o) => {
          const product = products.find((p) => p.product_id === o.product_id);
          return (
            <div key={o.order_id} className="aa-card" style={{ display: "flex", gap: 12, marginBottom: 10, cursor: "pointer" }} onClick={() => onOpenOrder(o.order_id)}>
              {product && <img src={product.image_url} alt="" style={{ width: 52, height: 52, borderRadius: 8, objectFit: "cover", flexShrink: 0 }} />}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{product ? product.title.en : o.product_id}</div>
                <div className="aa-mono" style={{ fontSize: 11, color: "var(--ink-soft)", marginTop: 2 }}>{o.order_id} · qty {o.quantity}</div>
                <div style={{ marginTop: 6 }}><StatusStamp status={o.status} /></div>
              </div>
              <ChevronRight size={16} color="var(--ink-faint)" style={{ flexShrink: 0, alignSelf: "center" }} />
            </div>
          );
        })}
      </div>
    </>
  );
}

function OrderDetailScreen({ order, product, role, onBack, onUpdateStatus }) {
  if (!order) return null;
  const flow = ["pending", "shipped", "delivered"];
  const idx = flow.indexOf(order.status);

  return (
    <>
      <TopBar title="Order detail" onBack={onBack} />
      <div className="aa-screen aa-fade-in" style={{ padding: 18 }}>
        {product && (
          <div className="aa-card" style={{ display: "flex", gap: 12, marginBottom: 16 }}>
            <img src={product.image_url} alt="" style={{ width: 60, height: 60, borderRadius: 8, objectFit: "cover" }} />
            <div>
              <div style={{ fontWeight: 600, fontSize: 13.5 }}>{product.title.en}</div>
              <div className="aa-mono" style={{ fontSize: 12, color: "var(--indigo)", marginTop: 3 }}>₹{product.price_final} × {order.quantity}</div>
            </div>
          </div>
        )}

        <div className="aa-label">Status</div>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20, marginTop: 8 }}>
          {flow.map((s, i) => (
            <div key={s} style={{ flex: 1, textAlign: "center", position: "relative" }}>
              <div style={{
                width: 22, height: 22, borderRadius: "50%", margin: "0 auto 6px",
                background: i <= idx ? "var(--indigo)" : "var(--hairline)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {i <= idx && <Check size={12} color="#fff" />}
              </div>
              <div style={{ fontSize: 10.5, color: i <= idx ? "var(--ink)" : "var(--ink-faint)", fontWeight: 600, textTransform: "capitalize" }}>{s}</div>
            </div>
          ))}
        </div>

        <div className="aa-card">
          <div className="aa-label">Order ID</div>
          <div className="aa-mono" style={{ fontSize: 13, marginBottom: 12 }}>{order.order_id}</div>
          <div className="aa-label">Buyer ID</div>
          <div className="aa-mono" style={{ fontSize: 13 }}>{order.buyer_id}</div>
        </div>

        {role === "artisan" && idx < flow.length - 1 && (
          <button className="aa-btn-primary" style={{ marginTop: 18 }} onClick={() => onUpdateStatus(order.order_id, flow[idx + 1])}>
            Mark as {flow[idx + 1]}
          </button>
        )}
      </div>
    </>
  );
}

function AnalyticsScreen({ analytics }) {
  if (!analytics) return null;
  return (
    <>
      <TopBar title="Analytics" />
      <div className="aa-screen aa-fade-in" style={{ padding: 18 }}>
        <div style={{ display: "flex", gap: 10, marginBottom: 18 }}>
          {[["Views", analytics.total_views], ["Inquiries", analytics.total_inquiries], ["Orders", analytics.total_orders]].map(([label, val]) => (
            <div key={label} className="aa-card" style={{ flex: 1, textAlign: "center", padding: 14 }}>
              <div className="aa-mono" style={{ fontWeight: 700, fontSize: 19 }}>{val}</div>
              <div style={{ fontSize: 10.5, color: "var(--ink-soft)", marginTop: 2 }}>{label}</div>
            </div>
          ))}
        </div>

        <div className="aa-card" style={{ marginBottom: 18 }}>
          <div className="aa-label">Sales over time</div>
          <div style={{ width: "100%", height: 160, marginTop: 6 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.monthly_sales}>
                <CartesianGrid vertical={false} stroke="var(--hairline)" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: "var(--ink-soft)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "var(--ink-soft)" }} axisLine={false} tickLine={false} width={34} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid var(--hairline)" }} />
                <Bar dataKey="sales" fill="var(--indigo)" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="aa-card">
          <div className="aa-label">Trending categories</div>
          <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
            {analytics.trending_categories.map((c) => (
              <span key={c} className="aa-chip active"><TrendingUp size={11} /> {c}</span>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

function NotificationsScreen() {
  const notifs = [
    { id: 1, text: "Your Clay Pot listing got 12 new views today.", time: "2h ago" },
    { id: 2, text: "Order ord_901 is now pending confirmation.", time: "5h ago" },
    { id: 3, text: "3 buyers matched with your Cotton Stole listing.", time: "1d ago" },
  ];
  return (
    <>
      <TopBar title="Notifications" />
      <div className="aa-screen aa-fade-in" style={{ padding: 18 }}>
        {notifs.map((n) => (
          <div key={n.id} className="aa-card" style={{ display: "flex", gap: 10, marginBottom: 10 }}>
            <div className="aa-iconbtn" style={{ cursor: "default" }}><Bell size={14} /></div>
            <div>
              <div style={{ fontSize: 13, lineHeight: 1.4 }}>{n.text}</div>
              <div style={{ fontSize: 10.5, color: "var(--ink-faint)", marginTop: 3 }}>{n.time}</div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function ProfileScreen({ user, language, setLanguage, onLogout }) {
  return (
    <>
      <TopBar title="Profile & settings" />
      <div className="aa-screen aa-fade-in" style={{ padding: 18 }}>
        <div className="aa-card" style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 18 }}>
          <div style={{ width: 52, height: 52, borderRadius: "50%", background: "var(--indigo)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <User size={22} color="#F6F2E8" />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{user.name}</div>
            <div className="aa-mono" style={{ fontSize: 11.5, color: "var(--ink-soft)" }}>{user.phone}</div>
            <div style={{ fontSize: 11, color: "var(--ink-faint)", textTransform: "capitalize" }}>{user.role} · {user.location || "—"}</div>
          </div>
        </div>

        <div className="aa-card" style={{ marginBottom: 18 }}>
          <div className="aa-label">Language</div>
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <span className={`aa-chip ${language === "en" ? "active" : ""}`} onClick={() => setLanguage("en")}>English</span>
            <span className={`aa-chip ${language === "hi" ? "active" : ""}`} onClick={() => setLanguage("hi")}>हिन्दी</span>
          </div>
        </div>

        <button className="aa-btn-ghost" onClick={onLogout}><LogOut size={15} /> Log out</button>

        <div style={{ marginTop: 20, padding: 12, borderRadius: 10, background: "var(--card)", border: "1px dashed var(--hairline)", fontSize: 11, color: "var(--ink-faint)", display: "flex", gap: 8 }}>
          <AlertCircle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>Backend URL: <span className="aa-mono">{API_BASE_URL}</span>. Update the API_BASE_URL constant at the top of this file once your team deploys the real services.</span>
        </div>
      </div>
    </>
  );
}

/* =========================================================================
   ROOT APP — screen state machine
   ========================================================================= */
export default function App() {
  const [user, setUser] = useState(null);
  const [pendingRole, setPendingRole] = useState(null);
  const [screen, setScreen] = useState("splash");
  const [history, setHistory] = useState([]);
  const [language, setLanguage] = useState("en");

  const [artisanProducts, setArtisanProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  const [draft, setDraft] = useState(null);
  const [lastMatchedBuyers, setLastMatchedBuyers] = useState([]);
  const [activeProductId, setActiveProductId] = useState(null);
  const [activeOrderId, setActiveOrderId] = useState(null);

  const navigate = (next) => {
    setHistory((h) => [...h, screen]);
    setScreen(next);
  };
  const goBack = () => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const copy = [...h];
      const prev = copy.pop();
      setScreen(prev);
      return copy;
    });
  };

  const refreshArtisanData = useCallback(async (artisan_id) => {
    const [prods, ords, an] = await Promise.all([
      api.listProductsByArtisan(artisan_id),
      api.listOrders({ artisan_id }),
      api.getAnalytics(artisan_id),
    ]);
    setArtisanProducts(prods);
    setOrders(ords);
    setAnalytics(an);
  }, []);

  const refreshBuyerData = useCallback(async (buyer_id) => {
    const [prods, ords] = await Promise.all([
      api.listAllProducts(),
      api.listOrders({ buyer_id }),
    ]);
    setAllProducts(prods);
    setOrders(ords);
  }, []);

  useEffect(() => {
    if (!user) return;
    if (user.role === "artisan") refreshArtisanData(user.user_id);
    else refreshBuyerData(user.user_id);
  }, [user, refreshArtisanData, refreshBuyerData]);

  const handleAuthed = (u) => {
    setUser(u);
    setScreen("home");
    setHistory([]);
  };

  const handleCaptured = async (image_base64, imagePreview) => {
    const cv = await api.recognizeImage({ image_base64 });
    const [catalog, price] = await Promise.all([
      api.generateCatalog({ category: cv.category, material: cv.material, colors: cv.colors, style: cv.style, languages: ["en", "hi"] }),
      api.suggestPrice({ category: cv.category, material: cv.material, size: "medium", location: user.location }),
    ]);
    setDraft({
      imagePreview,
      category: cv.category,
      material: cv.material,
      colors: cv.colors,
      style: cv.style,
      confidence: cv.confidence,
      title: { en: catalog.en.title, hi: catalog.hi.title },
      description: { en: catalog.en.description, hi: catalog.hi.description },
      tags: catalog.tags,
      price_suggested: price.suggested_price,
      price_suggested_range: price.suggested_price_range,
      price_final: price.suggested_price,
      reasoning: price.reasoning,
    });
    navigate("review");
  };

  const handlePublish = async () => {
    const payload = {
      artisan_id: user.user_id,
      image_url: draft.imagePreview, // NOTE: contract has no dedicated image-upload endpoint yet — see flag below.
      category: draft.category,
      material: draft.material,
      colors: draft.colors,
      style: draft.style,
      title: draft.title,
      description: draft.description,
      tags: draft.tags,
      price_suggested: draft.price_suggested,
      price_final: draft.price_final,
      location: user.location,
    };
    const res = await api.createProduct(payload);
    const match = await api.matchBuyers({ product_id: res.product_id, category: draft.category, location: user.location, price: draft.price_final });
    setLastMatchedBuyers(match.recommended_buyers);
    await refreshArtisanData(user.user_id);
    navigate("matched");
  };

  const openProduct = async (product_id) => {
    setActiveProductId(product_id);
    navigate("productDetail");
  };

  const placeOrder = async (product_id, quantity) => {
    await api.createOrder({ product_id, buyer_id: user.user_id, quantity });
    await refreshBuyerData(user.user_id);
    navigate("orders");
  };

  const openOrder = (order_id) => {
    setActiveOrderId(order_id);
    navigate("orderDetail");
  };

  const updateOrderStatus = async (order_id, status) => {
    await api.updateOrderStatus(order_id, status);
    if (user.role === "artisan") await refreshArtisanData(user.user_id);
    else await refreshBuyerData(user.user_id);
  };

  const products = user?.role === "artisan" ? artisanProducts : allProducts;
  const activeProduct = products.find((p) => p.product_id === activeProductId) || mockProductsDB.find((p) => p.product_id === activeProductId);
  const activeOrder = orders.find((o) => o.order_id === activeOrderId);

  let body = null;
  if (!user) {
    if (screen === "splash" || !pendingRole) {
      body = <SplashScreen onChoose={(role) => { setPendingRole(role); setScreen("auth"); }} />;
    } else {
      body = <AuthScreen role={pendingRole} onAuthed={handleAuthed} />;
    }
  } else {
    switch (screen) {
      case "home":
        body = user.role === "artisan"
          ? <HomeArtisanScreen user={user} products={artisanProducts} onOpenProduct={openProduct} onNavigate={navigate} />
          : <HomeBuyerScreen user={user} products={allProducts} onOpenProduct={openProduct} onNavigate={navigate} />;
        break;
      case "camera":
        body = <CameraUploadScreen onCaptured={handleCaptured} onBack={goBack} />;
        break;
      case "review":
        body = draft && <ReviewProductScreen draft={draft} setDraft={setDraft} language={language} setLanguage={setLanguage} onPublish={handlePublish} onBack={goBack} artisanLocation={user.location} />;
        break;
      case "matched":
        body = <MatchedBuyersScreen buyers={lastMatchedBuyers} onDone={() => setScreen("myProducts")} />;
        break;
      case "myProducts":
        body = <MyProductsScreen products={artisanProducts} onOpenProduct={openProduct} onNavigate={navigate} />;
        break;
      case "search":
        body = <SearchFilterScreen allProducts={allProducts} onOpenProduct={openProduct} onBack={goBack} />;
        break;
      case "productDetail":
        body = <ProductDetailScreen product={activeProduct} role={user.role} language={language} onBack={goBack} onOrder={placeOrder} />;
        break;
      case "orders":
        body = <OrdersScreen orders={orders} products={products} role={user.role} onOpenOrder={openOrder} />;
        break;
      case "orderDetail": {
        const p = products.find((pp) => pp.product_id === activeOrder?.product_id) || mockProductsDB.find((pp) => pp.product_id === activeOrder?.product_id);
        body = <OrderDetailScreen order={activeOrder} product={p} role={user.role} onBack={goBack} onUpdateStatus={updateOrderStatus} />;
        break;
      }
      case "analytics":
        body = <AnalyticsScreen analytics={analytics} />;
        break;
      case "notifications":
        body = <NotificationsScreen />;
        break;
      case "profile":
        body = <ProfileScreen user={user} language={language} setLanguage={setLanguage} onLogout={() => { setUser(null); setScreen("splash"); setPendingRole(null); }} />;
        break;
      default:
        body = null;
    }
  }

  const navRoot = ["home", "myProducts", "camera", "orders", "search", "notifications", "profile"];

  return (
    <div className="aa-root">
      <GlobalStyle />
      <div className="aa-phone">
        {body}
        {user && navRoot.includes(screen) && (
          <BottomNav role={user.role} active={screen} onNavigate={(k) => { setHistory([]); setScreen(k); }} />
        )}
      </div>
    </div>
  );
}
