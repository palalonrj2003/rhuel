import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Heart,
  LockKeyhole,
  Menu,
  Minus,
  PackageCheck,
  Plus,
  Search,
  ShoppingBag,
  Truck,
  UserRound,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import campaignAsset from "@/assets/campaign.webp";
import graphicAsset from "@/assets/graphic.webp";
import heroAsset from "@/assets/hero-cutout.webp";
import heroAltAsset from "@/assets/hero-cutout-alt.png";
import kidsAsset from "@/assets/kids.webp";
import menAsset from "@/assets/men.webp";
import teeAsset from "@/assets/tee.webp";
import whiteAsset from "@/assets/white.webp";
import womenAsset from "@/assets/women.webp";

type Product = {
  id: string;
  name: string;
  fit: string;
  color: string;
  image: string;
  category: string;
};

type BagItem = { product: Product; quantity: number };
type Overlay = "cart" | "wishlist" | null;
type Modal = "search" | "login" | null;
type LoaderPhase = "loading" | "done";

const products: Product[] = [
  {
    id: "overshirt",
    name: "Essential Overshirt",
    fit: "Relaxed fit",
    color: "Black",
    image: menAsset,
    category: "Men",
  },
  {
    id: "graphic-tee",
    name: "Washed Graphic Tee",
    fit: "Oversized fit",
    color: "Washed gray",
    image: graphicAsset,
    category: "Men",
  },
  {
    id: "cotton-tee",
    name: "Everyday Cotton Tee",
    fit: "Regular fit",
    color: "Charcoal",
    image: teeAsset,
    category: "Men",
  },
  {
    id: "sweatshirt",
    name: "Relaxed Sweatshirt",
    fit: "Relaxed fit",
    color: "Off-white",
    image: whiteAsset,
    category: "Men",
  },
];

const categories = [
  {
    id: "men",
    name: "MEN",
    description: "Elevated everyday essentials.",
    action: "SHOP MEN",
    image: menAsset,
    alt: "Model in a dark overshirt",
  },
  {
    id: "women",
    name: "WOMEN",
    description: "Effortless style for every you.",
    action: "SHOP WOMEN",
    image: womenAsset,
    alt: "Model in a relaxed light shirt",
  },
  {
    id: "kids",
    name: "KIDS",
    description: "Comfort meets cool everyday.",
    action: "SHOP KIDS",
    image: kidsAsset,
    alt: "Young model in a color-block sweater",
  },
];

const waitForPagePreload = (timeoutMs = 2500) => {
  const windowLoad =
    document.readyState === "complete"
      ? Promise.resolve()
      : new Promise<void>((resolve) => {
        window.addEventListener("load", () => resolve(), { once: true });
      });

  const fontsReady = document.fonts?.ready?.catch(() => undefined) ?? Promise.resolve();

  const heroImage = document.querySelector<HTMLImageElement>(".hero-model");
  const heroImageReady =
    heroImage && !heroImage.complete
      ? new Promise<void>((resolve) => {
        heroImage.addEventListener("load", () => resolve(), { once: true });
        heroImage.addEventListener("error", () => resolve(), { once: true });
      }).then(() => heroImage.decode?.().catch(() => undefined))
      : heroImage?.decode?.().catch(() => undefined) ?? Promise.resolve();

  const timeout = new Promise<void>((resolve) => {
    window.setTimeout(resolve, timeoutMs);
  });

  return Promise.race([Promise.all([windowLoad, fontsReady, heroImageReady]).then(() => undefined), timeout]);
};

