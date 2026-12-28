import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { LIVE_HMS_URL, VERIFIED_CONTACT } from '../data/hmsData';
import { RouteKey } from './Header';

interface FooterProps {
  onNavigate: (route: RouteKey) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-[#020B2D] text-[#EAF5FB]/75 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
          <div className="md:col-span-4 space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-3 text-xl font-bold tracking-tight text-white cursor-pointer"
            >
              <img
                src="/assets/aistudio/logo_9b419a5f.jpeg"
                alt="TAQVION HMS logo"
                className="w-9 h-9 rounded-lg object-cover shrink-0 border border-white/10"
              />
              <span>TAQVION HMS</span>
            </button>
            <p className="text-sm text-[#EAF5FB]/65 leading-relaxed max-w-sm">
              Specialized hospital management software built by TAQVION AI &amp; Technology Agency to organize clinical, diagnostic, administrative, and operational hospital workflows.
            </p>
            <a
              href={LIVE_HMS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#12D9FF] hover:text-white transition-colors"
            >
              Explore Live Product Preview
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-white">Product</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button type="button" onClick={() => onNavigate('modules')} className="hover:text-white transition-colors cursor-pointer">
                  HMS Panels
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('workflows')} className="hover:text-white transition-colors cursor-pointer">
                  Workflows
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('platform')} className="hover:text-white transition-colors cursor-pointer">
                  Architecture
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('regulations')} className="hover:text-white transition-colors cursor-pointer">
                  Regulations
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white">Business</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button type="button" onClick={() => onNavigate('pricing')} className="hover:text-white transition-colors cursor-pointer">
                  Pricing (₹1,50,000+)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('demo')} className="hover:text-white transition-colors cursor-pointer">
                  Request Personal Demo
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('about')} className="hover:text-white transition-colors cursor-pointer">
                  About TAQVION
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('contact')} className="hover:text-white transition-colors cursor-pointer">
                  Contact
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white">Direct Contact</h3>
            <div className="space-y-2 text-sm text-[#EAF5FB]/75">
              <p>
                <a href={VERIFIED_CONTACT.emailHref} className="hover:text-[#12D9FF] transition-colors">
                  {VERIFIED_CONTACT.email}
                </a>
              </p>
              <p className="font-mono tabular-nums">
                <a href={VERIFIED_CONTACT.phoneHref} className="hover:text-[#12D9FF] transition-colors">
                  Phone: {VERIFIED_CONTACT.phoneNumber}
                </a>
              </p>
              <p className="font-mono tabular-nums">
                <a
                  href={VERIFIED_CONTACT.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#12D9FF] transition-colors"
                >
                  WhatsApp: {VERIFIED_CONTACT.whatsappNumber}
                </a>
              </p>
              <p className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="text-xs text-[#EAF5FB]/55 hover:text-[#12D9FF] transition-colors cursor-pointer"
                >
                  Founder Admin CMS Login
                </button>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#EAF5FB]/55">
          <p>© {new Date().getFullYear()} TAQVION AI &amp; Technology Agency · {VERIFIED_CONTACT.websiteLabel}</p>
          <p>
            Illustrative previews represent product direction where live screenshots are pending upload. TAQVION HMS does not guarantee regulatory compliance.
          </p>
        </div>
      </div>
    </footer>
  );
};
