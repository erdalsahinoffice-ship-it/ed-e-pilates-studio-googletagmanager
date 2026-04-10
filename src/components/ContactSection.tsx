import React, { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { MapPin, Phone, Envelope, InstagramLogo, WhatsappLogo, PaperPlaneTilt, CheckCircle, Warning } from "@phosphor-icons/react";
import { useMutation } from "@animaapp/playground-react-sdk";

// ─── Formspree ────────────────────────────────────────────────────────────────
// 1. Go to https://formspree.io → create free account
// 2. Create a form with destination: edzepilates@gmail.com
// 3. Paste your form ID below (e.g. "xpwzabcd")
const FORMSPREE_ID = "YOUR_FORMSPREE_ID";
// ─────────────────────────────────────────────────────────────────────────────

const WHATSAPP_NUMBER = "48723105849";
const WHATSAPP_MESSAGE = encodeURIComponent("Cześć! Chciałabym zapytać o zajęcia Pilates.");
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MESSAGE}`;

interface FormState {
  name: string;
  email: string;
  phone: string;
  message: string;
}
interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
}

const studios = [
  {
    name: "Edże Studio",
    accentColor: "hsl(340,55%,60%)",
    address: "Blich 3/15, 31-502 Kraków",
    phone: "+48 576 113 288",
    email: null,
    instagram: "https://instagram.com/edze_pilatestudio",
    instagramHandle: "@edze_pilatestudio",
    hours: null,
    mapSrc:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2561.5!2d19.9455226!3d50.0604494!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47165bdb259c12d3%3A0x4ecb21129ee17377!2sED%C5%BBE+PILATES+STUDIO!5e0!3m2!1spl!2spl!4v1700000000000!5m2!1spl!2spl",
  },
  {
    name: "Nish Studio",
    accentColor: "hsl(340,40%,52%)",
    address: "Tadeusza Szafrana 5A/4LU, 30-363 Kraków",
    phone: "+48 723 105 849",
    email: null,
    instagram: "https://instagram.com/nish_pilates_krakow",
    instagramHandle: "@nish_pilates_krakow",
    hours: null,
    mapSrc:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2561.8!2d19.9301459!3d50.0344332!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47165d5b8daf1d9d%3A0x1dcf5470b7981ecb!2sNish+Reformer+Pilates+Studio!5e0!3m2!1spl!2spl!4v1700000000001!5m2!1spl!2spl",
  },
];

export default function ContactSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [form, setForm] = useState<FormState>({ name: "", email: "", phone: "", message: "" });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { create, isPending: isSending } = useMutation("ContactSubmission");

  const validate = (): FormErrors => {
    const errs: FormErrors = {};
    if (!form.name.trim()) errs.name = "Imię i nazwisko jest wymagane.";
    if (!form.email.trim()) errs.email = "Adres e-mail jest wymagany.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Podaj prawidłowy adres e-mail.";
    if (!form.message.trim()) errs.message = "Wiadomość jest wymagana.";
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setSubmitError(null);

    try {
      // 1. Save to database
      await create({
        name: form.name,
        email: form.email,
        phone: form.phone || undefined,
        message: form.message,
      });

      // 2. Send email via Formspree
      if (FORMSPREE_ID && FORMSPREE_ID !== "YOUR_FORMSPREE_ID") {
        const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            name: form.name,
            _replyto: form.email,
            email: form.email,
            phone: form.phone,
            message: form.message,
            _subject: `Nowa wiadomość od ${form.name} — EdżePilates`,
          }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data?.error || "Formspree error");
        }
      }

      setSubmitted(true);
    } catch {
      setSubmitError("Wystąpił problem podczas wysyłania wiadomości. Spróbuj ponownie.");
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name as keyof FormErrors])
      setErrors((prev) => ({ ...prev, [e.target.name]: undefined }));
  };

  const inputClass = (err?: string) =>
    `w-full px-4 py-3.5 rounded-xl border font-body text-sm text-charcoal bg-white placeholder:text-gray-400 focus:outline-none transition-all duration-200 ${err ? "border-red-300 focus:ring-2 focus:ring-red-200" : "border-rose-200 focus:ring-2 focus:ring-rose-200 focus:border-rose-300"}`;

  return (
    <>
      <section id="contact" className="py-24 px-6 bg-white" aria-label="Kontakt">
        <div className="max-w-6xl mx-auto">
          {/* Section heading */}
          <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 24 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-center mb-14"
          >
            <span
              className="inline-block mb-3 text-sm font-body font-medium uppercase tracking-widest"
              style={{ color: "hsl(340,55%,60%)" }}
            >
              Znajdź nas
            </span>
            <h2 className="text-3xl md:text-4xl font-headline font-bold text-charcoal tracking-headline">
              Nasze Studia
            </h2>
            <p className="mt-4 text-base font-body text-charcoal/60 max-w-md mx-auto">
              Dwa studia, jedna pasja. Odwiedź nas w Krakowie i zarezerwuj swoje miejsce.
            </p>
          </motion.div>

          {/* Studios grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-20">
            {studios.map((studio, i) => (
              <motion.div
                key={studio.name}
                initial={{ opacity: 0, y: 24 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: i * 0.1, ease: "easeOut" }}
                className="rounded-2xl overflow-hidden"
                style={{ border: "1px solid hsl(340,40%,90%)" }}
              >
                {/* Map */}
                <div className="w-full h-48 overflow-hidden">
                  <iframe
                    src={studio.mapSrc}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title={`Mapa ${studio.name}`}
                  />
                </div>

                {/* Info */}
                <div className="p-6 flex flex-col gap-3" style={{ background: "hsl(340,50%,97%)" }}>
                  <h3
                    className="text-base font-headline font-bold mb-1"
                    style={{ color: studio.accentColor }}
                  >
                    {studio.name}
                  </h3>

                  <div className="flex items-start gap-3">
                    <MapPin size={17} weight="duotone" className="mt-0.5 shrink-0" style={{ color: studio.accentColor }} />
                    <span className="text-sm font-body text-charcoal/70">{studio.address}</span>
                  </div>

                  {studio.phone && (
                    <div className="flex items-center gap-3">
                      <Phone size={17} weight="duotone" className="shrink-0" style={{ color: studio.accentColor }} />
                      <a
                        href={`tel:${studio.phone.replace(/\s/g, "")}`}
                        className="text-sm font-body font-semibold text-charcoal hover:text-rose-500 transition-colors"
                      >
                        {studio.phone}
                      </a>
                    </div>
                  )}

                  {studio.email && (
                    <div className="flex items-center gap-3">
                      <Envelope size={17} weight="duotone" className="shrink-0" style={{ color: studio.accentColor }} />
                      <a
                        href={`mailto:${studio.email}`}
                        className="text-sm font-body text-charcoal/70 hover:text-rose-500 transition-colors"
                      >
                        {studio.email}
                      </a>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    <InstagramLogo size={17} weight="duotone" style={{ color: studio.accentColor }} />
                    <a
                      href={studio.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-body font-medium hover:text-rose-500 transition-colors"
                      style={{ color: studio.accentColor }}
                    >
                      {studio.instagramHandle}
                    </a>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* ─── Contact form ─────────────────────────────────────────────── */}
          <div className="max-w-2xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
              className="text-center mb-10"
            >
              <span
                className="inline-block mb-3 text-sm font-body font-medium uppercase tracking-widest"
                style={{ color: "hsl(340,55%,60%)" }}
              >
                Napisz do nas
              </span>
              <h3 className="text-2xl md:text-3xl font-headline font-bold text-charcoal">
                Formularz kontaktowy
              </h3>
              <p className="text-sm font-body text-charcoal/55 mt-3 max-w-md mx-auto">
                Pytania o zajęcia, rezerwacja, współpraca? Napisz — odezwiemy się jak najszybciej.
              </p>
            </motion.div>

            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="rounded-3xl p-10 text-center flex flex-col items-center gap-4"
                style={{ background: "hsl(340,50%,97%)", border: "1px solid hsl(340,40%,90%)" }}
              >
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg, hsl(340,55%,60%), hsl(340,55%,50%))" }}
                >
                  <CheckCircle size={32} weight="duotone" className="text-white" />
                </div>
                <h3 className="text-xl font-headline font-bold text-charcoal">Wiadomość wysłana!</h3>
                <p className="text-base font-body text-charcoal/65 max-w-sm">
                  Dziękujemy! Twoja wiadomość została wysłana. Skontaktujemy się z Tobą wkrótce.
                </p>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setForm({ name: "", email: "", phone: "", message: "" });
                  }}
                  className="mt-3 px-7 py-3 rounded-full font-body font-semibold text-sm cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-[1.02]"
                  style={{ background: "hsl(340,55%,60%)", color: "white" }}
                >
                  Wyślij kolejną wiadomość
                </button>
              </motion.div>
            ) : (
              <motion.form
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: 0.3 }}
                onSubmit={handleSubmit}
                noValidate
                className="rounded-3xl p-8 md:p-10 flex flex-col gap-5"
                style={{ background: "hsl(340,50%,97%)", border: "1px solid hsl(340,40%,90%)" }}
              >
                {/* Name */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="name" className="text-sm font-body font-semibold text-charcoal">
                    Imię i nazwisko <span className="text-rose-400">*</span>
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Twoje imię i nazwisko"
                    className={inputClass(errors.name)}
                    aria-required="true"
                  />
                  {errors.name && (
                    <span className="text-xs font-body text-red-500 flex items-center gap-1" role="alert">
                      <Warning size={13} weight="bold" />
                      {errors.name}
                    </span>
                  )}
                </div>

                {/* Email + Phone row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="email" className="text-sm font-body font-semibold text-charcoal">
                      Adres e-mail <span className="text-rose-400">*</span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="twoj@email.pl"
                      className={inputClass(errors.email)}
                      aria-required="true"
                    />
                    {errors.email && (
                      <span className="text-xs font-body text-red-500 flex items-center gap-1" role="alert">
                        <Warning size={13} weight="bold" />
                        {errors.email}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="phone" className="text-sm font-body font-semibold text-charcoal">
                      Numer telefonu
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="+48 000 000 000"
                      className={inputClass(errors.phone)}
                    />
                    {errors.phone && (
                      <span className="text-xs font-body text-red-500 flex items-center gap-1" role="alert">
                        <Warning size={13} weight="bold" />
                        {errors.phone}
                      </span>
                    )}
                  </div>
                </div>

                {/* Message */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="message" className="text-sm font-body font-semibold text-charcoal">
                    Wiadomość <span className="text-rose-400">*</span>
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="W czym możemy Ci pomóc?"
                    rows={5}
                    className={inputClass(errors.message)}
                    aria-required="true"
                    style={{ resize: "none" }}
                  />
                  {errors.message && (
                    <span className="text-xs font-body text-red-500 flex items-center gap-1" role="alert">
                      <Warning size={13} weight="bold" />
                      {errors.message}
                    </span>
                  )}
                </div>

                {/* Error banner */}
                {submitError && (
                  <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-200" role="alert">
                    <Warning size={18} weight="bold" className="text-red-500 shrink-0" />
                    <p className="text-xs font-body text-red-600">{submitError}</p>
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isSending}
                  className="w-full py-4 rounded-full font-body font-semibold text-sm cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-[1.01] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  style={{ background: "linear-gradient(135deg, hsl(340,55%,60%), hsl(340,55%,50%))", color: "white" }}
                >
                  {isSending ? (
                    <>
                      <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Wysyłanie…
                    </>
                  ) : (
                    <>
                      <PaperPlaneTilt size={18} weight="duotone" />
                      Wyślij wiadomość
                    </>
                  )}
                </button>

                {/* WhatsApp inline CTA */}
                <div className="text-center pt-2">
                  <p className="text-xs font-body text-charcoal/45 mb-3">lub napisz do nas bezpośrednio</p>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-body font-semibold text-sm transition-all duration-200 hover:shadow-lg hover:scale-[1.02]"
                    style={{ background: "#25D366", color: "white" }}
                  >
                    <WhatsappLogo size={20} weight="fill" />
                    Napisz na WhatsApp
                  </a>
                </div>
              </motion.form>
            )}
          </div>
        </div>
      </section>

      {/* ─── Floating WhatsApp button ────────────────────────────────────── */}
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Napisz na WhatsApp"
        className="fixed bottom-6 right-6 z-50 flex items-center justify-center w-14 h-14 rounded-full shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-xl"
        style={{ background: "#25D366" }}
      >
        <WhatsappLogo size={28} weight="fill" className="text-white" />
      </a>
    </>
  );
}
