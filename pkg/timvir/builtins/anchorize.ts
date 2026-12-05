/**
 * Derives the `id` of a heading from its text. Headings whose content is not a plain
 * string (e.g. contains inline code or emphasis) get no `id`.
 */
export function anchorize(children: unknown): undefined | string {
  if (typeof children === "string") {
    return children
      .toLowerCase()
      .replace(/[ _]+/g, "-")
      .replace(/[!:^*./\\]/g, "");
  } else {
    return undefined;
  }
}
