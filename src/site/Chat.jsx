import { useEffect, useRef, useState } from "react";
import { calm, Btn } from "./Bits";
import { QA } from "../seo/copy";
import { PHONE, WHATSAPP } from "../lib/contact";



export default function Chat() {
  const [log, setLog] = useState([["Hi! What would you like to know?"], [QA[0][0], 1], [QA[0][1]]]);
  const box = useRef(null), timers = useRef([]);
  useEffect(() => { box.current.scrollTop = box.current.scrollHeight; }, [log]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const ask = ([q, a]) => {
    setLog((l) => [...l, [q, 1], ["Typing…"]]);
    timers.current.push(setTimeout(() => setLog((l) => { const i = l.findIndex((m) => m[0] === "Typing…"); return l.map((m, j) => (j === i ? [a] : m)); }), calm() ? 0 : 650));
  };
  return (
    <section className="paper sec" data-s=".5,.07;.05,.1;.012,.4;.03,.74;.5,1.03" data-sm=".5,.022;.05,.035;.012,.12;.012,.55;.02,.9;.5,1.02"><div className="wrap two">
      <div>
        <h2 className="h2">Questions about working with us</h2>
        <p className="lead" style={{ marginTop: 16, marginBottom: 24 }}>Quick answers here. For everything else, talk to a real human.</p>
        <Btn href={WHATSAPP} target="_blank" rel="noopener" className="wide">WhatsApp {PHONE}</Btn>
      </div>
      <div className="chat">
        <div className="log" ref={box} tabIndex={0} role="log" aria-label="Conversation">{log.map(([t, me], i) => <p key={i} className={me ? "me" : ""}>{t}</p>)}</div>
        <div className="qs">{QA.map((q) => <button key={q[0]} onClick={() => ask(q)}>{q[0]}</button>)}</div>
      </div>
    </div></section>
  );
}
