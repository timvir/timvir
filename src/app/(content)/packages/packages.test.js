import assert from "node:assert";
import * as fs from "node:fs";
import * as path from "node:path";
import { test } from "node:test";

const root = path.resolve(import.meta.dirname, "../../../..");
const pagesDir = import.meta.dirname;

/**
 * Modules that are in the 'exports' map of a package, but are not public API.
 */
const internal = new Set(["timvir/bus", "timvir/context", "timvir/hooks"]);

const packages = fs
  .readdirSync(path.join(root, "pkg"), { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(root, "pkg", entry.name, "package.json")))
  .map((entry) => {
    const dir = path.join(root, "pkg", entry.name);
    const { name, exports } = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
    return { dir, name, slug: name.replace(/^@timvir\//, ""), exports };
  });

/**
 * The import specifiers of the modules of a package, with wildcards expanded to the
 * directories that contain an index module.
 */
function modules(pkg) {
  return Object.entries(pkg.exports).flatMap(([key, target]) => {
    const subpath = key.replace(/^\.\/?/, "");
    const isScript = typeof target === "object" && "types" in target;

    if (!subpath.endsWith("/*")) {
      return [{ specifier: subpath ? `${pkg.name}/${subpath}` : pkg.name, subpath, isScript }];
    }

    const prefix = subpath.slice(0, -2);
    return fs
      .readdirSync(path.join(pkg.dir, prefix), { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .filter((entry) => ["index.ts", "index.js"].some((f) => fs.existsSync(path.join(pkg.dir, prefix, entry.name, f))))
      .map((entry) => ({
        specifier: `${pkg.name}/${prefix}/${entry.name}`,
        subpath: `${prefix}/${entry.name}`,
        isScript,
      }));
  });
}

function pagesBelow(dir) {
  return fs
    .readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((entry) => path.basename(entry) === "page.mdx")
    .map((entry) => path.join(dir, entry));
}

for (const pkg of packages) {
  const packagePage = path.join(pagesDir, pkg.slug, "page.mdx");

  test(`${pkg.name} has a page`, () => {
    assert.ok(fs.existsSync(packagePage), `missing ${path.relative(root, packagePage)}`);
  });

  test(`every public module of ${pkg.name} is documented`, () => {
    const content = fs.existsSync(packagePage) ? fs.readFileSync(packagePage, "utf8") : "";

    for (const { specifier, subpath, isScript } of modules(pkg)) {
      if (internal.has(specifier)) {
        continue;
      }

      if (subpath && isScript) {
        const page = path.join(pagesDir, pkg.slug, subpath, "page.mdx");
        assert.ok(fs.existsSync(page), `missing ${path.relative(root, page)} for ${specifier}`);
      } else {
        assert.ok(content.includes(specifier), `${path.relative(root, packagePage)} does not mention ${specifier}`);
      }
    }
  });

  test(`every module page of ${pkg.name} belongs to a public module`, () => {
    const dir = path.join(pagesDir, pkg.slug);
    const expected = new Set(
      modules(pkg)
        .filter(({ specifier, subpath, isScript }) => subpath && isScript && !internal.has(specifier))
        .map(({ subpath }) => path.join(dir, subpath, "page.mdx")),
    );

    for (const page of fs.existsSync(dir) ? pagesBelow(dir) : []) {
      if (page !== path.join(dir, "page.mdx")) {
        assert.ok(expected.has(page), `${path.relative(root, page)} documents no public module`);
      }
    }
  });
}

test("every package page belongs to a package", () => {
  const slugs = new Set(packages.map((pkg) => pkg.slug));

  for (const entry of fs.readdirSync(pagesDir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      assert.ok(slugs.has(entry.name), `no package for the pages in ${entry.name}/`);
    }
  }
});
