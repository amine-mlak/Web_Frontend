/**
 * The name of an adviser as it stands in a link to the booking (/kontakt?berater=robert-stauber#termin):
 * lower case, umlauts written out, everything else that is not a letter or digit becomes "-".
 * Used by server pages to build the link and by components/TerminBuchung.tsx to read it.
 */
export function beraterSlug(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
