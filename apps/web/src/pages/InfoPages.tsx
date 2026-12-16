import { ButtonLink } from "../components/Button";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/PageHeader";
import { ABOUT_TEXT, FACILITIES, GALLERY } from "../content/hotelContent";
import { CONTACT, CONTENT_CONFIRMED, HOTEL_NAME } from "../config";
import { EmptyBlock } from "../components/States";

const wrap = "mx-auto max-w-5xl px-4 py-10";

export function FacilitiesPage() {
  return (
    <div className={wrap}>
      <PageHeader title="Facilities & services" />
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {FACILITIES.map((f) => (
          <li key={f.name} className="flex flex-col items-center gap-2 rounded-xl border border-line bg-white p-6">
            <Icon name={f.icon} size={28} className="text-accent-dark" />
            <span className="text-sm font-medium">{f.name}{CONTENT_CONFIRMED ? "" : "*"}</span>
            {f.description ? <span className="text-center text-xs text-ink-soft">{f.description}</span> : null}
          </li>
        ))}
      </ul>
      {CONTENT_CONFIRMED ? null : <p className="mt-3 text-xs text-ink-soft">* examples only — TO BE CONFIRMED WITH HOTEL</p>}
    </div>
  );
}

export function GalleryPage() {
  return (
    <div className={wrap}>
      <PageHeader title="Gallery" />
      {GALLERY.length === 0 ? (
        <EmptyBlock title="Photos coming soon">The hotel's photos will appear here. (TO BE CONFIRMED WITH HOTEL)</EmptyBlock>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {GALLERY.map((g) => (
            <img key={g.src} src={g.src} alt={g.alt} loading="lazy" className="h-44 w-full rounded-lg object-cover" />
          ))}
        </div>
      )}
    </div>
  );
}

export function AboutPage() {
  return (
    <div className={wrap}>
      <PageHeader title={`About ${HOTEL_NAME}`} />
      <p className="max-w-2xl text-ink-soft">{ABOUT_TEXT ?? "Our story will be added here once the hotel provides it. (TO BE CONFIRMED WITH HOTEL)"}</p>
    </div>
  );
}

export function ContactPage() {
  const rows: [string, string | null, "pin" | "phone" | "mail"][] = [
    ["Address", CONTACT.address, "pin"],
    ["Phone", CONTACT.phone, "phone"],
    ["Email", CONTACT.email, "mail"],
  ];
  return (
    <div className={wrap}>
      <PageHeader title="Contact" />
      <ul className="max-w-md space-y-3">
        {rows.map(([label, value, icon]) => (
          <li key={label} className="flex items-start gap-3 rounded-xl border border-line bg-white p-4">
            <Icon name={icon} className="mt-0.5 text-accent-dark" />
            <div>
              <p className="text-xs uppercase tracking-wide text-ink-soft">{label}</p>
              <p className="text-sm text-ink">{value ?? "To be confirmed with the hotel"}</p>
            </div>
          </li>
        ))}
      </ul>
      {CONTACT.mapUrl ? <a className="mt-4 inline-block text-sm text-accent-dark underline" href={CONTACT.mapUrl} target="_blank" rel="noreferrer">View on map</a> : null}
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="px-4 py-20">
      <EmptyBlock title="Page not found">
        <ButtonLink to="/" variant="secondary" className="mt-3">Go home</ButtonLink>
      </EmptyBlock>
    </div>
  );
}
