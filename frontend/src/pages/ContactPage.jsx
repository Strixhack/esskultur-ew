import { useEffect } from "react";
import { ArrowUpRight, Instagram, Mail, MapPin, MessageCircle, Phone, Plus } from "lucide-react";
import { Reveal, SectionTag } from "@/components/Reveal";
import SubpageHeader from "@/components/SubpageHeader";
import Footer from "@/components/Footer";
import { useLanguage, useQuote } from "@/context/AppContext";
import { pages } from "@/i18n/pages";

const ContactPage = () => {
  const { lang } = useLanguage();
  const { openQuote } = useQuote();
  const c = pages[lang].contact;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const rows = [
    { icon: Phone, label: c.phoneLabel, value: `${c.phone} · ${c.hours}`, href: c.phoneHref, testid: "contact-page-phone" },
    { icon: MessageCircle, label: c.whatsappLabel, value: c.phone, href: "https://wa.me/4915563392191", testid: "contact-page-whatsapp" },
    { icon: Mail, label: c.emailLabel, value: c.email, href: `mailto:${c.email}`, testid: "contact-page-email" },
    { icon: Instagram, label: c.socialLabel, value: c.socialHandle, href: "https://www.instagram.com/esskultur_berlin/", testid: "contact-page-instagram" },
    { icon: MapPin, label: c.locationLabel, value: c.location, href: null, testid: "contact-page-location" },
  ];

  return (
    <div data-testid="contact-page" className="min-h-screen bg-ink">
      <SubpageHeader back={pages[lang].back} />

      <section className="px-4 py-16 sm:px-8 sm:py-24 lg:px-16">
        <SectionTag number="01" label={c.tag} />
        <div className="mt-10 grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Reveal delay={0.1}>
              <h1 className="font-display text-3xl font-extrabold uppercase leading-[0.98] tracking-tighter text-white sm:text-6xl lg:text-7xl">
                {c.title}
              </h1>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mt-8 max-w-md text-lg leading-relaxed text-zinc-400">{c.body}</p>
            </Reveal>
            <Reveal delay={0.3}>
              <button
                data-testid="contact-page-cta"
                onClick={openQuote}
                className="group mt-10 inline-flex items-center gap-2 rounded-full bg-chili px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-chili-dark"
              >
                {c.cta}
                <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
              </button>
            </Reveal>
          </div>

          <div className="flex flex-col justify-center lg:col-span-6">
            {rows.map((row, i) => {
              const Inner = (
                <>
                  <row.icon size={20} className="shrink-0 text-chili" />
                  <span>
                    <span className="block font-mono text-xs uppercase tracking-[0.25em] text-zinc-500">
                      {row.label}
                    </span>
                    <span className="mt-1 block font-display text-xl font-bold text-white sm:text-3xl">
                      {row.value}
                    </span>
                  </span>
                </>
              );
              const cls = "group flex items-center gap-5 border-b border-white/10 py-6 transition-colors hover:border-chili/60";
              return (
                <Reveal key={row.label} delay={0.1 * i}>
                  {row.href ? (
                    <a data-testid={row.testid} href={row.href} target={row.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className={cls}>
                      {Inner}
                    </a>
                  ) : (
                    <div data-testid={row.testid} className={cls}>
                      {Inner}
                    </div>
                  )}
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-t border-white/10 px-4 py-16 sm:px-8 sm:py-24 lg:px-16">
        <SectionTag number="02" label={c.deliveryTag} />
        <Reveal delay={0.1}>
          <h2 className="mt-8 max-w-3xl font-display text-3xl font-extrabold uppercase leading-[1.02] tracking-tighter text-white sm:text-5xl">
            {c.deliveryTitle}
          </h2>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-zinc-400">{c.deliveryBody}</p>
        </Reveal>
        <div className="mt-12 grid gap-10 lg:grid-cols-2">
          <Reveal delay={0.15}>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-chili">{c.berlinLabel}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {c.berlin.map((d) => (
                <span key={d} className="rounded-full border border-white/15 px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest text-zinc-300">
                  {d}
                </span>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.25}>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-chili">{c.brandenburgLabel}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {c.brandenburg.map((d) => (
                <span key={d} className="rounded-full border border-white/15 px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest text-zinc-300">
                  {d}
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-white/10 px-4 py-16 sm:px-8 sm:py-24 lg:px-16">
        <SectionTag number="03" label={c.faqTag} />
        <Reveal delay={0.1}>
          <h2 className="mt-8 max-w-3xl font-display text-3xl font-extrabold uppercase leading-[1.02] tracking-tighter text-white sm:text-5xl">
            {c.faqTitle}
          </h2>
        </Reveal>
        <div className="mt-12 max-w-4xl">
          {c.faq.map((f, i) => (
            <details key={f.q} data-testid={`contact-faq-${i}`} className="group border-b border-white/10">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 font-display text-lg font-bold uppercase tracking-tight text-zinc-200 transition-colors hover:text-white sm:text-xl [&::-webkit-details-marker]:hidden">
                {f.q}
                <Plus size={18} className="shrink-0 text-chili transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="max-w-2xl pb-6 text-base leading-relaxed text-zinc-400">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ContactPage;
