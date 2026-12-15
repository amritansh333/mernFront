import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import {
  applySeoMetadata,
  getFallbackMetadata,
  normalizeMetadataPath,
  resolveSeoMetadata,
} from "@/lib/seoMetadata";

export default function SeoMetadataManager() {
  const location = useLocation();
  const requestSequence = useRef(0);
  const activeController = useRef<AbortController | null>(null);

  useEffect(() => {
    const path = normalizeMetadataPath(location.pathname);
    const sequence = ++requestSequence.current;

    activeController.current?.abort();
    const controller = new AbortController();
    activeController.current = controller;

    applySeoMetadata(getFallbackMetadata(path));

    void resolveSeoMetadata(path, controller.signal)
      .then((metadata) => {
        if (sequence === requestSequence.current) {
          applySeoMetadata(metadata);
        }
      })
      .catch((error: unknown) => {
        if (
          sequence === requestSequence.current &&
          !(error instanceof DOMException && error.name === "AbortError")
        ) {
          applySeoMetadata(getFallbackMetadata(path));
        }
      });

    return () => {
      controller.abort();
    };
  }, [location.pathname]);

  useEffect(
    () => () => {
      requestSequence.current += 1;
      activeController.current?.abort();
    },
    [],
  );

  return null;
}
