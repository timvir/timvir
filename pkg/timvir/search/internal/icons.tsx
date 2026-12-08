import type * as React from "react";
import * as Icons from "../../icons";

/**
 * The icons of the document types in the search index.
 */
export const icons: Record<string, React.ReactNode> = {
  page: <Icons.FileText role="img" aria-label="Page" width={16} height={16} />,
  heading: <Icons.Hash role="img" aria-label="Heading" width={16} height={16} />,
  code: <Icons.Code role="img" aria-label="Code" width={16} height={16} />,
  exhibit: <Icons.Image role="img" aria-label="Exhibit" width={16} height={16} />,
  viewport: <Icons.Monitor role="img" aria-label="Viewport" width={16} height={16} />,
};