export function RhuelStorefront() {
  const [loaderPhase, setLoaderPhase] = useState<LoaderPhase>("loading");
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [modal, setModal] = useState<Modal>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [bagItems, setBagItems] = useState<BagItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMessage, setAccountMessage] = useState("");
  const [selectedSize, setSelectedSize] = useState<"S" | "M" | "L" | "XL">("M");
  const [lookHovered, setLookHovered] = useState(false);
  const [lookLocked, setLookLocked] = useState(false);

  const heroStageRef = useRef<HTMLDivElement>(null);
  const gsapRef = useRef<typeof import("gsap").gsap | null>(null);
  const spotlightStateRef = useRef({ x: 0, y: 0, size: 0 });

  const cartCount = bagItems.reduce((count, item) => count + item.quantity, 0);
  const savedProducts = products.filter((product) => savedIds.includes(product.id));
  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return products;
    return products.filter((product) =>
      `${product.name} ${product.fit} ${product.color} ${product.category}`
        .toLowerCase()
        .includes(query),
    );
  }, [searchQuery]);

  useEffect(() => {
    let active = true;
    let cleanupMotion: (() => void) | null = null;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLoaderPhase("done");
      return;
    }

    const fallbackTimer = window.setTimeout(() => {
      if (active) setLoaderPhase("done");
    }, 5500);

    const preloadReady = waitForPagePreload(2500);

    Promise.all([import("gsap"), import("gsap/ScrollTrigger"), import("lenis")])
      .then(async ([gsapModule, scrollTriggerModule, lenisModule]) => {
        if (!active) return;

        const gsap = gsapModule.gsap;
        gsapRef.current = gsap;
        const ScrollTrigger = scrollTriggerModule.ScrollTrigger;
        const Lenis = lenisModule.default;
        gsap.registerPlugin(ScrollTrigger);

        const lenis = new Lenis({ anchors: true, smoothWheel: true, lerp: 0.09 });
        lenis.stop();
        lenis.on("scroll", ScrollTrigger.update);
        const ticker = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(ticker);
        gsap.ticker.lagSmoothing(0);

        const animationContext = gsap.context(() => {
          gsap.set(".rhu-hero", {
            scale: 0.94,
            transformOrigin: "50% 48%",
            "--hero-shadow-opacity": 0,
          });
          gsap.set(".nav-categories a, .nav-utilities .nav-utility", {
            autoAlpha: 0,
            y: 14,
          });
          gsap.set(".rhu-wordmark", {
            autoAlpha: 0,
            y: 14,
            clipPath: "inset(100% 0% 0% 0%)",
          });
          gsap.set(".hero-wordmark", {
            yPercent: -50,
            autoAlpha: 1,
            scale: 1,
          });
          gsap.set(".hero-model-stage", {
            xPercent: -50,
            x: -48,
            y: 14,
            autoAlpha: 0,
            scale: 0.98,
          });
          gsap.set(".hero-line-inner", {
            yPercent: 115,
            skewY: 3,
          });
          gsap.set(".hero-shop-button, .hero-actions .underlined-link", {
            clipPath: "inset(0% 100% 0% 0%)",
            autoAlpha: 0,
          });
          gsap.set(".short-rule", { scaleX: 0 });
          gsap.set(".hero-index", { autoAlpha: 0, x: 10 });

          // Category section lookbook curtain reveal
          gsap
            .timeline({
              scrollTrigger: { trigger: ".category-section", start: "top 84%", once: true },
            })
            .from(".category-heading .section-kicker", {
              autoAlpha: 0,
              x: -12,
              duration: 0.6,
              ease: "power3.out",
            })
            .from(
              ".category-heading h2",
              {
                clipPath: "inset(100% 0% 0% 0%)",
                y: 18,
                autoAlpha: 0,
                duration: 0.85,
                ease: "power4.out",
              },
              "<0.08",
            )
            .fromTo(
              ".category-image-link",
              { clipPath: "inset(100% 0% 0% 0%)" },
              {
                clipPath: "inset(0% 0% 0% 0%)",
                duration: 1.0,
                stagger: 0.14,
                ease: "power4.inOut",
              },
              "-=0.55",
            )
            .fromTo(
              ".category-image-link img",
              { scale: 1.15 },
              {
                scale: 1,
                duration: 1.2,
                stagger: 0.14,
                ease: "power3.out",
                clearProps: "transform",
              },
              "<",
            )
            .from(
              ".category-copy",
              {
                y: 20,
                autoAlpha: 0,
                duration: 0.75,
                stagger: 0.14,
                ease: "power3.out",
              },
              "<0.25",
            );

          // Campaign panel editorial reveal + scrub parallax
          gsap
            .timeline({
              scrollTrigger: { trigger: ".campaign-panel", start: "top 82%", once: true },
            })
            .from(".campaign-copy .section-kicker", {
              autoAlpha: 0,
              x: -12,
              duration: 0.6,
              ease: "power3.out",
            })
            .fromTo(
              ".campaign-copy .hero-line-inner",
              { yPercent: 115, skewY: 3 },
              {
                yPercent: 0,
                skewY: 0,
                duration: 0.95,
                stagger: 0.1,
                ease: "power4.out",
              },
              "<0.08",
            )
            .from(
              ".campaign-description",
              {
                autoAlpha: 0,
                y: 16,
                duration: 0.75,
                ease: "power3.out",
              },
              "-=0.55",
            )
            .fromTo(
              ".campaign-button",
              { clipPath: "inset(0% 100% 0% 0%)", autoAlpha: 0 },
              {
                clipPath: "inset(0% 0% 0% 0%)",
                autoAlpha: 1,
                duration: 0.85,
                ease: "power4.inOut",
              },
              "-=0.45",
            )
            .from(
              ".campaign-caption",
              {
                autoAlpha: 0,
                x: 16,
                duration: 0.7,
                ease: "power3.out",
              },
              "-=0.5",
            );

          gsap.fromTo(
            ".campaign-photo",
            { yPercent: 5, scale: 1.06 },
            {
              yPercent: -5,
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: ".campaign-panel",
                start: "top bottom",
                end: "bottom top",
                scrub: 0.8,
              },
            },
          );

          // Service benefits 4-column cascade
          gsap
            .timeline({
              scrollTrigger: { trigger: ".service-grid", start: "top 86%", once: true },
            })
            .from(".service-item", {
              autoAlpha: 0,
              y: 24,
              duration: 0.75,
              stagger: 0.09,
              ease: "power3.out",
            })
            .from(
              ".service-item > svg",
              {
                scale: 0.75,
                rotate: -6,
                duration: 0.65,
                stagger: 0.09,
                ease: "back.out(1.4)",
              },
              "<0.05",
            );

          // Products grid lookbook reveal
          gsap
            .timeline({
              scrollTrigger: { trigger: ".products-section", start: "top 84%", once: true },
            })
            .from(".products-heading-row .section-kicker", {
              autoAlpha: 0,
              x: -12,
              duration: 0.6,
              ease: "power3.out",
            })
            .from(
              ".products-heading-row h2",
              {
                clipPath: "inset(100% 0% 0% 0%)",
                y: 18,
                autoAlpha: 0,
                duration: 0.85,
                ease: "power4.out",
              },
              "<0.08",
            )
            .fromTo(
              ".products-view-all",
              { clipPath: "inset(0% 100% 0% 0%)", autoAlpha: 0 },
              {
                clipPath: "inset(0% 0% 0% 0%)",
                autoAlpha: 1,
                duration: 0.7,
                ease: "power3.out",
              },
              "<0.15",
            )
            .fromTo(
              ".product-visual",
              { clipPath: "inset(100% 0% 0% 0%)" },
              {
                clipPath: "inset(0% 0% 0% 0%)",
                duration: 1.0,
                stagger: 0.12,
                ease: "power4.inOut",
              },
              "-=0.45",
            )
            .fromTo(
              ".product-image-button img",
              { scale: 1.12 },
              {
                scale: 1,
                duration: 1.2,
                stagger: 0.12,
                ease: "power3.out",
                clearProps: "transform",
              },
              "<",
            )
            .from(
              ".product-number, .product-badge",
              {
                autoAlpha: 0,
                y: 6,
                duration: 0.5,
                stagger: 0.06,
                ease: "power2.out",
              },
              "-=0.65",
            )
            .from(
              ".product-name-button, .product-details",
              {
                autoAlpha: 0,
                y: 14,
                duration: 0.65,
                stagger: 0.06,
                ease: "power3.out",
              },
              "<0.05",
            );

          // Footer editorial sign-off
          gsap
            .timeline({
              scrollTrigger: { trigger: ".rhu-footer", start: "top 90%", once: true },
            })
            .fromTo(
              ".footer-wordmark",
              { clipPath: "inset(100% 0% 0% 0%)", y: 16, autoAlpha: 0 },
              {
                clipPath: "inset(0% 0% 0% 0%)",
                y: 0,
                autoAlpha: 1,
                duration: 0.85,
                ease: "expo.out",
              },
            )
            .from(
              ".footer-brand p, .footer-right p",
              {
                autoAlpha: 0,
                y: 12,
                duration: 0.65,
                stagger: 0.08,
                ease: "power3.out",
              },
              "-=0.5",
            )
            .from(
              ".footer-links a",
              {
                autoAlpha: 0,
                y: 12,
                duration: 0.6,
                stagger: 0.05,
                ease: "power3.out",
              },
              "-=0.55",
            )
            .from(
              ".footer-bottom",
              {
                autoAlpha: 0,
                duration: 0.6,
                ease: "power2.out",
              },
              "-=0.35",
            );

          gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
            gsap.fromTo(
              element,
              { autoAlpha: 0, y: 28 },
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.8,
                ease: "power2.out",
                scrollTrigger: { trigger: element, start: "top 88%", once: true },
              },
            );
          });
        });

        cleanupMotion = () => {
          animationContext.revert();
          gsap.ticker.remove(ticker);
          lenis.destroy();
        };

        // 1. Start all-black, then tastefully reveal RHUEL
        await new Promise<void>((resolve) => {
          animationContext.add(() => {
            gsap
              .timeline({ onComplete: resolve })
              .fromTo(
                ".rhu-preloader__wordmark-group",
                {
                  autoAlpha: 0,
                  scale: 0.93,
                  y: 18,
                  clipPath: "inset(0% 0% 100% 0%)",
                  svgOrigin: "720 450",
                },
                {
                  autoAlpha: 1,
                  scale: 1,
                  y: 0,
                  clipPath: "inset(0% 0% 0% 0%)",
                  duration: 0.85,
                  delay: 0.18,
                  ease: "power3.out",
                },
              );
          });
        });

        // 2. Wait until page, fonts, and hero image are preloaded
        await preloadReady;
        if (!active) return;

        // 3. Measure the exact ink center of "U"'s left vertical stem and zoom centered like a doorway/tunnel
        const maskTextEl = document.querySelector<SVGTextElement>(".rhu-preloader__mask-text");
        let stemX = 682;
        let stemY = 442;
        if (maskTextEl && typeof maskTextEl.getExtentOfChar === "function") {
          const uBox = maskTextEl.getExtentOfChar(2);
          stemY = uBox.y + uBox.height * 0.42;
          stemX = uBox.x + uBox.width * 0.08;

          const canvas = document.createElement("canvas");
          canvas.width = 1440;
          canvas.height = 40;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.font = '700 132px "Bodoni Moda", "Georgia", serif';
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = "#000";
            if ("letterSpacing" in ctx) {
              (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "10.56px";
            }
            ctx.fillText("RHUEL", 720, 20);
            const row = ctx.getImageData(0, 20, 1440, 1).data;
            const scanStart = Math.max(0, Math.floor(uBox.x) - 10);
            const scanEnd = Math.min(1439, Math.ceil(uBox.x + uBox.width));
            let leftEdge = -1;
            let rightEdge = -1;
            for (let x = scanStart; x <= scanEnd; x++) {
              const alpha = row[x * 4 + 3] ?? 0;
              if (leftEdge === -1 && alpha > 128) {
                leftEdge = x;
              } else if (leftEdge !== -1 && alpha <= 128) {
                rightEdge = x - 1;
                break;
              }
            }
            if (leftEdge !== -1 && rightEdge > leftEdge) {
              stemX = (leftEdge + rightEdge) / 2 - 2;
            }
          }
        }
        const zoomOrigin = `${stemX} ${stemY}`;
        const centerOffsetX = 720 - stemX;
        const centerOffsetY = 450 - stemY;

        animationContext.add(() => {
          gsap
            .timeline({
              onComplete: () => {
                window.clearTimeout(fallbackTimer);
                if (active) setLoaderPhase("done");
                lenis.start();

                animationContext.add(() => {
                  gsap.to(".hero-wordmark", {
                    y: 90,
                    autoAlpha: 0.35,
                    ease: "none",
                    scrollTrigger: {
                      trigger: ".rhu-hero",
                      start: "top top",
                      end: "bottom top",
                      scrub: 0.6,
                    },
                  });

                  gsap.to(".hero-model-stage", {
                    y: -36,
                    scale: 1.03,
                    ease: "none",
                    scrollTrigger: {
                      trigger: ".rhu-hero",
                      start: "top top",
                      end: "bottom top",
                      scrub: 0.6,
                    },
                  });

                  gsap.to([".hero-statement", ".hero-collection"], {
                    y: -52,
                    ease: "none",
                    scrollTrigger: {
                      trigger: ".rhu-hero",
                      start: "top top",
                      end: "bottom top",
                      scrub: 0.6,
                    },
                  });
                });
              },
            })
            .to(".rhu-preloader__mask-text", {
              opacity: 1,
              duration: 0.3,
              ease: "power2.out",
            })
            .to(
              ".rhu-preloader__wordmark-group",
              { autoAlpha: 0, duration: 0.36, ease: "power2.out" },
              "<",
            )
            .to(
              [".rhu-preloader__wordmark-group", ".rhu-preloader__mask-group"],
              {
                scale: 14,
                x: centerOffsetX,
                y: centerOffsetY,
                duration: 1.05,
                ease: "power2.inOut",
                svgOrigin: zoomOrigin,
              },
              "<",
            )
            .to(
              ".rhu-hero",
              { scale: 1, duration: 1.05, ease: "power2.out" },
              "<",
            )
            .to(
              ".rhu-preloader",
              { autoAlpha: 0, duration: 0.45, ease: "power2.out" },
              "-=0.45",
            )
            .to(
              ".rhu-wordmark",
              {
                autoAlpha: 1,
                y: 0,
                clipPath: "inset(0% 0% 0% 0%)",
                duration: 0.8,
                ease: "expo.out",
              },
              "-=0.45",
            )
            .to(
              ".nav-categories a",
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.7,
                stagger: 0.055,
                ease: "power4.out",
              },
              "-=0.68",
            )
            .to(
              ".nav-utilities .nav-utility",
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.7,
                stagger: 0.05,
                ease: "power4.out",
              },
              "-=0.68",
            )
            .to(
              ".hero-model-stage",
              {
                xPercent: -50,
                x: 0,
                y: 0,
                autoAlpha: 1,
                scale: 1,
                duration: 1.15,
                ease: "power4.out",
              },
              "-=0.65",
            )
            .to(
              ".rhu-hero",
              {
                "--hero-shadow-opacity": 1,
                duration: 0.8,
                ease: "power2.out",
              },
              "-=0.9",
            )
            .to(
              ".hero-statement .hero-line-inner",
              {
                yPercent: 0,
                skewY: 0,
                duration: 0.95,
                stagger: 0.08,
                ease: "power4.out",
              },
              "-=0.95",
            )
            .to(
              ".hero-collection .hero-line-inner",
              {
                yPercent: 0,
                skewY: 0,
                duration: 0.95,
                stagger: 0.08,
                ease: "power4.out",
              },
              "-=0.82",
            )
            .to(
              ".short-rule",
              {
                scaleX: 1,
                duration: 0.7,
                stagger: 0.12,
                ease: "expo.out",
              },
              "-=0.65",
            )
            .to(
              ".hero-shop-button",
              {
                clipPath: "inset(0% 0% 0% 0%)",
                autoAlpha: 1,
                duration: 0.85,
                ease: "power4.inOut",
              },
              "-=0.75",
            )
            .to(
              ".hero-actions .underlined-link",
              {
                clipPath: "inset(0% 0% 0% 0%)",
                autoAlpha: 1,
                duration: 0.75,
                ease: "power3.out",
              },
              "-=0.55",
            )
            .to(
              ".hero-index",
              {
                autoAlpha: 1,
                x: 0,
                duration: 0.5,
                ease: "power2.out",
              },
              "-=0.6",
            );
        });
      })
      .catch(() => {
        if (active) setLoaderPhase("done");
      });

    return () => {
      active = false;
      window.clearTimeout(fallbackTimer);
      cleanupMotion?.();
    };
  }, []);

  useEffect(() => {
    if (!overlay && !modal && !selectedProduct) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOverlay(null);
        setModal(null);
        setSelectedProduct(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [overlay, modal, selectedProduct]);

  const toggleSaved = (productId: string) => {
    setSavedIds((current) =>
      current.includes(productId)
        ? current.filter((savedId) => savedId !== productId)
        : [...current, productId],
    );
  };

  const addToBag = (product: Product) => {
    setBagItems((current) => {
      const existing = current.find((item) => item.product.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...current, { product, quantity: 1 }];
    });
    setSelectedProduct(null);
    setOverlay("cart");
  };

  const changeQuantity = (productId: string, change: number) => {
    setBagItems((current) =>
      current
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + change }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const openSearch = (query = "") => {
    setSearchQuery(query);
    setMobileMenuOpen(false);
    setModal("search");
  };

  const closeInteractions = () => {
    setOverlay(null);
    setModal(null);
    setSelectedProduct(null);
  };

  return (
    <div className="rhu-site">
      {loaderPhase !== "done" && (
        <div className="rhu-preloader" aria-hidden="true">
          <svg
            className="rhu-preloader__svg"
            viewBox="0 0 1440 900"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <mask id="rhu-letter-portal-mask">
                <rect width="1440" height="900" fill="white" />
                <g className="rhu-preloader__mask-group">
                  <text
                    x="720"
                    y="450"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="black"
                    className="rhu-preloader__text rhu-preloader__mask-text"
                  >
                    RHUEL
                  </text>
                </g>
              </mask>
            </defs>
            <rect
              width="1440"
              height="900"
              fill="var(--rhu-black)"
              mask="url(#rhu-letter-portal-mask)"
            />
            <g className="rhu-preloader__wordmark-group">
              <text
                x="720"
                y="450"
                textAnchor="middle"
                dominantBaseline="central"
                fill="var(--rhu-paper)"
                className="rhu-preloader__text"
              >
                RHUEL
              </text>
            </g>
          </svg>
        </div>
      )}

      <header className="rhu-header">
        <nav className="rhu-nav" aria-label="Main navigation">
          <div className={`nav-categories ${mobileMenuOpen ? "nav-categories--open" : ""}`}>
            <a className="intro-reveal" href="#men" onClick={() => setMobileMenuOpen(false)}>
              MEN
            </a>
            <a className="intro-reveal" href="#women" onClick={() => setMobileMenuOpen(false)}>
              WOMEN
            </a>
            <a className="intro-reveal" href="#kids" onClick={() => setMobileMenuOpen(false)}>
              KIDS
            </a>
            <a className="intro-reveal" href="#best-of-rhuel" onClick={() => setMobileMenuOpen(false)}>
              BEAUTY
            </a>
          </div>

          <a className="rhu-wordmark intro-reveal" href="#top" aria-label="RHuel home">
            RHUEL
          </a>

          <div className="nav-utilities">
            <Button
              variant="ghost"
              className="nav-utility intro-reveal"
              onClick={() => openSearch()}
              aria-label="Search"
            >
              <Search aria-hidden="true" />
              <span>SEARCH</span>
            </Button>
            <Button
              variant="ghost"
              className="nav-utility intro-reveal"
              onClick={() => {
                setAccountMessage("");
                setModal("login");
              }}
              aria-label="Login"
            >
              <UserRound aria-hidden="true" />
              <span>LOGIN</span>
            </Button>
            <Button
              variant="ghost"
              className="nav-utility intro-reveal"
              onClick={() => setOverlay("wishlist")}
              aria-label={`Wishlist, ${savedIds.length} saved`}
            >
              <Heart aria-hidden="true" />
              <span>WISHLIST{savedIds.length > 0 ? ` (${savedIds.length})` : ""}</span>
            </Button>
            <Button
              variant="ghost"
              className="nav-utility intro-reveal"
              onClick={() => setOverlay("cart")}
              aria-label={`Cart, ${cartCount} items`}
            >
              <ShoppingBag aria-hidden="true" />
              <span>CART ({cartCount})</span>
            </Button>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="mobile-menu-toggle"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
        </nav>
      </header>

      <main>
        <section className="rhu-hero" id="top" aria-labelledby="hero-title">
          <h1 id="hero-title" className="hero-wordmark" aria-label="RHUEL">
            RHUEL
          </h1>
          <div
            ref={heroStageRef}
            className="hero-model-stage"
            data-hover={lookHovered}
            data-locked={lookLocked}
            role="button"
            tabIndex={0}
            aria-label={lookLocked ? "Switch back to Look 01" : "Preview Look 02"}
            aria-pressed={lookLocked}
            onPointerEnter={(event) => {
              if (event.pointerType !== "mouse") return;
              const stage = heroStageRef.current;
              const gsap = gsapRef.current;
              const rect = event.currentTarget.getBoundingClientRect();
              const x = event.clientX - rect.left;
              const y = event.clientY - rect.top;
              spotlightStateRef.current.x = x;
              spotlightStateRef.current.y = y;
              if (stage && gsap) {
                stage.style.setProperty("--spotlight-x", `${x}px`);
                stage.style.setProperty("--spotlight-y", `${y}px`);
                gsap.to(spotlightStateRef.current, {
                  size: 165,
                  duration: 0.42,
                  ease: "power3.out",
                  overwrite: "auto",
                  onUpdate: () => {
                    stage.style.setProperty("--spotlight-size", `${spotlightStateRef.current.size}px`);
                  },
                });
              }
              setLookHovered(true);
            }}
            onPointerMove={(event) => {
              if (event.pointerType !== "mouse") return;
              const stage = heroStageRef.current;
              const gsap = gsapRef.current;
              const rect = event.currentTarget.getBoundingClientRect();
              const x = event.clientX - rect.left;
              const y = event.clientY - rect.top;
              if (stage && gsap) {
                gsap.to(spotlightStateRef.current, {
                  x,
                  y,
                  duration: 0.25,
                  ease: "power3.out",
                  overwrite: "auto",
                  onUpdate: () => {
                    stage.style.setProperty("--spotlight-x", `${spotlightStateRef.current.x}px`);
                    stage.style.setProperty("--spotlight-y", `${spotlightStateRef.current.y}px`);
                    stage.style.setProperty("--spotlight-size", `${spotlightStateRef.current.size}px`);
                  },
                });
              }
            }}
            onPointerLeave={(event) => {
              if (event.pointerType !== "mouse") return;
              const stage = heroStageRef.current;
              const gsap = gsapRef.current;
              if (stage && gsap) {
                gsap.to(spotlightStateRef.current, {
                  size: 0,
                  duration: 0.35,
                  ease: "power3.out",
                  overwrite: "auto",
                  onUpdate: () => {
                    stage.style.setProperty("--spotlight-size", `${spotlightStateRef.current.size}px`);
                  },
                });
              }
              setLookHovered(false);
            }}
            onClick={() => setLookLocked((locked) => !locked)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                setLookLocked((locked) => !locked);
              }
            }}
          >
            <img
              className="hero-model hero-model--base"
              src={heroAsset}
              alt="Model walking in a relaxed dark trench coat"
              fetchPriority="high"
            />
            <img
              className="hero-model hero-model--alt"
              src={heroAltAsset}
              alt="Model walking in a light cropped overshirt"
              aria-hidden="true"
            />
            <span className="hero-look-pill" aria-hidden="true">
              {lookLocked ? "LOOK 02 · CLICK TO RESET" : "LOOK 02 · CLICK TO LOCK"}
            </span>
          </div>
          <div className="hero-statement">
            <p>
              <span className="hero-line-mask">
                <span className="hero-line-inner">FASHION</span>
              </span>
              <span className="hero-line-mask">
                <span className="hero-line-inner">THAT MOVES</span>
              </span>
              <span className="hero-line-mask">
                <span className="hero-line-inner">WITH YOU.</span>
              </span>
            </p>
            <span className="short-rule" aria-hidden="true" />
          </div>
          <div className="hero-actions">
            <Button asChild className="hero-shop-button">
              <a href="#categories">
                SHOP NOW <ArrowDownRight aria-hidden="true" />
              </a>
            </Button>
            <a className="underlined-link" href="#best-of-rhuel">
              EXPLORE NEW IN <ArrowRight aria-hidden="true" />
            </a>
          </div>
          <div className="hero-collection">
            <p>
              <span className="hero-line-mask">
                <span className="hero-line-inner">NEW</span>
              </span>
              <span className="hero-line-mask">
                <span className="hero-line-inner">COLLECTION</span>
              </span>
              <span className="hero-line-mask">
                <span className="hero-line-inner">2026</span>
              </span>
            </p>
            <span className="short-rule" aria-hidden="true" />
          </div>
          <span className="hero-index" aria-hidden="true">
            01 / 06
          </span>
        </section>

        <section className="category-section" id="categories" aria-labelledby="category-heading">
          <div className="section-inner">
            <div className="category-heading">
              <p className="section-kicker">02 / COLLECTIONS</p>
              <h2 id="category-heading">Shop by category</h2>
            </div>
            <div className="category-grid">
              {categories.map((category) => (
                <article
                  className="category-tile"
                  id={category.id}
                  key={category.id}
                >
                  <a
                    className="category-image-link"
                    href="#best-of-rhuel"
                    aria-label={`Explore ${category.name.toLowerCase()}`}
                  >
                    <img src={category.image} alt={category.alt} loading="lazy" />
                    <span className="category-image-arrow" aria-hidden="true">
                      <ArrowUpRight />
                    </span>
                  </a>
                  <div className="category-copy">
                    <div>
                      <h3>{category.name}</h3>
                      <p>{category.description}</p>
                    </div>
                    <a href="#best-of-rhuel" className="category-link">
                      {category.action} <ArrowRight aria-hidden="true" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="campaign-panel" aria-labelledby="campaign-heading">
          <img
            className="campaign-photo"
            src={campaignAsset}
            alt="A RHUEL model in the new season collection"
            loading="lazy"
          />
          <div className="campaign-copy">
            <p className="section-kicker">03 / N E W S E A S O N</p>
            <h2 id="campaign-heading">
              <span className="hero-line-mask">
                <span className="hero-line-inner">NEW</span>
              </span>
              <span className="hero-line-mask">
                <span className="hero-line-inner">VIBES</span>
              </span>
            </h2>
            <p className="campaign-description">
              Discover everything
              <br />
              new and now.
            </p>
            <Button asChild className="campaign-button">
              <a href="#best-of-rhuel">
                EXPLORE COLLECTION <ArrowRight aria-hidden="true" />
              </a>
            </Button>
          </div>
          <p className="campaign-caption" aria-hidden="true">
            THE NEW RHUEL EDIT — 2026
          </p>
        </section>

        <section className="service-section" aria-label="Service benefits">
          <div className="service-grid">
            <div className="service-item">
              <Truck aria-hidden="true" />
              <div>
                <h2>FAST DELIVERY</h2>
                <p>Quick &amp; safe delivery</p>
              </div>
            </div>
            <div className="service-item">
              <PackageCheck aria-hidden="true" />
              <div>
                <h2>EASY RETURNS</h2>
                <p>Within 15 days</p>
              </div>
            </div>
            <div className="service-item">
              <BadgeCheck aria-hidden="true" />
              <div>
                <h2>QUALITY ASSURED</h2>
                <p>Best fashion, best quality</p>
              </div>
            </div>
            <div className="service-item">
              <LockKeyhole aria-hidden="true" />
              <div>
                <h2>SECURE PAYMENT</h2>
                <p>100% secure checkout</p>
              </div>
            </div>
          </div>
        </section>

        <section className="products-section" id="best-of-rhuel" aria-labelledby="products-heading">
          <div className="products-inner">
            <div className="products-heading-row">
              <div>
                <p className="section-kicker">05 / THE RHUEL EDIT</p>
                <h2 id="products-heading">BEST OF RHUEL</h2>
              </div>
              <a className="underlined-link products-view-all" href="#categories">
                VIEW ALL <ArrowRight aria-hidden="true" />
              </a>
            </div>
            <div className="product-grid">
              {products.map((product, index) => (
                <article className="product-card" key={product.id}>
                  <div className="product-visual">
                    <Button
                      variant="ghost"
                      className="product-image-button"
                      onClick={() => setSelectedProduct(product)}
                      aria-label={`Quick view ${product.name}`}
                    >
                      <img src={product.image} alt={product.name} loading="lazy" />
                      <span className="product-quick-view">
                        QUICK VIEW <ArrowUpRight aria-hidden="true" />
                      </span>
                    </Button>
                    <span className="product-badge">NEW COLLECTION</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={`wishlist-toggle ${savedIds.includes(product.id) ? "wishlist-toggle--saved" : ""}`}
                      onClick={() => toggleSaved(product.id)}
                      aria-label={
                        savedIds.includes(product.id)
                          ? `Remove ${product.name} from wishlist`
                          : `Add ${product.name} to wishlist`
                      }
                      aria-pressed={savedIds.includes(product.id)}
                    >
                      <Heart aria-hidden="true" />
                    </Button>
                    <span className="product-number">0{index + 1}</span>
                  </div>
                  <Button
                    variant="ghost"
                    className="product-name-button"
                    onClick={() => setSelectedProduct(product)}
                  >
                    {product.name}
                  </Button>
                  <p className="product-details">
                    {product.fit} <span aria-hidden="true">·</span> {product.color}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="rhu-footer" id="footer">
        <div className="footer-main">
          <div className="footer-brand">
            <a href="#top" className="footer-wordmark">
              RHUEL
            </a>
            <p>Fashion that moves with you.</p>
          </div>
          <div className="footer-right">
            <nav className="footer-links" aria-label="Footer navigation">
              <a href="#men">MEN</a>
              <a href="#women">WOMEN</a>
              <a href="#kids">KIDS</a>
              <a href="#best-of-rhuel">NEW IN</a>
            </nav>
            <p>RHUEL — New collection 2026</p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© RHUEL 2026</span>
          <a href="#top">BACK TO TOP <ArrowUpRight aria-hidden="true" /></a>
        </div>
      </footer>

      {(overlay || modal || selectedProduct) && (
        <div className="interaction-layer">
          <Button
            variant="ghost"
            className="interaction-backdrop"
            onClick={closeInteractions}
            aria-label="Close panel"
          />

          {overlay && (
            <aside
              className="side-panel"
              role="dialog"
              aria-modal="true"
              aria-labelledby="panel-title"
            >
              <div className="panel-heading">
                <div>
                  <p className="section-kicker">RHUEL / YOUR EDIT</p>
                  <h2 id="panel-title">{overlay === "cart" ? `YOUR BAG (${cartCount})` : "WISHLIST"}</h2>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="panel-close"
                  onClick={() => setOverlay(null)}
                  aria-label="Close panel"
                >
                  <X aria-hidden="true" />
                </Button>
              </div>

              {overlay === "cart" ? (
                bagItems.length === 0 ? (
                  <div className="panel-empty">
                    <ShoppingBag aria-hidden="true" />
                    <p>Your bag is taking a quiet moment.</p>
                    <Button className="panel-action" onClick={() => setOverlay(null)}>
                      EXPLORE THE COLLECTION <ArrowRight aria-hidden="true" />
                    </Button>
                  </div>
                ) : (
                  <div className="panel-list">
                    {bagItems.map(({ product, quantity }) => (
                      <article className="panel-item" key={product.id}>
                        <img src={product.image} alt={product.name} />
                        <div className="panel-item-copy">
                          <h3>{product.name}</h3>
                          <p>
                            {product.fit} · {product.color}
                          </p>
                          <div className="quantity-control" aria-label={`${product.name} quantity`}>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => changeQuantity(product.id, -1)}
                              aria-label={`Remove one ${product.name}`}
                            >
                              <Minus aria-hidden="true" />
                            </Button>
                            <span>{quantity}</span>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => changeQuantity(product.id, 1)}
                              aria-label={`Add one ${product.name}`}
                            >
                              <Plus aria-hidden="true" />
                            </Button>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="panel-remove"
                          onClick={() => changeQuantity(product.id, -quantity)}
                          aria-label={`Remove ${product.name} from bag`}
                        >
                          <X aria-hidden="true" />
                        </Button>
                      </article>
                    ))}
                    <div className="panel-checkout-note">
                      <p>YOUR PIECES ARE READY WHEN YOU ARE.</p>
                      <Button
                        className="panel-action"
                        onClick={() => setAccountMessage("Checkout is not connected in this preview.")}
                      >
                        CONTINUE TO CHECKOUT <ArrowRight aria-hidden="true" />
                      </Button>
                      {accountMessage && <p className="panel-message" role="status">{accountMessage}</p>}
                    </div>
                  </div>
                )
              ) : savedProducts.length === 0 ? (
                <div className="panel-empty">
                  <Heart aria-hidden="true" />
                  <p>Keep the pieces you love close.</p>
                  <Button className="panel-action" onClick={() => setOverlay(null)}>
                    DISCOVER RHUEL <ArrowRight aria-hidden="true" />
                  </Button>
                </div>
              ) : (
                <div className="panel-list">
                  {savedProducts.map((product) => (
                    <article className="panel-item" key={product.id}>
                      <Button
                        variant="ghost"
                        className="panel-item-image"
                        onClick={() => {
                          setOverlay(null);
                          setSelectedProduct(product);
                        }}
                        aria-label={`View ${product.name}`}
                      >
                        <img src={product.image} alt={product.name} />
                      </Button>
                      <div className="panel-item-copy">
                        <h3>{product.name}</h3>
                        <p>
                          {product.fit} · {product.color}
                        </p>
                        <Button
                          variant="link"
                          className="panel-text-link"
                          onClick={() => addToBag(product)}
                        >
                          ADD TO BAG <ArrowRight aria-hidden="true" />
                        </Button>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="panel-remove"
                        onClick={() => toggleSaved(product.id)}
                        aria-label={`Remove ${product.name} from wishlist`}
                      >
                        <X aria-hidden="true" />
                      </Button>
                    </article>
                  ))}
                </div>
              )}
            </aside>
          )}

          {modal === "search" && (
            <section className="search-dialog" role="dialog" aria-modal="true" aria-labelledby="search-title">
              <div className="dialog-heading">
                <div>
                  <p className="section-kicker">FIND YOUR NEXT FAVOURITE</p>
                  <h2 id="search-title">SEARCH RHUEL</h2>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="panel-close"
                  onClick={() => setModal(null)}
                  aria-label="Close search"
                >
                  <X aria-hidden="true" />
                </Button>
              </div>
              <label className="search-field">
                <Search aria-hidden="true" />
                <Input
                  autoFocus
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search the collection"
                  aria-label="Search products"
                />
              </label>
              <p className="search-results-label">
                {searchQuery ? `${filteredProducts.length} MATCHING PIECES` : "THE NEW COLLECTION"}
              </p>
              <div className="search-results">
                {filteredProducts.map((product) => (
                  <Button
                    variant="ghost"
                    className="search-result"
                    key={product.id}
                    onClick={() => {
                      setModal(null);
                      setSelectedProduct(product);
                    }}
                  >
                    <img src={product.image} alt="" />
                    <span>
                      <strong>{product.name}</strong>
                      <small>
                        {product.fit} · {product.color}
                      </small>
                    </span>
                    <ArrowUpRight aria-hidden="true" />
                  </Button>
                ))}
                {filteredProducts.length === 0 && (
                  <p className="search-empty">No pieces found. Try “tee” or “overshirt”.</p>
                )}
              </div>
            </section>
          )}

          {modal === "login" && (
            <section className="account-dialog" role="dialog" aria-modal="true" aria-labelledby="account-title">
              <div className="dialog-heading">
                <div>
                  <p className="section-kicker">WELCOME TO RHUEL</p>
                  <h2 id="account-title">YOUR ACCOUNT</h2>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="panel-close"
                  onClick={() => setModal(null)}
                  aria-label="Close account panel"
                >
                  <X aria-hidden="true" />
                </Button>
              </div>
              <p className="account-description">A little more you, in every detail.</p>
              <form
                className="account-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  setAccountMessage("Account sign-in is not connected in this preview.");
                }}
              >
                <label htmlFor="account-email">EMAIL ADDRESS</label>
                <Input id="account-email" type="email" placeholder="you@example.com" required />
                <Button className="panel-action" type="submit">
                  CONTINUE <ArrowRight aria-hidden="true" />
                </Button>
                {accountMessage && <p className="panel-message" role="status">{accountMessage}</p>}
              </form>
            </section>
          )}

          {selectedProduct && (
            <section
              className="quick-view-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="quick-view-title"
            >
              <div className="quick-view-image-wrap">
                <img src={selectedProduct.image} alt={selectedProduct.name} />
                <span className="product-badge">NEW COLLECTION</span>
              </div>
              <div className="quick-view-copy">
                <div className="dialog-heading">
                  <p className="section-kicker">THE RHUEL EDIT / 2026</p>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="panel-close"
                    onClick={() => setSelectedProduct(null)}
                    aria-label="Close product details"
                  >
                    <X aria-hidden="true" />
                  </Button>
                </div>
                <div className="quick-view-body">
                  <h2 id="quick-view-title">{selectedProduct.name}</h2>
                  <p className="quick-view-description">
                    {selectedProduct.fit} · {selectedProduct.color}
                  </p>
                  <p className="quick-view-detail">
                    An easy everyday essential, designed for a softer rhythm and a cleaner silhouette.
                  </p>
                  <div className="quick-view-size-block">
                    <span className="quick-view-size-label">SELECT SIZE</span>
                    <div className="quick-view-sizes" role="radiogroup" aria-label="Select size">
                      {(["S", "M", "L", "XL"] as const).map((size) => (
                        <Button
                          key={size}
                          type="button"
                          variant="ghost"
                          role="radio"
                          aria-checked={selectedSize === size}
                          className={`quick-view-size ${selectedSize === size ? "quick-view-size--active" : ""}`}
                          onClick={() => setSelectedSize(size)}
                        >
                          {size}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="quick-view-footer">
                  <div className="quick-view-actions">
                    <Button className="panel-action" onClick={() => addToBag(selectedProduct)}>
                      ADD TO BAG · {selectedSize} <ShoppingBag aria-hidden="true" />
                    </Button>
                    <Button
                      variant="outline"
                      className="quick-view-save"
                      onClick={() => toggleSaved(selectedProduct.id)}
                    >
                      <Heart aria-hidden="true" />
                      {savedIds.includes(selectedProduct.id) ? "SAVED" : "SAVE FOR LATER"}
                    </Button>
                  </div>
                  <span className="quick-view-note">100% COMBED COTTON · COMPLIMENTARY RETURNS</span>
                </div>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}