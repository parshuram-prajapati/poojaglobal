import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'How We Work', to: '/how-we-work' },
  { label: 'Products', to: '/products' },
  { label: 'Services', to: '/services' },
  { label: 'Global Connections', to: '/global-connections' },
  { label: 'Contact', to: '/contact' },
];

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#F1E8D6]/95 backdrop-blur-md border-b border-[#064B59]/12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-20 flex items-center justify-between gap-4 xl:gap-8">
        {/* Zone 1: Brand Wordmark with subtle trade globe mark */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 text-[#064B59] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC229] rounded-lg px-1 py-0.5"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <circle cx="16" cy="16" r="13.5" stroke="#064B59" strokeWidth="2.2" />
            <ellipse cx="16" cy="16" rx="6.5" ry="13.5" stroke="#064B59" strokeWidth="1.6" />
            <path d="M3 16H29" stroke="#064B59" strokeWidth="1.6" />
            <path d="M5.5 10.5C9.5 12 22.5 12 26.5 10.5" stroke="#064B59" strokeWidth="1.4" />
            <circle cx="24" cy="9" r="3.5" fill="#FFC229" />
          </svg>
          <span className="font-[Manrope] font-extrabold tracking-tight text-lg lg:text-xl text-[#064B59]">
            POOJA GLOBAL
          </span>
        </Link>

        {/* Zone 2: Clean single-line text navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-5 xl:gap-6"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC229] rounded ${
                  isActive
                    ? 'text-[#064B59] font-semibold'
                    : 'text-[#26343A] hover:text-[#064B59]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 bottom-0 h-[3px] rounded-full bg-[#FFC229] transition-transform duration-200 origin-left ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/enquiries"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#FFC229] text-[#064B59] font-semibold text-sm hover:bg-[#F2B213] transition-colors duration-200 shadow-xs whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#064B59]"
          >
            Let&apos;s Connect
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-[#064B59]/20 bg-white text-[#064B59] hover:bg-[#DCE7E5]/50 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-[#064B59]/15 px-4 py-5 shadow-md">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-4 py-3 rounded-xl text-sm font-medium transition-colors flex items-center justify-between ${
                    isActive
                      ? 'bg-[#F1E8D6] text-[#064B59] font-semibold'
                      : 'text-[#26343A] hover:bg-[#F1E8D6]/60 hover:text-[#064B59]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="w-2.5 h-2.5 rounded-full bg-[#FFC229]" aria-hidden="true" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
            <div className="pt-3 mt-2 border-t border-[#064B59]/10">
              <Link
                to="/enquiries"
                onClick={() => setMobileOpen(false)}
                className="w-full inline-flex items-center justify-center px-5 py-3 rounded-full bg-[#FFC229] text-[#064B59] font-semibold text-sm hover:bg-[#F2B213] transition-colors"
              >
                Let&apos;s Connect
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
