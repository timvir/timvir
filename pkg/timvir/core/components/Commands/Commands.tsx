"use client";

import * as stylex from "@stylexjs/stylex";
import * as React from "react";
import type { SearchProvider, SearchResultType } from "timvir/search";
import { typography } from "../../styles";
import { Palette } from "./internal";

/**
 * The underlying DOM element which is rendered by this component.
 */
const Root = "dialog";

export interface CommandsProps {
  open: boolean;
  onClose: () => void;

  provider: SearchProvider;

  /**
   * Icons and labels for result types, merged over the built-in ones.
   */
  types?: Record<string, SearchResultType>;
}

export function Commands(props: CommandsProps) {
  const { open, onClose, provider, types } = props;

  const ref = React.useRef<HTMLDialogElement>(null);

  React.useEffect(() => {
    const dialog = ref.current;
    if (!dialog) {
      return;
    }

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }

      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <Root
      ref={ref}
      aria-label="Search"
      onClose={onClose}
      onKeyDown={(ev) => {
        /*
         * Without preventDefault, Firefox also exits its full screen mode when Escape
         * closes the dialog.
         */
        if (ev.key === "Escape" && !ev.nativeEvent.isComposing) {
          ev.preventDefault();
          ev.currentTarget.close();
        }
      }}
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) {
          ev.currentTarget.close();
        }
      }}
      {...stylex.props(typography.base, styles.root)}
    >
      {open && <Palette provider={provider} types={types} onNavigate={() => ref.current?.close()} />}
    </Root>
  );
}

const appear = stylex.keyframes({
  from: {
    opacity: 0,
    transform: "scale(0.98)",
  },
});

const styles = stylex.create({
  root: {
    width: "calc(100vw - 32px)",
    maxWidth: 640,
    maxHeight: "min(560px, calc(100vh - 32px))",
    marginTop: "12vh",
    marginBottom: "auto",
    padding: 0,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--timvir-border-color)",
    borderRadius: 12,
    backgroundColor: "var(--timvir-background-color)",
    color: "var(--timvir-text-color)",
    boxShadow: "0 16px 48px color-mix(in srgb, var(--timvir-text-color) 24%, transparent)",
    overflow: "hidden",
    animationName: appear,
    animationDuration: "120ms",
    animationTimingFunction: "ease-out",

    "::backdrop": {
      backgroundColor: "color-mix(in srgb, var(--timvir-text-color) 24%, transparent)",
    },
  },
});
