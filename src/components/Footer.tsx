import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Mail, Phone } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';

export const Footer: React.FC = React.memo(() => {
  const { siteContent } = useAppData();
  const phoneClean = siteContent.contactPhone.replace(/[^0-9+]/g, '');
  const instagramUsername = siteContent.instagramHandle.replace(/^@/, '');

  return (
    <footer className="bg-[#064B59] text-[#F1E8D6] border-t border-[#043843]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5 text-white mb-4">
              <svg
                width="26"
                height="26"
                viewBox="0 0 32 32"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <circle cx="16" cy="16" r="13.5" stroke="#F1E8D6" strokeWidth="2.2" />
                <ellipse cx="16" cy="16" rx="6.5" ry="13.5" stroke="#F1E8D6" strokeWidth="1.6" />
                <path d="M3 16H29" stroke="#F1E8D6" strokeWidth="1.6" />
                <circle cx="24" cy="9" r="3.5" fill="#FFC229" />
              </svg>
              <span className="font-[Manrope] font-extrabold text-xl tracking-tight text-white">
                POOJA GLOBAL
              </span>
            </Link>
            <p className="text-sm font-medium text-[#FFC229] mb-3 leading-snug">
              Your Trusted Bridge to Global Trade.
            </p>
            <p className="text-sm text-[#DCE7E5] leading-relaxed">
              {siteContent.tagline}
            </p>
            <p className="text-xs text-[#DCE7E5]/80 mt-4 leading-relaxed">
              Export-import intermediary connecting Indian manufacturers and hardware suppliers with international buyers.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h2 className="text-sm font-semibold text-white tracking-wide mb-4">
              Navigation
            </h2>
            <ul className="space-y-2.5 text-sm text-[#DCE7E5]">
              <li>
                <Link to="/" className="hover:text-[#FFC229] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#FFC229] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/how-we-work" className="hover:text-[#FFC229] transition-colors">
                  How We Work
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-[#FFC229] transition-colors">
                  Product Categories
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#FFC229] transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/global-connections" className="hover:text-[#FFC229] transition-colors">
                  Global Connections
                </Link>
              </li>
            </ul>
          </div>

          {/* Business Pathways */}
          <div>
            <h2 className="text-sm font-semibold text-white tracking-wide mb-4">
              Trade Enquiries
            </h2>
            <ul className="space-y-2.5 text-sm text-[#DCE7E5]">
              <li>
                <Link to="/enquiries?type=buyer" className="hover:text-[#FFC229] transition-colors">
                  International Buyer Enquiry
                </Link>
              </li>
              <li>
                <Link to="/enquiries?type=supplier" className="hover:text-[#FFC229] transition-colors">
                  Manufacturer &amp; Supplier Enquiry
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#FFC229] transition-colors">
                  General Business Contact
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-[#FFC229] transition-colors">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Direct Contact */}
          <div>
            <h2 className="text-sm font-semibold text-white tracking-wide mb-4">
              Connect With Us
            </h2>
            <ul className="space-y-3 text-sm text-[#DCE7E5]">
              <li>
                <a
                  href={`tel:${phoneClean}`}
                  className="inline-flex items-center gap-2.5 hover:text-[#FFC229] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#FFC229] shrink-0" />
                  <span>{siteContent.contactPhone}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${siteContent.contactEmail}`}
                  className="inline-flex items-center gap-2.5 hover:text-[#FFC229] transition-colors break-all"
                >
                  <Mail className="w-4 h-4 text-[#FFC229] shrink-0" />
                  <span>{siteContent.contactEmail}</span>
                </a>
              </li>
              <li>
                <a
                  href={`https://instagram.com/${instagramUsername}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-[#FFC229] transition-colors"
                >
                  <Instagram className="w-4 h-4 text-[#FFC229] shrink-0" />
                  <span>{siteContent.instagramHandle}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#DCE7E5]/85">
          <p>
            © {new Date().getFullYear()} Pooja Global. Export, Import &amp; Global Trade Facilitation.
          </p>
          <p>India to the World · Trade Intermediary Services</p>
        </div>
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';
