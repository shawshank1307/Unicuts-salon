import { CONTACT_INFO, NAV_LINKS, SITE_INFO } from "@/data/salonData";
import type { ApiSalonSettings } from "@/lib/apiClient";
import { PhoneIcon, ScissorsIcon } from "./Icons";

interface FooterProps {
  settings?: ApiSalonSettings | null;
}

function toTelHref(display: string): string {
  return `tel:${display.replace(/[^\d+]/g, "")}`;
}

export default function Footer({ settings = null }: FooterProps) {
  const salonName = settings?.salon_name ?? SITE_INFO.fullName;
  const tagline = settings?.tagline ?? SITE_INFO.tagline;
  const subtitle = settings?.subtitle ?? SITE_INFO.subtitle;
  const address = settings?.address ?? CONTACT_INFO.address;
  const hoursNote = settings?.opening_hours_note ?? CONTACT_INFO.hoursNote;
  const phones = settings
    ? [
        { display: settings.phone_1, href: toTelHref(settings.phone_1) },
        { display: settings.phone_2, href: toTelHref(settings.phone_2) },
      ]
    : CONTACT_INFO.phones;

  return (
    <footer className="border-t border-gold/20 bg-obsidian-soft text-cream">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-5">
            <a href="#home" className="inline-flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/55 bg-obsidian text-gold">
                <ScissorsIcon className="h-4 w-4" />
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-serif text-2xl font-semibold tracking-wide text-cream">
                  {SITE_INFO.brandName}
                </span>
                <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.34em] text-gold">
                  {SITE_INFO.brandSuffix}
                </span>
              </span>
            </a>

            <p className="mt-5 font-serif text-2xl italic text-gold-light">
              {tagline}
            </p>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.26em] text-gold/90">
              {subtitle}
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-sand">
              {SITE_INFO.description}
            </p>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
              Quick Links
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-sand">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="transition-colors duration-200 hover:text-gold-light"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Verified Contact Details */}
          <div className="lg:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
              Contact Details
            </h3>
            <p className="mt-5 text-sm leading-relaxed text-cream/90">
              {address}
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {phones.map((phone) => (
                <li key={phone.href}>
                  <a
                    href={phone.href}
                    className="inline-flex items-center gap-2.5 text-sand transition-colors hover:text-gold-light"
                  >
                    <PhoneIcon className="h-4 w-4 text-gold" />
                    <span>{phone.display}</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-sand/75">
              {hoursNote}
            </p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-gold/15 pt-8 text-xs text-sand/75 sm:flex-row">
          <p>
            © {SITE_INFO.copyrightYear} {salonName}. All rights reserved.
          </p>
          <p>Hair | Skin | Grooming</p>
        </div>
      </div>
    </footer>
  );
}
