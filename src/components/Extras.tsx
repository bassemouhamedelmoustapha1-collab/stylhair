import { useEffect, useState, type FormEvent } from 'react';
import { MessageCircle } from 'lucide-react';
import { analyticsId, brand, contactEmail, faqItems, openingHours, whatsappNumber } from '../data/site';

/** Questions fréquentes. Masquée tant que aucune question n'est renseignée. */
export function FaqSection() {
  if (faqItems.length === 0) return null;
  return (
    <section aria-labelledby="faq-title" className="border-t border-white/5 bg-ink px-6 py-24 lg:px-12">
      <div className="mx-auto max-w-3xl">
        <p className="mb-6 text-[0.7rem] uppercase tracking-[0.4em] text-gold">Questions fréquentes</p>
        <h2 id="faq-title" className="mb-12 font-display text-4xl text-cream md:text-5xl">
          Vos questions
        </h2>
        <div className="divide-y divide-white/10 border-y border-white/10">
          {faqItems.map((f) => (
            <details key={f.question} className="group py-6">
              <summary className="cursor-pointer list-none font-display text-2xl text-cream marker:hidden">
                {f.question}
              </summary>
              <p className="mt-4 text-sm leading-relaxed text-mist">{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Horaires, formulaire de contact et lien Facebook, placés après la localisation. */
export function ContactExtras() {
  const [sent, setSent] = useState(false);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const subject = encodeURIComponent('Demande depuis le site STYL HAIR');
    const body = encodeURIComponent(
      `${data.get('message')}\n\n${data.get('name')}\n${data.get('email')}`,
    );
    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return (
    <div className="mx-auto mt-20 grid max-w-[1600px] gap-16 lg:grid-cols-3">
      {openingHours.length > 0 && (
        <div>
          <h2 className="mb-6 text-[0.7rem] uppercase tracking-[0.3em] text-gold">Horaires</h2>
          <ul className="space-y-3 text-sm text-mist">
            {openingHours.map((h) => (
              <li key={h.days} className="flex justify-between gap-6 border-b border-white/10 pb-3">
                <span className="text-cream">{h.days}</span>
                <span>{h.hours}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {contactEmail && (
        <form onSubmit={onSubmit} className="lg:col-span-2">
          <h2 className="mb-6 text-[0.7rem] uppercase tracking-[0.3em] text-gold">Écrire au salon</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-2 text-xs uppercase tracking-[0.2em] text-mist">
              Nom
              <input name="name" required className="border border-white/15 bg-ink-soft px-4 py-3 text-sm normal-case tracking-normal text-cream outline-none focus:border-gold" />
            </label>
            <label className="flex flex-col gap-2 text-xs uppercase tracking-[0.2em] text-mist">
              E-mail
              <input name="email" type="email" required className="border border-white/15 bg-ink-soft px-4 py-3 text-sm normal-case tracking-normal text-cream outline-none focus:border-gold" />
            </label>
          </div>
          <label className="mt-4 flex flex-col gap-2 text-xs uppercase tracking-[0.2em] text-mist">
            Message
            <textarea name="message" required rows={4} className="border border-white/15 bg-ink-soft px-4 py-3 text-sm normal-case tracking-normal text-cream outline-none focus:border-gold" />
          </label>
          <button type="submit" className="mt-6 bg-gold px-8 py-4 text-[0.7rem] uppercase tracking-[0.3em] text-ink transition-colors hover:bg-cream">
            Envoyer
          </button>
          {sent && <p className="mt-4 text-sm text-mist">Votre application de messagerie s'ouvre avec votre message.</p>}
        </form>
      )}

      <div>
        <h2 className="mb-6 text-[0.7rem] uppercase tracking-[0.3em] text-gold">Suivez-nous</h2>
        {brand.socials.map((s) => (
          <a
            key={s.href}
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-display text-2xl text-champagne transition-colors hover:text-gold"
          >
            {s.label} : styl.hair.33
          </a>
        ))}
      </div>
    </div>
  );
}

/** Bouton WhatsApp flottant. Masqué si aucun numéro n'est renseigné. */
export function FloatingWhatsApp() {
  if (!whatsappNumber) return null;
  return (
    <a
      href={`https://wa.me/${whatsappNumber}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Écrire au salon sur WhatsApp"
      className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gold text-ink shadow-[0_20px_50px_-20px_rgba(198,164,108,0.8)] transition-transform hover:scale-110"
    >
      <MessageCircle className="h-6 w-6" />
    </a>
  );
}

const CONSENT_KEY = 'styl-hair-cookies';

/** Bandeau de consentement. Refus par défaut ; Google Analytics n'est chargé qu'après acceptation. */
export function CookieBanner() {
  const [choice, setChoice] = useState<string | null>(() => localStorage.getItem(CONSENT_KEY));

  useEffect(() => {
    if (choice !== 'accepted' || !analyticsId) return;
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${analyticsId}`;
    document.head.appendChild(script);
    const w = window as unknown as { dataLayer: unknown[]; gtag: (...a: unknown[]) => void };
    w.dataLayer = w.dataLayer || [];
    w.gtag = (...args: unknown[]) => w.dataLayer.push(args);
    w.gtag('js', new Date());
    w.gtag('config', analyticsId);
  }, [choice]);

  const decide = (value: 'accepted' | 'refused') => {
    localStorage.setItem(CONSENT_KEY, value);
    setChoice(value);
  };

  if (choice) return null;

  return (
    <div role="dialog" aria-label="Gestion des cookies" className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-2xl flex-col gap-4 border border-white/15 bg-ink/95 p-6 backdrop-blur md:flex-row md:items-center md:justify-between">
      <p className="text-xs leading-relaxed text-mist">
        Nous utilisons des statistiques de fréquentation anonymes si vous les acceptez. Vous pouvez refuser sans conséquence.
      </p>
      <div className="flex shrink-0 gap-3">
        <button type="button" onClick={() => decide('refused')} className="border border-white/20 px-5 py-3 text-[0.65rem] uppercase tracking-[0.25em] text-cream hover:border-gold">
          Refuser
        </button>
        <button type="button" onClick={() => decide('accepted')} className="bg-gold px-5 py-3 text-[0.65rem] uppercase tracking-[0.25em] text-ink hover:bg-cream">
          Accepter
        </button>
      </div>
    </div>
  );
}
