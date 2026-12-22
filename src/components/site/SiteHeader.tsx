"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, MessageCircle, X } from "lucide-react";
import clsx from "clsx";
import { BrandLogo } from "@/components/site/BrandLogo";
import {
  navigation,
  site,
  whatsappDisplay,
  whatsappHref,
} from "@/content/site";
import { services } from "@/content/services";
import { setPageScrollLocked } from "@/lib/scroll";

export function SiteHeader() {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const header = headerRef.current;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - lastY;
        if (y < 32) {
          setHidden(false);
        } else if (delta > 6 && y > 140) {
          setHidden(true);
        } else if (delta < -6) {
          setHidden(false);
        }
        lastY = y;
        ticking = false;
      });
    };
    const onFocusIn = () => setHidden(false);
    window.addEventListener("scroll", onScroll, { passive: true });
    header?.addEventListener("focusin", onFocusIn);
    return () => {
      window.removeEventListener("scroll", onScroll);
      header?.removeEventListener("focusin", onFocusIn);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const dialog = menuRef.current;
    if (!dialog) return;

    if (!dialog.open) dialog.showModal();
    setPageScrollLocked(true);

    const onClose = () => setMenuOpen(false);
    const onResize = () => {
      if (window.matchMedia("(min-width: 961px)").matches) setMenuOpen(false);
    };
    dialog.addEventListener("close", onClose);
    window.addEventListener("resize", onResize);
    const focusFrame = requestAnimationFrame(() => closeRef.current?.focus());

    return () => {
      cancelAnimationFrame(focusFrame);
      window.removeEventListener("resize", onResize);
      dialog.removeEventListener("close", onClose);
      if (dialog.open) dialog.close();
      setPageScrollLocked(false);
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);
  const menuId = "site-mobile-menu";
  const directWhatsapp = whatsappHref();
  const directWhatsappDisplay = whatsappDisplay();

  return (
    <header
      ref={headerRef}
      className={clsx("site-header", hidden && !menuOpen && "is-hidden")}
    >
      <div className="container header-inner">
        <BrandLogo tone="ink" variant="header" />

        <nav className="desktop-nav" aria-label="Navegación principal">
          {navigation.map((item) => {
            const active =
              pathname === item.href ||
              pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx("nav-link", active && "is-active")}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="header-actions">
          {directWhatsapp && (
            <a
              href={directWhatsapp}
              className="header-whatsapp"
              aria-label={
                directWhatsappDisplay
                  ? `Escribir por WhatsApp al ${directWhatsappDisplay}`
                  : "Escribir por WhatsApp"
              }
              title="Abrir WhatsApp"
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={15} aria-hidden="true" />
              <span>{directWhatsappDisplay ?? "WhatsApp"}</span>
            </a>
          )}
          <Link className="btn btn-primary btn-small header-cta" href="/contacto">
            Pedir cotización
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
          <button
            ref={menuButtonRef}
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label="Abrir menú"
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={22} aria-hidden="true" />
          </button>
        </div>
      </div>

      <dialog
        id={menuId}
        ref={menuRef}
        className="mobile-menu"
        aria-label={`Menú de ${site.name}`}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMenu();
        }}
      >
        <div className="mobile-menu-inner">
          <div className="mobile-menu-top">
            <BrandLogo
              tone="paper"
              variant="menu"
              href="/"
              onClick={closeMenu}
            />
            <button
              ref={closeRef}
              type="button"
              className="menu-close"
              aria-label="Cerrar menú"
              onClick={closeMenu}
            >
              <X size={24} aria-hidden="true" />
            </button>
          </div>

          <nav className="mobile-nav" aria-label="Navegación principal móvil">
            {navigation.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "mobile-nav-link",
                  pathname.startsWith(item.href) && "is-active",
                )}
                onClick={closeMenu}
              >
                <span className="mobile-nav-index" aria-hidden="true">
                  0{index + 1}
                </span>
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>

          <div className="mobile-menu-services">
            <p className="eyebrow">Servicios</p>
            <div className="mobile-services-list">
              {services.map((service) => (
                <Link
                  key={service.slug}
                  href={`/servicios/${service.slug}`}
                  onClick={closeMenu}
                >
                  {service.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="mobile-menu-bottom">
            <Link
              href="/contacto"
              className="btn btn-primary mobile-cta"
              onClick={closeMenu}
            >
              Pedir cotización
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
            {directWhatsapp && (
              <div className="mobile-contact-links">
                <a href={directWhatsapp} target="_blank" rel="noreferrer">
                  WhatsApp
                  {directWhatsappDisplay ? ` ${directWhatsappDisplay}` : ""}
                </a>
              </div>
            )}
          </div>
        </div>
      </dialog>
    </header>
  );
}
