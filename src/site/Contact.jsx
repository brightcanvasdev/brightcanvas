import { useState } from "react";
import { Arrow, Btn } from "./Bits";
import Art from "./Art";
import { sendEnquiry } from "../services/tracking";
import { EMAIL, PHONE, WHATSAPP } from "../lib/contact";

const PREVIEW = import.meta.env.VITE_PREVIEW;

export function ContactForm() {
  const [state, setState] = useState("");
  const [failed, setFailed] = useState("");
  const send = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (state === "sending" || form._gotcha.value) return;
    setFailed("");
    if (PREVIEW) { setState("Looks great! This is a preview, so nothing was sent."); return; }
    setState("sending");
    const fields = new FormData(form);
    let ok = false;
    try { ok = await sendEnquiry(fields); } catch (error) { console.error(error); }
    if (ok) {
      form.reset();
      setState("Got it! We'll get back to you soon.");
      return;
    }
    // Nothing they typed is lost: it opens ready to send in their own email.
    setState("");
    const text = `${fields.get("message")}\n\n${fields.get("name")}\n${fields.get("email")}\n${fields.get("url") || ""}`;
    setFailed(`mailto:${EMAIL}?subject=${encodeURIComponent("Project enquiry")}&body=${encodeURIComponent(text.slice(0, 1500))}`);
  };
  const busy = state === "sending";
  return (
    <form className="form" onSubmit={send}>
      <label htmlFor="name">Name and company<input id="name" name="name" autoComplete="name" required placeholder="Asha, Asha Bakes" /></label>
      <label htmlFor="email">Email<input id="email" name="email" type="email" autoComplete="email" required placeholder="asha@example.com" /></label>
      <label htmlFor="url">Website or social media link <small>Optional</small><input id="url" name="url" autoComplete="url" placeholder="instagram.com/ashabakes" /></label>
      <label htmlFor="message">What's the idea?<textarea id="message" name="message" required placeholder="We need a logo that doesn't look like everyone else's" /></label>
      <input className="hp" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className="btn" type="submit" disabled={busy}>{busy ? "Sending" : "Send it"}<Arrow /></button>
      <output aria-live="polite">{busy ? "" : state}{failed && <>That didn't go through. <a href={failed}>Send it by email</a> or <a href={WHATSAPP} target="_blank" rel="noopener">message us on WhatsApp</a>.</>}</output>
    </form>
  );
}

export default function Contact({ as: H = "h2", top = false }) {
  return (
    <section className={`orange ${top ? "top" : "sec"}`} id="contact"><div className="wrap two">
      <div>
        <div className="duo"><p className="display">Got an idea? Switch it on.</p><H className={H}>Start your design or website project</H></div>
        <p style={{ maxWidth: "46ch" }}>Tell us where you are and where you want to go. We'll listen, ask the right questions and help you shape what comes next.</p>
        <div className="ways"><Btn href={`mailto:${EMAIL}`} className="wide">{EMAIL}</Btn><Btn href={WHATSAPP} target="_blank" rel="noopener" className="wide">WhatsApp {PHONE}</Btn></div>
        <Art id="flip" />
      </div>
      <ContactForm />
    </div></section>
  );
}
