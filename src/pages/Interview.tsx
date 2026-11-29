// An interview with a Grand Rapids firefighter, as a page of questions and answers. Every word is in src/copy
// (interview.*), in English, Spanish and Japanese; an answer's paragraphs are split on a blank line. The English PDF
// beside it (public/interviews/firefighter.pdf) is made from the same words by scripts/interview-pdf.ts.
import { app } from "@tinymachines/kit/app";
import { ShareButton } from "@tinymachines/kit/components/ShareButton";
import { useCopy } from "@tinymachines/kit/lib/copy";

export const PDF = "/interviews/firefighter.pdf";
/** the questions in order, as their keys in src/copy (interview.qa.q01 ... q24) */
export const QA = Array.from({ length: 24 }, (_, i) => `q${String(i + 1).padStart(2, "0")}`);

export default function Interview() {
  const t = useCopy();
  return (
    <article className="md-interview">
      <p className="kicker">{app().name} · <b>{t("interview.kicker")}</b></p>
      <h1>{t("interview.title")}</h1>
      <p className="lede">{t("interview.lede")}</p>
      <p className="controls">
        <a className="btn solid md-pdf" href={PDF} type="application/pdf" data-k="pdf">{t("interview.pdf")}</a>
        <ShareButton label={t("home.share")} />
      </p>
      <p className="note">{t("interview.pdfNote")}</p>

      <dl className="md-qa">
        {QA.map((k) => [
          <dt key={`${k}q`} data-k={k}><span className="md-who">{t("interview.q")}</span>{t(`interview.qa.${k}.q`)}</dt>,
          <dd key={`${k}a`}><span className="md-who">{t("interview.a")}</span>
            {t(`interview.qa.${k}.a`).split("\n\n").map((p, i) => <p key={i}>{p}</p>)}
          </dd>,
        ])}
      </dl>
    </article>
  );
}
