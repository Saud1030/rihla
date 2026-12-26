import Link from "next/link";
import type { Locale } from "@/i18n/dictionaries";
import { legalText } from "@/i18n/legal";

const link = "underline underline-offset-2 hover:text-ink";

/** Under the booking button: what the customer agrees to, with links that open beside the half-filled form */
export function AgreeNote({ lang, className = "" }: { lang: Locale; className?: string }) {
  const L = legalText(lang);
  return (
    <p className={`text-xs text-muted ${className}`}>
      {L.agree}{" "}
      <Link href={`/${lang}/terms`} target="_blank" className={link}>
        {L.terms}
      </Link>{" "}
      {L.and}
      <Link href={`/${lang}/privacy`} target="_blank" className={link}>
        {L.privacy}
      </Link>
      .
    </p>
  );
}

/** On the payment page: confirming means a contract (E-Commerce Law regulations, article 7) */
export function ContractNote({ lang, className = "" }: { lang: Locale; className?: string }) {
  const L = legalText(lang);
  return (
    <p className={`text-sm text-muted ${className}`} data-testid="contract-note">
      {L.contract}{" "}
      <Link href={`/${lang}/terms#cancellation`} target="_blank" className={link}>
        {L.terms}
      </Link>
      .
    </p>
  );
}
