import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/firebase-config";
import { loadSiteContent } from "./siteContentService";

const isLive = () => /(^|\.)brightcanvas\.in$/.test(window.location.hostname);

// The measurement ID is set in the admin panel, under Site Content.
export const startAnalytics = (id) => {
  if (!isLive() || window.gtag || !/^G-[A-Z0-9]+$/.test(id || "")) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", id);
  const tag = document.createElement("script");
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.appendChild(tag);
};

// Remembers how this visit began, so an enquiry shows where it came from.
const KEY = "bc-first-visit";
const describeVisit = () => {
  const q = new URLSearchParams(window.location.search);
  let from = "";
  try { from = new URL(document.referrer).hostname; } catch { /* opened directly */ }
  if (from === window.location.hostname) from = "";
  const campaign = [q.get("utm_source"), q.get("utm_medium"), q.get("utm_campaign")].filter(Boolean).join(" / ");
  return { source: (campaign || from || "Direct visit").slice(0, 200), landingPage: window.location.pathname.slice(0, 300) };
};
let visit;
export const rememberVisit = () => {
  if (visit) return visit;
  try { visit = JSON.parse(sessionStorage.getItem(KEY)); } catch { /* storage blocked */ }
  if (!visit?.source) {
    visit = describeVisit();
    try { sessionStorage.setItem(KEY, JSON.stringify(visit)); } catch { /* storage blocked */ }
  }
  return visit;
};

// Saves a copy for the admin panel. Never blocks the normal form for long.
export const saveEnquiry = async (fields) => {
  const cut = (key, max) => String(fields.get(key) || "").trim().slice(0, max);
  const { source, landingPage } = rememberVisit();
  const details = {
    name: cut("name", 200), email: cut("email", 200), url: cut("url", 500), message: cut("message", 5000),
    source, landingPage,
  };
  const saved = addDoc(collection(db, "enquiries"), {
    ...details, status: "new", createdAt: serverTimestamp(),
  }).catch((error) => console.warn("Enquiry copy not saved:", error.message));
  // Emails the team. keepalive lets it finish after the page moves on.
  const alerted = loadSiteContent().then(({ alertUrl }) =>
    isLive() && /^https:\/\/script\.google\.com\//.test(alertUrl || "") &&
    fetch(alertUrl, { method: "POST", mode: "no-cors", keepalive: true, body: JSON.stringify(details) })
  ).catch((error) => console.warn("Enquiry alert not sent:", error.message));
  const counted = new Promise((resolve) => {
    if (!window.gtag) return resolve();
    window.gtag("event", "generate_lead", { event_callback: resolve });
  });
  await Promise.race([Promise.all([saved, counted, alerted]), new Promise((r) => setTimeout(r, 2500))]);
};
