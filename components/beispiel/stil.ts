/**
 * Type sizes, colours and widths of BEER's design templates (start page, reference page, booking,
 * inspiration), shared by the example pages under /beispiel.
 */
export const wrap = "mx-auto max-w-[1120px]";
export const eyebrow = "font-sans text-[11px] uppercase tracking-[3px] text-bronze";
export const h2 = "font-serif font-medium text-ink";
export const body = "font-sans text-[16px] font-light leading-[1.7] text-[#4A4A46]";
export const quietLink = "border-b border-bronze pb-[3px] font-sans text-[15px] !text-gold hover:!text-bronze";
export const blackPill =
  "inline-block rounded-full bg-ink px-[30px] py-[13px] font-sans text-[14px] !text-[#FBF9F5] transition-colors hover:bg-black";

/** The templates set part of a heading in italics; the site switches that off for headings. */
export const kursiv = { fontStyle: "italic" } as const;

export function plain(html: string) {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

/** A project photo in the width a full-screen picture needs (project photos come at card width). */
export function wide(src: string, width = 2560) {
  return src.replace(/^\/cms-opt\/\d+\//, `/cms-opt/${width}/`);
}
