import { useEffect } from "react";
import { NavLink, useParams } from "react-router-dom";
import Footer from "../components/Footer";
import Form from "../components/Form";
import NotFound from "./NotFound";
import { applySeo } from "../seo/Seo";
import { serviceItems, serviceMeta, servicePath } from "../seo/site";
import { useServicePages } from "../services/servicePageService";

const ServicePage = () => {
  const { slug } = useParams();
  const pages = useServicePages();
  const page = pages?.find((p) => p.slug === slug);

  useEffect(() => { window.scrollTo(0, 0); }, [slug]);
  useEffect(() => {
    if (page) applySeo({ ...serviceMeta(page), path: servicePath(page) });
  }, [page]);

  if (pages === undefined) return <div className="min-h-screen bg-black" />;
  if (pages === null)
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="cabinetMedium text-lg">This page could not load. Please check your connection and try again.</p>
        <button className="px-8 py-3 rounded-4xl bg-white text-black cabinetMedium" onClick={() => window.location.reload()}>Try again</button>
      </div>
    );
  if (!page) return <NotFound />;

  const related = pages.filter((p) => p.slug !== slug);
  return (
    <div className="w-full bg-black text-white">
      <section className="max-w-5xl mx-auto px-6 pt-32 lg:pt-44 pb-14">
        <h1 className="cabinetBold text-3xl sm:text-4xl lg:text-6xl leading-tight max-w-4xl">{page.heading}</h1>
        <p className="cabinetRegular text-lg lg:text-xl text-white/80 mt-6 max-w-2xl leading-relaxed">{page.intro}</p>
        <a href="#form" className="inline-block mt-8 px-8 py-3 rounded-4xl bg-white text-black cabinetMedium hover:bg-[#e8571e] transition-colors">Ask for a quote</a>
      </section>

      {page.prices?.length > 0 && (
        <section className="max-w-5xl mx-auto px-6 py-14">
          <h2 className="cabinetBold text-2xl lg:text-4xl mb-8">{page.pricesTitle}</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {page.prices.map((p) => (
              <div key={p.name} className="bg-[#212121] rounded-3xl p-7">
                <h3 className="cabinetBold text-xl lg:text-2xl">{p.name}</h3>
                {p.price && <p className="cabinetBold text-3xl mt-2">{p.price}</p>}
                {p.yearly && <p className="cabinetRegular text-sm text-white/70 mt-1">Then {p.yearly}</p>}
                <ul className="cabinetRegular mt-5 space-y-2 text-white/85 list-disc pl-5 marker:text-[#e8571e]">
                  {serviceItems(p).map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            ))}
          </div>
          {page.priceNote && <p className="cabinetRegular text-sm text-white/70 mt-6 max-w-2xl">{page.priceNote}</p>}
        </section>
      )}

      <section className="max-w-3xl mx-auto px-6 py-14">
        <div className="blog-content" dangerouslySetInnerHTML={{ __html: page.body }} />
      </section>

      {page.faqs?.length > 0 && (
        <section className="max-w-3xl mx-auto px-6 py-14">
          <h2 className="cabinetBold text-2xl lg:text-4xl mb-6">Questions people ask</h2>
          {page.faqs.map((f) => (
            <details key={f.q} className="border-b border-white/20 py-5">
              <summary className="cabinetMedium text-lg cursor-pointer">{f.q}</summary>
              <p className="cabinetRegular text-white/80 mt-3 leading-relaxed">{f.a}</p>
            </details>
          ))}
        </section>
      )}

      <section className="w-full flex flex-col items-center px-6 py-14 text-center">
        <h2 className="cabinetBold text-2xl lg:text-4xl mb-8">Tell us what you need</h2>
        <Form />
      </section>

      {related.length > 0 && (
        <nav aria-label="Other services" className="max-w-5xl mx-auto px-6 pb-14">
          <h2 className="cabinetBold text-xl mb-4">Other services</h2>
          <ul className="flex flex-wrap gap-x-8 gap-y-3 cabinetRegular">
            {related.map((p) => <li key={p.slug}><NavLink className="underline underline-offset-4 hover:text-[#fc8817]" to={servicePath(p)}>{p.label}</NavLink></li>)}
          </ul>
        </nav>
      )}
      <div className="w-full flex justify-center pb-10"><Footer /></div>
    </div>
  );
};
export default ServicePage;
