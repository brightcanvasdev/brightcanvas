import Stroke from "../site/Stroke";
import Contact from "../site/Contact";
import Art from "../site/Art";
import { Say } from "../site/Bits";
import { STEPS } from "../seo/copy";


export default function About() {
  return (
    <div className="pg">
      <Stroke />
      <section className="dark top"><div className="wrap duet"><div>
        <div className="duo"><p className="display">We don't just build brands. We paint them into existence.</p><h1 className="h1">About Bright Canvas, a design agency in Delhi NCR</h1></div>
        <p className="lead">Every company has a story, a vision and a spark waiting to ignite. We take that spark and turn it into something people recognise, blending strategy with creativity and design with purpose.</p></div>
        <Art id="easel" eager />
      </div></section>
      <section className="paper sec" data-s=".86,-.02;.96,.5;.75,1.02" data-sm=".86,-.02;.985,.14;.985,.75;.75,1.02"><div className="wrap">
        <Say>Colours are emotions. Typography is expression. A brand is a living thing, so we give yours a face, a voice and somewhere to live.</Say>
      </div></section>
      <section className="paper sec" style={{ paddingTop: 0 }} data-s=".5,-.03;.012,.35;.06,1.0" data-sm=".4,-.02;.015,.3;.015,.95"><div className="wrap vm">
        <article><Art id="vision" /><h2 className="h2">Our vision</h2><p>To be the world's most vibrant digital branding agency, where creativity knows no boundaries and brands turn into unforgettable masterpieces.</p></article>
        <article><Art id="mission" /><h2 className="h2">Our mission</h2><p>To give startups and growing companies bold, visionary branding that tells their story, sparks connections and leaves a lasting imprint.</p></article>
      </div></section>
      <section className="dark sec" data-s=".3,.06;.6,.02;.985,.3;.97,.85;.6,1.02" data-sm=".5,.03;.985,.12;.985,.85;.6,1.02"><div className="wrap">
        <div className="duo"><p className="display">From blank to bright</p><h2 className="h2">How a project works</h2></div>
        <ol className="steps">{STEPS.map(([t, d], i) => <li key={t}><Art id={`step${i + 1}`} /><div><h3 className="h3">{t}</h3><p>{d}</p></div></li>)}</ol>
      </div></section>
      <Contact />
    </div>
  );
}
