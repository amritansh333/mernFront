import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  Fullscreen,
  PanelLeftClose,
  PanelLeftOpen,
  Printer,
  Search,
  Share2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  GlobalWorkerOptions,
  getDocument,
  TextLayer,
  type PDFDocumentProxy,
  type RenderTask,
} from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

import {
  downloadAuthorizedBrochure,
  checkBrochureSession,
  getAuthorizedBrochureViewUrl,
  trackAuthorizedBrochureView,
  downloadAuthorizedResourceBrochure,
  getAuthorizedResourceBrochureViewUrl,
  trackAuthorizedResourceBrochureView,
} from "@/lib/brochureApi";

GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfViewerOverlayProps {
  productName: string;
  productSlug: string;
  publicLandingUrl?: string;
  onClose: () => void;
  onUnauthorized: () => void;
  brochureSlug?: string;
}

interface SearchMatch {
  pageNumber: number;
  text: string;
}

function PdfCanvas({
  pdf,
  pageNumber,
  scale,
  isThumbnail,
  active,
  onVisible,
}: {
  pdf: PDFDocumentProxy;
  pageNumber: number;
  scale: number;
  isThumbnail?: boolean;
  active?: boolean;
  onVisible?: (pageNumber: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const textLayerRef = useRef<HTMLDivElement | null>(null);
  const renderTaskRef = useRef<RenderTask | null>(null);
  const textLayerTaskRef = useRef<TextLayer | null>(null);
  const [height, setHeight] = useState(0);
  const [visible, setVisible] = useState(isThumbnail || false);

  useEffect(() => {
    if (isThumbnail) {
      setVisible(true);
      return;
    }

    const element = hostRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          onVisible?.(pageNumber);
        }
      },
      { rootMargin: "700px 0px" },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [isThumbnail, pageNumber, onVisible]);

  useEffect(() => {
    if (!visible) return;

    let cancelled = false;

    void pdf.getPage(pageNumber).then(async (page) => {
      if (cancelled) return;

      const baseViewport = page.getViewport({ scale: 1 });
      setHeight(baseViewport.height * scale);

      const viewport = page.getViewport({ scale });
      const canvas = canvasRef.current;

      if (!canvas) return;

      const context = canvas.getContext("2d");
      if (!context) return;
      const textLayerContainer = textLayerRef.current;

      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(viewport.width * pixelRatio);
      canvas.height = Math.floor(viewport.height * pixelRatio);

      canvas.style.width = `${Math.floor(viewport.width)}px`;
      canvas.style.height = `${Math.floor(viewport.height)}px`;

      renderTaskRef.current?.cancel();

      const task = page.render({
        canvasContext: context,
        viewport,
        transform:
          pixelRatio === 1 ? undefined : [pixelRatio, 0, 0, pixelRatio, 0, 0],
      });

      renderTaskRef.current = task;

      await task.promise.catch(() => undefined);

      if (!cancelled && textLayerContainer) {
        textLayerTaskRef.current?.cancel();
        textLayerContainer.replaceChildren();
        textLayerContainer.style.width = `${Math.floor(viewport.width)}px`;
        textLayerContainer.style.height = `${Math.floor(viewport.height)}px`;

        const textContent = await page.getTextContent();
        if (cancelled) return;

        const textLayer = new TextLayer({
          textContentSource: textContent,
          container: textLayerContainer,
          viewport,
        });
        textLayerTaskRef.current = textLayer;
        await textLayer.render();
      }
    });

    return () => {
      cancelled = true;
      renderTaskRef.current?.cancel();
      textLayerTaskRef.current?.cancel();
    };
  }, [pdf, pageNumber, scale, visible]);

  if (isThumbnail) {
    return (
      <canvas
        ref={canvasRef}
        className={`mx-auto block max-w-full ${
          active ? "ring-2 ring-[#279ECE]" : "ring-1 ring-[#D6E2EA]"
        }`}
      />
    );
  }

  return (
    <div
      ref={hostRef}
      data-page-number={pageNumber}
      className="relative mx-auto mb-4 bg-white shadow-[0_8px_28px_rgba(15,42,61,0.16)]"
      style={{
        width: "max-content",
        minHeight: height || 300,
      }}
    >
      <canvas ref={canvasRef} className="pointer-events-none block" />
      {!isThumbnail && <div ref={textLayerRef} className="textLayer" />}
    </div>
  );
}

export default function PdfViewerOverlay({
  productName,
  productSlug,
  publicLandingUrl,
  onClose,
  onUnauthorized,
  brochureSlug,
}: PdfViewerOverlayProps) {
  const viewerRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  const [scale, setScale] = useState(1);

  const [sidebarOpen, setSidebarOpen] = useState(() => {
    if (typeof window === "undefined") return true;

    if (window.matchMedia("(max-width: 767px)").matches) {
      return false;
    }

    const saved = window.sessionStorage.getItem("brochure-thumbnail-sidebar");

    return saved !== "false";
  });

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searchMatches, setSearchMatches] = useState<SearchMatch[]>([]);
  const [matchIndex, setMatchIndex] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isMobile, setIsMobile] = useState(false);
  const [printing, setPrinting] = useState(false);

  const viewerEventIdRef = useRef(
    typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
  );

  // Detect phone-sized screens.
  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");

    const update = () => {
      setIsMobile(media.matches);

      if (media.matches) {
        setSidebarOpen(false);
      }
    };

    update();

    media.addEventListener("change", update);

    return () => media.removeEventListener("change", update);
  }, []);

  // Persist desktop/tablet sidebar preference.
  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
      return;
    }

    window.sessionStorage.setItem(
      "brochure-thumbnail-sidebar",
      sidebarOpen ? "true" : "false",
    );
  }, [sidebarOpen, isMobile]);

  // Load the authorized PDF progressively using PDF.js range requests.
  useEffect(() => {
    let cancelled = false;

    let task: ReturnType<typeof getDocument> | null = null;

    setLoading(true);
    setError(null);
    setPdf(null);
    setPageCount(0);
    setCurrentPage(1);

    const loadPdf = async () => {
      try {
        const hasSession = await checkBrochureSession();

        if (cancelled) return;

        if (!hasSession) {
          setError(
            "Your brochure access session has expired. Please verify your details again.",
          );
          setLoading(false);
          return;
        }

        task = getDocument({
          url: brochureSlug
            ? getAuthorizedResourceBrochureViewUrl(brochureSlug)
            : getAuthorizedBrochureViewUrl(productSlug),

          // Send the existing HttpOnly authentication cookie.
          withCredentials: true,

          // Allow PDF.js to request the PDF in byte ranges.
          rangeChunkSize: 65536,
          disableRange: false,

          // Stream data progressively rather than prefetching
          // the entire document before displaying the first page.
          disableStream: false,
          disableAutoFetch: false,

          isEvalSupported: false,
        });

        const document = await task.promise;

        if (cancelled) {
          await document.destroy();
          return;
        }

        setPdf(document);
        setPageCount(document.numPages);
        setLoading(false);

        // Preserve existing view-event tracking.
        const trackPromise = brochureSlug
          ? trackAuthorizedResourceBrochureView(
              brochureSlug,
              viewerEventIdRef.current,
            )
          : trackAuthorizedBrochureView(productSlug, viewerEventIdRef.current);
        void trackPromise.catch((trackingError) => {
          if (
            trackingError instanceof Error &&
            trackingError.message.includes("expired")
          ) {
            onUnauthorized();
          } else {
            console.error("Unable to record brochure view", trackingError);
          }
        });
      } catch (loadError) {
        if (cancelled) return;

        console.error("Brochure PDF loading failed", loadError);

        const errorName = (loadError as { name?: string })?.name;

        const errorMessage = (loadError as { message?: string })?.message || "";

        if (
          errorName === "MissingPDFException" ||
          (errorName === "ResponseException" && errorMessage.includes("404"))
        ) {
          setError("The brochure is not available.");
        } else if (errorName === "InvalidPDFException") {
          setError("The brochure file could not be opened.");
        } else if (errorName === "AbortException") {
          setError("Brochure loading was interrupted. Please try again.");
        } else {
          setError("Unable to open this brochure.");
        }

        setLoading(false);
      }
    };

    void loadPdf();

    return () => {
      cancelled = true;

      if (task) {
        void task.destroy();
      }
    };
  }, [productSlug, brochureSlug, onUnauthorized]);

  // Calculate fit-width and fit-page zoom.
  const calculateFitScales = useCallback(async () => {
    if (!pdf || !scrollRef.current) return;

    const container = scrollRef.current;

    const width = container.clientWidth;
    const height = container.clientHeight;

    if (!width || !height) return;

    const page = await pdf.getPage(1);
    const viewport = page.getViewport({ scale: 1 });

    const horizontalPadding = isMobile ? 16 : 32;
    const verticalPadding = isMobile ? 16 : 32;

    const availableWidth = Math.max(100, width - horizontalPadding);

    const availableHeight = Math.max(100, height - verticalPadding);

    const widthScale = Math.min(
      3,
      Math.max(0.1, availableWidth / viewport.width),
    );

    const heightScale = Math.min(
      3,
      Math.max(0.1, availableHeight / viewport.height),
    );

    if (isMobile) {
      setScale(Math.min(widthScale, heightScale));
    }
  }, [pdf, isMobile]);

  useEffect(() => {
    if (!pdf) return;

    void calculateFitScales();

    const observer = new ResizeObserver(() => {
      void calculateFitScales();
    });

    if (scrollRef.current) {
      observer.observe(scrollRef.current);
    }

    return () => observer.disconnect();
  }, [pdf, calculateFitScales]);

  const goToPage = useCallback(
    (pageNumber: number) => {
      const next = Math.max(1, Math.min(pageCount, pageNumber));

      setCurrentPage(next);

      const element = scrollRef.current?.querySelector(
        `[data-page-number="${next}"]`,
      );

      element?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    },
    [pageCount],
  );

  // Update active page when scrolling.
  useEffect(() => {
    const container = scrollRef.current;

    if (!container || !pdf) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        const pageNumber = Number(
          visibleEntries[0]?.target.getAttribute("data-page-number"),
        );

        if (pageNumber) {
          setCurrentPage(pageNumber);
        }
      },
      {
        root: container,
        threshold: [0.1, 0.25, 0.5, 0.75],
      },
    );

    container
      .querySelectorAll("[data-page-number]")
      .forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [pdf, scale, sidebarOpen]);

  const handleDownload = async () => {
    try {
      setError(null);

      if (brochureSlug) {
        await downloadAuthorizedResourceBrochure(
          brochureSlug,
          `${brochureSlug}-brochure.pdf`,
        );
      } else {
        await downloadAuthorizedBrochure(
          productSlug,
          `${productSlug}-brochure.pdf`,
        );
      }
    } catch (downloadError) {
      if (
        downloadError instanceof Error &&
        downloadError.message.includes("expired")
      ) {
        onUnauthorized();
      } else {
        setError(
          downloadError instanceof Error
            ? downloadError.message
            : "Unable to download the brochure.",
        );
      }
    }
  };

  // Reliable printing using the already-loaded authenticated PDF.js document.
  const handlePrint = async () => {
    if (!pdf || printing) return;

    const printWindow = window.open("", "_blank", "width=1000,height=800");

    if (!printWindow) {
      setError(
        "Your browser blocked the print window. Please allow pop-ups and try again.",
      );
      return;
    }

    setPrinting(true);
    setError(null);

    try {
      const images: string[] = [];

      // Render each PDF page sequentially to avoid excessive memory usage.
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
        const page = await pdf.getPage(pageNumber);

        const viewport = page.getViewport({
          scale: 1.5,
        });

        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");

        if (!context) {
          throw new Error("Unable to prepare PDF pages for printing.");
        }

        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);

        const renderTask = page.render({
          canvasContext: context,
          viewport,
        });

        await renderTask.promise;

        images.push(canvas.toDataURL("image/jpeg", 0.92));

        // Release page canvas memory before processing the next page.
        canvas.width = 0;
        canvas.height = 0;
      }

      const escapedTitle = productName
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

      printWindow.document.open();

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>${escapedTitle} - Brochure</title>

            <style>
              * {
                box-sizing: border-box;
              }

              html, body {
                margin: 0;
                padding: 0;
                background: #ffffff;
              }

              body {
                font-family: Arial, sans-serif;
              }

              .print-page {
                width: 100%;
                min-height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
                page-break-after: always;
                break-after: page;
              }

              .print-page:last-child {
                page-break-after: auto;
                break-after: auto;
              }

              .print-page img {
                display: block;
                width: 100%;
                height: auto;
                max-height: 100vh;
                object-fit: contain;
              }

              @page {
                size: auto;
                margin: 8mm;
              }

              @media print {
                .print-page {
                  min-height: 0;
                  height: 100vh;
                  overflow: hidden;
                }

                .print-page img {
                  max-height: 100%;
                }
              }
            </style>
          </head>

          <body>
            ${images
              .map(
                (src) => `
                  <section class="print-page">
                    <img src="${src}" alt="Brochure page" />
                  </section>
                `,
              )
              .join("")}
          </body>
        </html>
      `);

      printWindow.document.close();

      const printImages = Array.from(printWindow.document.images);

      await Promise.all(
        printImages.map((image) => {
          if (image.complete) {
            return Promise.resolve();
          }

          return new Promise<void>((resolve) => {
            image.onload = () => resolve();
            image.onerror = () => resolve();
          });
        }),
      );

      await new Promise<void>((resolve) => {
        printWindow.requestAnimationFrame(() => {
          printWindow.requestAnimationFrame(() => resolve());
        });
      });

      printWindow.focus();

      printWindow.onafterprint = () => {
        printWindow.close();
      };

      printWindow.print();
    } catch (printError) {
      printWindow.close();

      setError(
        printError instanceof Error
          ? printError.message
          : "Unable to print the brochure.",
      );
    } finally {
      setPrinting(false);
    }
  };

  const handleShare = async () => {
    const url = publicLandingUrl || window.location.href;
    const title = `${productName} Brochure`;

    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
      }
    } catch {
      // User cancelled or native sharing was unavailable.
    }
  };

  const runSearch = async (query: string) => {
    const normalized = query.trim().toLowerCase();

    setSearchText(query);

    if (!pdf || !normalized) {
      setSearchMatches([]);
      setMatchIndex(0);
      return;
    }

    const matches: SearchMatch[] = [];

    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const textContent = await page.getTextContent();

      const text = textContent.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ");

      if (text.toLowerCase().includes(normalized)) {
        matches.push({
          pageNumber,
          text,
        });
      }
    }

    setSearchMatches(matches);
    setMatchIndex(matches.length ? 0 : -1);

    if (matches.length) {
      goToPage(matches[0].pageNumber);
    }
  };

  const moveMatch = (direction: number) => {
    if (!searchMatches.length) return;

    const next =
      (matchIndex + direction + searchMatches.length) % searchMatches.length;

    setMatchIndex(next);
    goToPage(searchMatches[next].pageNumber);
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await viewerRef.current?.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      setError("Fullscreen is not supported by this browser.");
    }
  };

  const pageNumbers = useMemo(
    () => Array.from({ length: pageCount }, (_, index) => index + 1),
    [pageCount],
  );

  const zoomIn = () => {
    setScale((value) => Math.min(3, value + 0.15));
  };

  const zoomOut = () => {
    setScale((value) => Math.max(0.1, value - 0.15));
  };

  const zoomPercentage = Math.round(scale * 100);

  const pageControls = (
    <>
      <button
        type="button"
        onClick={() => goToPage(currentPage - 1)}
        className="viewer-icon"
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      <div className="flex h-9 shrink-0 items-center gap-1 px-1 text-xs">
        <input
          aria-label="Current page"
          type="number"
          min={1}
          max={pageCount || 1}
          value={currentPage}
          onChange={(event) => goToPage(Number(event.target.value))}
          className="h-8 w-11 border border-[#C7D9E6] text-center"
        />

        <span className="whitespace-nowrap">/ {pageCount || "-"}</span>
      </div>

      <button
        type="button"
        onClick={() => goToPage(currentPage + 1)}
        className="viewer-icon"
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </>
  );

  const zoomControls = (
    <>
      <button
        type="button"
        onClick={zoomOut}
        className="viewer-icon"
        aria-label="Zoom out"
      >
        <ZoomOut className="h-4 w-4" />
      </button>

      <span
        className="w-12 shrink-0 text-center text-xs font-semibold"
        aria-live="polite"
      >
        {zoomPercentage}%
      </span>

      <button
        type="button"
        onClick={zoomIn}
        className="viewer-icon"
        aria-label="Zoom in"
      >
        <ZoomIn className="h-4 w-4" />
      </button>
    </>
  );

  const documentActions = (
    <>
      <button
        type="button"
        onClick={() => setSearchOpen((open) => !open)}
        className="viewer-icon"
        aria-label="Search"
      >
        <Search className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={() => void handleDownload()}
        className="viewer-icon"
        aria-label="Download"
      >
        <Download className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={() => void handlePrint()}
        disabled={printing || !pdf}
        className="viewer-icon disabled:cursor-not-allowed disabled:opacity-50"
        aria-label="Print"
        title={printing ? "Preparing document..." : "Print"}
      >
        <Printer className="h-4 w-4" />
      </button>
    </>
  );

  return (
    <div
      ref={viewerRef}
      className="fixed inset-0 z-[70] flex flex-col overflow-hidden bg-[#EEF3F6] text-[#0F2A3D]"
      role="dialog"
      aria-modal="true"
      aria-label={`${productName} PDF viewer`}
    >
      {/* Sticky top toolbar */}
      <header className="relative z-40 grid h-14 min-h-14 shrink-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center border-b border-[#D7E3EA] bg-white px-2 sm:px-4">
        {/* Website logo - left */}
        <a
          href={publicLandingUrl || "/"}
          aria-label="Visit Polyrib website"
          title="Visit Polyrib website"
          className="flex shrink-0 items-center"
        >
          <img
            src="/polyrib-logo.png"
            alt="Polyrib"
            className="block h-auto w-[76px] object-contain sm:w-[90px] md:w-[105px]"
          />
        </a>

        {/* Desktop/tablet controls - horizontally centered */}
        {!isMobile && (
          <div className="flex min-w-0 items-center justify-center gap-1 overflow-x-auto">
            <button
              type="button"
              onClick={() => setSidebarOpen((open) => !open)}
              className="viewer-icon"
              title="Thumbnails"
              aria-label="Toggle thumbnails"
            >
              {sidebarOpen ? (
                <PanelLeftClose className="h-4 w-4" />
              ) : (
                <PanelLeftOpen className="h-4 w-4" />
              )}
            </button>

            {pageControls}
            {zoomControls}
            {documentActions}
          </div>
        )}

        {/* Brochure name - right */}
        <div className="min-w-0 max-w-[180px] justify-self-end text-right sm:max-w-[260px] lg:max-w-[320px]">
          <p className="truncate text-sm font-bold text-[#0F2A3D] sm:text-base">
            {productName}
          </p>
        </div>
      </header>

      {/* Mobile controls - separate row */}
      {isMobile && (
        <div className="viewer-mobile-toolbar">
          {pageControls}
          {zoomControls}
          {documentActions}
        </div>
      )}

      {/* Search panel */}
      {searchOpen && (
        <div className="absolute left-1/2 top-[7.5rem] z-50 flex w-[calc(100%-1rem)] max-w-md -translate-x-1/2 items-center gap-2 border border-[#C7D9E6] bg-white p-2 shadow-xl">
          <Search className="ml-1 h-4 w-4 shrink-0 text-[#5C7696]" />

          <input
            value={searchText}
            onChange={(event) => void runSearch(event.target.value)}
            placeholder="Search in document"
            className="h-9 min-w-0 flex-1 px-2 text-sm outline-none"
          />

          <span className="whitespace-nowrap text-xs">
            {searchMatches.length
              ? `${matchIndex + 1}/${searchMatches.length}`
              : searchText
                ? "0"
                : ""}
          </span>

          <button
            type="button"
            onClick={() => moveMatch(-1)}
            className="viewer-icon"
            aria-label="Previous match"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => moveMatch(1)}
            className="viewer-icon"
            aria-label="Next match"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="viewer-icon"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main viewer area */}
      <div className="flex min-h-0 flex-1">
        {/* Desktop/tablet thumbnail sidebar only */}
        {!isMobile && sidebarOpen && pdf && (
          <aside className="w-44 shrink-0 overflow-y-auto border-r border-[#D7E3EA] bg-white p-3">
            {pageNumbers.map((pageNumber) => (
              <button
                key={pageNumber}
                type="button"
                onClick={() => goToPage(pageNumber)}
                className="mb-3 block w-full p-1"
                aria-label={`Go to page ${pageNumber}`}
              >
                <PdfCanvas
                  pdf={pdf}
                  pageNumber={pageNumber}
                  scale={0.18}
                  isThumbnail
                  active={currentPage === pageNumber}
                />

                <span className="mt-1 block text-xs text-[#5C7696]">
                  {pageNumber}
                </span>
              </button>
            ))}
          </aside>
        )}

        <main
          ref={scrollRef}
          className={`relative min-w-0 flex-1 overflow-y-auto overflow-x-auto px-2 py-4 sm:px-4 ${
            isMobile ? "viewer-mobile-document" : ""
          }`}
        >
          {loading && (
            <div className="absolute inset-0 z-30 grid place-items-center bg-[#EEF3F6]">
              <div className="flex flex-col items-center justify-center px-5 text-center">
                {/* Continuously rotating loader */}
                <div className="brochure-loader mb-6">
                  <div className="brochure-loader-ring" />
                  <div className="brochure-loader-center" />
                </div>

                <p className="text-sm font-semibold tracking-wide text-[#276A96] sm:text-base">
                  Loading {productName} Brochure...
                </p>

                <p className="mt-2 text-xs text-[#8296A5]">
                  Please wait while we prepare your document.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="mx-auto mt-20 max-w-md border border-red-200 bg-white p-6 text-center">
              <p className="text-sm font-semibold text-red-700">{error}</p>

              {(error.includes("expired") ||
                error.includes("authorization")) && (
                <button
                  type="button"
                  onClick={onUnauthorized}
                  className="mt-4 border border-[#279ECE] px-4 py-2 text-sm font-semibold text-[#276A96]"
                >
                  Renew access
                </button>
              )}
            </div>
          )}

          {pdf &&
            pageNumbers.map((pageNumber) => (
              <PdfCanvas
                key={pageNumber}
                pdf={pdf}
                pageNumber={pageNumber}
                scale={scale}
              />
            ))}
        </main>
      </div>
    </div>
  );
}
