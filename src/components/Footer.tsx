import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { LIVE_HMS_URL } from '../data/hmsData';
import { RouteKey } from './Header';

interface FooterProps {
  onNavigate: (route: RouteKey) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-[#020B2D] text-slate-300 border-t border-white/10">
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
                alt="TAQVION logo"
                className="w-9 h-9 rounded-lg object-cover shrink-0 border border-white/10"
              />
              <span>TAQVION HMS</span>
            </button>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Intelligent Hospital Management. Connected Healthcare. Built by TAQVION AI &amp; Technology Agency to organize clinical, diagnostic, administrative, and operational hospital workflows.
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
                  All 30 Modules
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('workflows')} className="hover:text-white transition-colors cursor-pointer">
                  Department Workflows
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('platform')} className="hover:text-white transition-colors cursor-pointer">
                  Architecture &amp; Security
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('demo')} className="hover:text-white transition-colors cursor-pointer">
                  Product Demonstration
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white">Business</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button type="button" onClick={() => onNavigate('pricing')} className="hover:text-white transition-colors cursor-pointer">
                  Pricing &amp; Plans
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('case-studies')} className="hover:text-white transition-colors cursor-pointer">
                  Case Studies
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('about')} className="hover:text-white transition-colors cursor-pointer">
                  About TAQVION
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('contact')} className="hover:text-white transition-colors cursor-pointer">
                  Contact &amp; Partnerships
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white">Leadership &amp; Portal</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Founder &amp; CEO: Aisha J Memon<br />
              Co-founder: Aynul Memon
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="text-sm text-slate-400 hover:text-[#12D9FF] transition-colors cursor-pointer"
              >
                Admin CMS Login
              </button>
            </div>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} TAQVION AI &amp; Technology Agency. All rights reserved.</p>
          <p>
            Illustrative previews shown on this marketing site represent product direction. Compliance certifications remain subject to external validation.
          </p>
        </div>
      </div>
    </footer>
  );
};
