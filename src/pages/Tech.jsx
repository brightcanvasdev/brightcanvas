import Stroke from "../site/Stroke";
import Contact from "../site/Contact";
import Art from "../site/Art";
import { ROWS } from "../seo/copy";


export default function Tech() {
  return (
    <div className="pg">
      <Stroke />
      <section className="dark top"><div className="wrap duet"><div>
        <div className="duo"><p className="display">Systems that think, so you can stop chasing.</p><h1 className="h1">Website development, SEO and AI automation</h1></div>
        <p className="lead">The clever plumbing behind good-looking brands. We build it, connect it and keep it running.</p></div>
        <Art id="nap" eager />
      </div></section>
      <section className="paper sec" data-s=".9,-.01"><div className="wrap rows">
        {ROWS.map(([id, title, text, list, end], i) => (
          <article className="row" key={id} data-sm={i % 2 ? "-.022,.12;-.022,1" : "1.022,.12;1.022,1"}>
            <Art id={id} data-s=".5,-.02;.5,.5;.5,1.04" data-sm="-" />
            <div><h2 className="h2">{title}</h2><p>{text}</p><ul className="does">{list.map((l) => <li key={l}>{l}</li>)}</ul><p className="end">{end}</p></div>
          </article>
        ))}
        <span data-s=".5,1" style={{ height: 1, marginTop: "calc(var(--sec) * -1)" }} />
      </div></section>
      <Contact />
    </div>
  );
}
