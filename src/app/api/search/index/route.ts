import * as fs from "node:fs";
import * as path from "node:path";
import { fromMarkdown } from "mdast-util-from-markdown";
import { mdxFromMarkdown } from "mdast-util-mdx";
import { toString as mdastToString } from "mdast-util-to-string";
import { mdxjs } from "micromark-extension-mdxjs";
import type { SearchDocument, SearchIndex } from "timvir/search/internal";
import { visit } from "unist-util-visit";

/*
 * Builds the search index of the Timvir documentation site from the MDX sources.
 * Timvir does not ship this route; it is an experiment of how such an index can be
 * built. `next build` prerenders it, so the MDX sources need not be deployed.
 */

export const dynamic = "force-static";

const appDir = path.join(process.cwd(), "src/app/(content)");

/**
 * Blocks that are indexed, and the attribute whose value is their title. The value
 * must be a string literal, and must appear on the page as is.
 */
const blocks: Record<string, { type: string; attribute: string }> = {
  Code: { type: "code", attribute: "caption" },
  Exhibit: { type: "exhibit", attribute: "caption" },
  /*
   * Viewport has no caption prop, its caption shows the source URL.
   */
  Viewport: { type: "viewport", attribute: "src" },
};

export function GET() {
  const documents = pages().flatMap(({ route, file }) => indexPage(route, file));
  const index: SearchIndex = { version: 1, documents };

  return Response.json(index);
}
/**
 * The MDX file of each route: either a `page.mdx`, or a `page.tsx` that renders an
 * imported MDX file. Dynamic routes are skipped.
 */
function pages(): Array<{ route: string; file: string }> {
  return fs
    .readdirSync(appDir, { recursive: true, encoding: "utf8" })
    .flatMap((entry) => {
      const file = path.join(appDir, entry);
      const segments = path
        .dirname(entry)
        .split(path.sep)
        .filter((segment) => segment !== "." && !/^\(.*\)$/.test(segment));
      const route = `/${segments.join("/")}`;

      if (route.includes("[")) {
        return [];
      }

      switch (path.basename(entry)) {
        case "page.mdx":
          return [{ route, file }];
        case "page.tsx": {
          const match = fs.readFileSync(file, "utf8").match(/^import \w+ from "([^"]+\.mdx)";$/m);
          return match ? [{ route, file: path.join(path.dirname(file), match[1]) }] : [];
        }
        default:
          return [];
      }
    })
    .sort((a, b) => a.route.localeCompare(b.route));
}

function indexPage(route: string, file: string): SearchDocument[] {
  const tree = fromMarkdown(fs.readFileSync(file, "utf8"), {
    extensions: [mdxjs()],
    mdastExtensions: [mdxFromMarkdown()],
  });

  const page: SearchDocument = { type: "page", title: route, context: [], path: route, text: [] };
  const documents = [page];
  let section = page;

  /*
   * The document of the section that each block is in. Contexts are filled in at the
   * end, once the title of the page is known.
   */
  const sections = new Map<SearchDocument, SearchDocument>();

  for (const node of tree.children) {
    if (node.type === "heading") {
      const title = clean(mdastToString(node));

      if (node.depth === 1) {
        if (page.title === route) {
          page.title = title;
        }
        continue;
      }

      /*
       * Mirrors the heading components in 'timvir/builtins': only a heading whose
       * React children are a single string gets an id. Other headings are linked to
       * with a text fragment.
       */
      const [child] = node.children;
      const anchor = node.children.length === 1 && child.type === "text" ? anchorize(child.value) : undefined;
      const textFragment = anchor ? undefined : title;

      section = { type: "heading", title, context: [], path: route, anchor, textFragment, text: [] };
      documents.push(section);
      continue;
    }

    visit(node, (n) => {
      if (n.type === "paragraph") {
        const text = clean(mdastToString(n));
        if (text) {
          section.text?.push(text);
        }
      }

      /*
       * A block written on a single line is parsed as a text element inside a paragraph.
       */
      if ((n.type === "mdxJsxFlowElement" || n.type === "mdxJsxTextElement") && n.name && n.name in blocks) {
        const block = blocks[n.name];
        const title = n.attributes.find((a) => a.type === "mdxJsxAttribute" && a.name === block.attribute)?.value;
        if (typeof title === "string") {
          const document = {
            type: block.type,
            title,
            context: [],
            path: route,
            anchor: section.anchor,
            textFragment: title,
          };
          sections.set(document, section);
          documents.push(document);
        }
      }
    });
  }

  for (const document of documents) {
    if (document === page) {
      continue;
    }

    const section = sections.get(document);
    document.context = section && section !== page ? [page.title, section.title] : [page.title];
  }

  return documents.map(({ text, ...document }) => (text?.length ? { ...document, text } : document));
}

function clean(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/**
 * Must match `anchorize` in pkg/timvir/builtins/components.tsx, which generates the `id`
 * of the headings on the page.
 */
function anchorize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[ _]+/g, "-")
    .replace(/[!:^*./\\]/g, "");
}
