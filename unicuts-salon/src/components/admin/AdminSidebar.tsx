"use client";

import Link from "next/link";
import { ADMIN_NAV_ITEMS, type AdminNavItem } from "@/data/adminDemo";
import { SITE_INFO } from "@/data/salonData";
import type { AdminSectionId } from "@/types/admin";
import {
  CalendarIcon,
  CloseIcon,
  DashboardIcon,
  ImageFrameIcon,
  ScissorsIcon,
  SettingsIcon,
  SidebarIcon,
  SparklesIcon,
  StarIcon,
  TagIcon,
  TrendingUpIcon,
  UsersIcon,
} from "@/components/Icons";

interface AdminSidebarProps {
  activeSection: AdminSectionId;
  collapsed: boolean;
  mobileOpen: boolean;
  onSelect: (section: AdminSectionId) => void;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
}

function SectionIcon({ id, className = "h-4 w-4" }: { id: AdminSectionId; className?: string }) {
  switch (id) {
    case "dashboard":
      return <DashboardIcon className={className} />;
    case "appointments":
      return <CalendarIcon className={className} />;
    case "customers":
      return <UsersIcon className={className} />;
    case "staff":
      return <SparklesIcon className={className} />;
    case "services":
      return <ScissorsIcon className={className} />;
    case "combos":
      return <TagIcon className={className} />;
    case "gallery":
      return <ImageFrameIcon className={className} />;
    case "reviews":
      return <StarIcon className={className} filled={false} />;
    case "revenue":
      return <TrendingUpIcon className={className} />;
    case "settings":
      return <SettingsIcon className={className} />;
  }
}

const GROUPS: AdminNavItem["group"][] = [
  "Overview",
  "Operations",
  "Content",
  "Insights",
];

function SidebarContent({
  activeSection,
  collapsed,
  onSelect,
  onToggleCollapse,
  onCloseMobile,
  isMobile = false,
}: {
  activeSection: AdminSectionId;
  collapsed: boolean;
  onSelect: (section: AdminSectionId) => void;
  onToggleCollapse: () => void;
  onCloseMobile?: () => void;
  isMobile?: boolean;
}) {
  return (
    <div className="flex h-full flex-col">
      {/* Brand header */}
      <div
        className={`flex h-20 items-center border-b border-gold/15 ${
          collapsed && !isMobile ? "justify-center px-2" : "justify-between px-5"
        }`}
      >
        <Link
          href="/"
          className="flex items-center gap-3 overflow-hidden"
          title="Back to Unicuts Salon homepage"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/55 bg-obsidian text-gold">
            <ScissorsIcon className="h-4 w-4" />
          </span>
          {(!collapsed || isMobile) && (
            <span className="flex flex-col leading-none">
              <span className="font-serif text-xl font-semibold text-cream">
                {SITE_INFO.brandName}
              </span>
              <span className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.28em] text-gold">
                Salon Admin
              </span>
            </span>
          )}
        </Link>

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close admin sidebar"
            className="glass-chip flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-cream hover:text-gold"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        ) : (
          !collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-charcoal-border text-sand transition-colors hover:border-gold/50 hover:text-gold-light"
            >
              <SidebarIcon className="h-4 w-4" />
            </button>
          )
        )}
      </div>

      {/* Expand button when collapsed on desktop */}
      {collapsed && !isMobile && (
        <div className="flex justify-center pt-3">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-charcoal-border text-sand transition-colors hover:border-gold/50 hover:text-gold-light"
          >
            <SidebarIcon className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Navigation groups */}
      <nav
        aria-label="Admin dashboard navigation"
        className="flex-1 overflow-y-auto px-3 py-5"
      >
        {GROUPS.map((group) => {
          const items = ADMIN_NAV_ITEMS.filter((item) => item.group === group);
          return (
            <div key={group} className="mb-5 last:mb-0">
              {(!collapsed || isMobile) && (
                <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-sand/60">
                  {group}
                </p>
              )}
              <ul className="space-y-1">
                {items.map((item) => {
                  const active = activeSection === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        aria-current={active ? "page" : undefined}
                        title={collapsed && !isMobile ? item.label : undefined}
                        onClick={() => {
                          onSelect(item.id);
                          onCloseMobile?.();
                        }}
                        className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                          collapsed && !isMobile ? "justify-center" : ""
                        } ${
                          active
                            ? "border border-gold/45 bg-gold/14 text-gold-light shadow-[var(--shadow-soft)]"
                            : "border border-transparent text-sand hover:bg-charcoal/80 hover:text-cream"
                        }`}
                      >
                        <SectionIcon
                          id={item.id}
                          className={`h-4 w-4 shrink-0 ${
                            active ? "text-gold-light" : "text-sand/80"
                          }`}
                        />
                        {(!collapsed || isMobile) && (
                          <span className="truncate">{item.label}</span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Bottom quick links */}
      <div className="border-t border-gold/15 p-3">
        {!collapsed || isMobile ? (
          <div className="flex flex-col gap-2">
            <Link
              href="/book"
              className="rounded-xl border border-gold/30 bg-obsidian px-3 py-2 text-center text-xs font-medium text-gold-light transition-colors hover:border-gold hover:bg-gold/10"
            >
              Open Booking Page
            </Link>
            <Link
              href="/"
              className="rounded-xl px-3 py-2 text-center text-xs text-sand transition-colors hover:text-cream"
            >
              ← View Public Website
            </Link>
          </div>
        ) : (
          <Link
            href="/"
            title="View Public Website"
            aria-label="View Public Website"
            className="flex h-10 w-full items-center justify-center rounded-xl border border-charcoal-border text-xs text-sand hover:border-gold/50 hover:text-gold-light"
          >
            ←
          </Link>
        )}
      </div>
    </div>
  );
}

export default function AdminSidebar({
  activeSection,
  collapsed,
  mobileOpen,
  onSelect,
  onToggleCollapse,
  onCloseMobile,
}: AdminSidebarProps) {
  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-gold/15 bg-obsidian-soft transition-[width] duration-300 lg:sticky lg:top-0 lg:block lg:h-screen ${
          collapsed ? "w-20" : "w-64"
        }`}
      >
        <SidebarContent
          activeSection={activeSection}
          collapsed={collapsed}
          onSelect={onSelect}
          onToggleCollapse={onToggleCollapse}
        />
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation menu"
        >
          <div
            className="fixed inset-0 bg-obsidian/75 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="glass-panel elevation-modal relative z-10 h-full w-72 max-w-[82vw]">
            <SidebarContent
              activeSection={activeSection}
              collapsed={false}
              onSelect={onSelect}
              onToggleCollapse={onToggleCollapse}
              onCloseMobile={onCloseMobile}
              isMobile
            />
          </aside>
        </div>
      )}
    </>
  );
}
