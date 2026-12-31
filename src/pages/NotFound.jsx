import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { applySeo } from "../seo/Seo";
import { drawBulb } from "../lib/bulb";
import { Btn } from "../site/Bits";

export default function NotFound() {
  const { pathname } = useLocation();
  useEffect(() => { applySeo({ title: "Page not found | Bright Canvas", description: "This page does not exist.", path: pathname, noindex: true }); }, [pathname]);
  const [on, setOn] = useState(false);
  return (
    <section className="dark top" style={{ minHeight: "90svh" }}><div className="wrap two" style={{ alignItems: "center" }}>
      <div>
        <div className="duo"><p className="display">Who turned the lights off?</p><h1 className="h1">This page doesn't exist</h1></div>
        <Btn to="/">Back to the bright side</Btn>
      </div>
      <button onClick={() => setOn(!on)} aria-pressed={on} aria-label="Switch the bulb" style={{ background: "none", border: 0 }}>
        <svg viewBox="70 60 270 350" style={{ height: "44svh", margin: "auto" }} aria-hidden="true" dangerouslySetInnerHTML={{ __html: drawBulb(on ? "#ffc414" : "#3a3735") }} />
      </button>
    </div></section>
  );
}
