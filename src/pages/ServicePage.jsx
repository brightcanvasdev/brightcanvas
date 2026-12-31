import { useEffect } from "react";
import { useParams } from "react-router-dom";
import NotFound from "./NotFound";
import Contact from "../site/Contact";
import { Btn } from "../site/Bits";
import { applySeo } from "../seo/Seo";
import { serviceItems, serviceMeta, servicePath } from "../seo/site";
import { useServicePages } from "../services/servicePageService";

/** Pages written in the admin panel, under Service Pages. */
export default function ServicePage() {
  const { slug } = useParams();
  const pages = useServicePages();
  const page = pages?.find((p) => p.slug === slug);
  useEffect(() => { if (page) applySeo({ ...serviceMeta(page), path: servicePath(page) }); }, [page]);

  if (page) return (
    <>
      <section className="dark top"><div className="wrap">
        <h1 className="h1" style={{ maxWidth: "18em" }}>{page.heading}</h1>
        <p className="lead" style={{ margin: "24px 0 32px", maxWidth: "60ch" }}>{page.intro}</p>
        <Btn href="#contact">Ask for a quote</Btn>
      </div></section>
      {page.prices?.length > 0 && (
        <section className="paper sec" style={{ paddingBottom: 0 }}><div className="wrap">
          <h2 className="h2">{page.pricesTitle}</h2>
          <div className="plans">{page.prices.map((p) => (
            <article key={p.name}>
              <h3 className="h3">{p.name}</h3>
              {p.price && <p className="cost">{p.price}</p>}
              {p.yearly && <p>Then {p.yearly}</p>}
              <ul>{serviceItems(p).map((item) => <li key={item}>{item}</li>)}</ul>
            </article>
          ))}</div>
          {page.priceNote && <p style={{ marginTop: 24, maxWidth: "65ch" }}>{page.priceNote}</p>}
        </div></section>
      )}
      <section className="paper sec"><div className="wrap"><div className="art">
        <div className="blog-content" dangerouslySetInnerHTML={{ __html: page.body }} />
        {page.faqs?.length > 0 && <div className="faq" style={{ marginTop: 56 }}>
          <h2 className="h2">Questions people ask</h2>
          {page.faqs.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        </div>}
      </div></div></section>
      <Contact />
    </>
  );
  if (pages && !page) return <NotFound />;
  return (
    <section className="dark top" style={{ minHeight: "80svh" }}><div className="wrap">
      {pages === undefined ? <p role="status">Loading</p> : <><h1 className="h1" style={{ marginBottom: 24 }}>This page could not load</h1><p style={{ marginBottom: 24 }}>Please check your connection and try again.</p><button className="btn" style={{ background: "#f1f1f1", color: "#101010", paddingRight: 24 }} onClick={() => location.reload()}>Try again</button></>}
    </div></section>
  );
}
