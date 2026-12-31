import { firestore } from "./firestore";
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

const FORM_SERVICE = "https://getform.io/f/aroyywob";
const within = (job, ms) => Promise.race([job, new Promise((_, no) => setTimeout(() => no(new Error("timed out")), ms))]);
const quiet = (name, job) => job.then(() => true, (error) => { console.warn(`${name}:`, error.message); return false; });

// Sends one enquiry everywhere it is needed: the admin panel's Enquiries page,
// the email alert to info@brightcanvas.in, and the form service as a backup.
// Resolves true once at least one of them has confirmed it.
export const sendEnquiry = async (fields) => {
  const cut = (key, max) => String(fields.get(key) || "").trim().slice(0, max);
  const { source, landingPage } = rememberVisit();
  const details = {
    name: cut("name", 200), email: cut("email", 200), url: cut("url", 500), message: cut("message", 5000),
    source, landingPage,
  };
  const saved = quiet("Enquiry not saved to the panel", within(
    firestore().then(({ addDoc, collection, serverTimestamp, db }) =>
      addDoc(collection(db, "enquiries"), { ...details, status: "new", createdAt: serverTimestamp() })), 10000));
  const posted = quiet("Form service", within(
    fetch(FORM_SERVICE, { method: "POST", body: fields, headers: { Accept: "application/json" } })
      .then((r) => { if (!r.ok) throw new Error(`answered ${r.status}`); }), 10000));
  // Google does not let the browser read this answer, so it cannot count as proof.
  loadSiteContent().then(({ alertUrl }) =>
    isLive() && /^https:\/\/script\.google\.com\//.test(alertUrl || "") &&
    fetch(alertUrl, { method: "POST", mode: "no-cors", keepalive: true, body: JSON.stringify(details) })
  ).catch((error) => console.warn("Enquiry alert not sent:", error.message));
  const ok = (await Promise.all([saved, posted])).some(Boolean);
  if (ok) window.gtag?.("event", "generate_lead");
  return ok;
};
