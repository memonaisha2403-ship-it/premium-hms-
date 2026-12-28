import React, { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { ArrowUpRight, CheckCircle2, Mail, MessageSquare, Phone } from 'lucide-react';
import { HOSPITAL_TYPES, LIVE_HMS_URL, VERIFIED_CONTACT } from '../data/hmsData';
import { useCms } from '../lib/cmsContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { EMAIL_REGEX, LIMITS, truncate } from '../lib/validation';

const INQUIRY_CATEGORIES = [
  { id: 'demo', label: 'Request Personal Demo' },
  { id: 'pricing', label: 'Request a Quotation' },
  { id: 'partnership', label: 'Hospital Partnership' },
  { id: 'sales', label: 'Discuss Requirements' },
  { id: 'technology', label: 'Technology Partnership' },
] as const;

export const ContactPage: React.FC = () => {
  const { contactContent } = useCms();

  const [inquiryType, setInquiryType] = useState<string>('demo');
  const [hospitalName, setHospitalName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [designation, setDesignation] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [message, setMessage] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (hospitalName.trim().length < 2) return setErrorMsg('Please enter your hospital or organization name.');
    if (contactPerson.trim().length < 2) return setErrorMsg('Please enter your name.');
    if (!EMAIL_REGEX.test(email.trim())) return setErrorMsg('Please enter a valid email.');
    if (phone.trim().length < LIMITS.PHONE_MIN) return setErrorMsg('Please enter a valid phone number.');
    if (!consentAccepted) return setErrorMsg('Please confirm the privacy consent checkbox.');

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'demo_requests'), {
        hospitalName: truncate(hospitalName, LIMITS.HOSPITAL_NAME_MAX),
        contactPerson: truncate(contactPerson, LIMITS.PERSON_NAME_MAX),
        designation: truncate(designation || 'Inquiry Contact', LIMITS.DESIGNATION_MAX),
        phone: truncate(phone, LIMITS.PHONE_MAX),
        email: truncate(email.toLowerCase(), LIMITS.EMAIL_MAX),
        city: truncate(city || 'Not specified', LIMITS.CITY_MAX),
        hospitalType: HOSPITAL_TYPES[1],
        bedsCount: '',
        doctorsCount: '',
        interestedModules: [],
        message: truncate(message, LIMITS.MESSAGE_MAX),
        inquiryType,
        consentAccepted: true,
        status: 'new',
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
    } catch (err) {
      setErrorMsg('Unable to save your enquiry to the server right now. You may also contact TAQVION directly via WhatsApp, phone, or email listed on this page.');
      handleFirestoreError(err, OperationType.CREATE, 'demo_requests');
    } finally {
      setSubmitting(false);
    }
  };

  const displayEmail = contactContent.contactEmail || VERIFIED_CONTACT.email;
  const displayPhone = contactContent.contactPhone || VERIFIED_CONTACT.phoneNumber;
  const displayWhatsapp = contactContent.whatsappNumber || VERIFIED_CONTACT.whatsappNumber;
  const cleanWhatsapp = displayWhatsapp.replace(/[^\d]/g, '');
  const whatsappHref = `https://wa.me/${cleanWhatsapp.length === 10 ? `91${cleanWhatsapp}` : cleanWhatsapp}`;
  const cleanPhone = displayPhone.replace(/[^\d+]/g, '');
  const phoneHref = `tel:${cleanPhone.length === 10 ? `+91${cleanPhone}` : cleanPhone}`;

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#F4F8FC] border-b border-[#DFE8EF] py-16">
        <div className="max-w-7xl mx-auto px-6 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#087EA4]">
            Contact &amp; Personal Demo
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#020B2D] max-w-3xl">
            {contactContent.title}
          </h1>
          <p className="text-base text-[#536579] max-w-2xl leading-relaxed">
            {contactContent.subtitle}
          </p>
        </div>
      </section>

      <section className="py-20 max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Verified Contact Card */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-8 rounded-2xl bg-[#020B2D] text-white space-y-6">
            <div>
              <h2 className="text-xl font-bold">TAQVION AI &amp; Technology Agency</h2>
              <p className="mt-1.5 text-sm text-[#EAF5FB]/75 leading-relaxed">
                {contactContent.address || 'Specialized Hospital Management Software'}
              </p>
            </div>

            <div className="pt-4 border-t border-white/15 space-y-3.5 text-sm">
              <a
                href={VERIFIED_CONTACT.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between text-[#12D9FF] hover:text-white transition-colors"
              >
                <span>{VERIFIED_CONTACT.websiteLabel}</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>

              <a
                href={contactContent.liveAppUrl || LIVE_HMS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between text-[#EAF5FB]/85 hover:text-white transition-colors"
              >
                <span>Live HMS Preview</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>

              <a
                href={`mailto:${displayEmail}`}
                className="flex items-center gap-2.5 text-[#EAF5FB] hover:text-[#12D9FF] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#12D9FF] shrink-0" />
                <span>{displayEmail}</span>
              </a>

              <a
                href={phoneHref}
                className="flex items-center gap-2.5 text-[#EAF5FB] hover:text-[#12D9FF] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#12D9FF] shrink-0" />
                <span className="font-mono tabular-nums">{displayPhone}</span>
              </a>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-2 px-5 py-3 rounded-lg bg-[#12D9FF] text-[#020B2D] font-semibold text-xs hover:bg-[#3CE1FF] transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                WhatsApp: {displayWhatsapp}
              </a>
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-[#DFE8EF] bg-[#F4F8FC] space-y-2.5 text-sm">
            <h3 className="font-bold text-[#020B2D]">How we can help</h3>
            <ul className="space-y-1.5 text-[#536579]">
              <li>— Request Personal Demo</li>
              <li>— Discuss Your Hospital Requirements</li>
              <li>— Request a Quotation (from ₹1,50,000 onwards)</li>
              <li>— Hospital &amp; technology partnerships</li>
            </ul>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          {submitted ? (
            <div className="p-8 rounded-2xl bg-[#EAF5FB] border border-[#087EA4]/40 space-y-3">
              <CheckCircle2 className="w-8 h-8 text-[#087EA4]" />
              <h2 className="text-2xl font-bold text-[#020B2D]">Enquiry saved</h2>
              <p className="text-sm text-[#102746] leading-relaxed">
                Thank you for contacting TAQVION AI &amp; Technology Agency. Your enquiry has been saved securely in the CMS for review by the team. For urgent discussions, you may also reach us directly via phone ({displayPhone}) or WhatsApp ({displayWhatsapp}).
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="p-7 sm:p-10 rounded-2xl border border-[#DFE8EF] bg-white space-y-5"
            >
              <div>
                <p className="text-sm font-semibold text-[#020B2D] mb-2">Enquiry Type</p>
                <div className="flex flex-wrap gap-1.5">
                  {INQUIRY_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setInquiryType(cat.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        inquiryType === cat.id
                          ? 'bg-[#020B2D] text-white border-[#020B2D]'
                          : 'bg-[#F4F8FC] text-[#536579] border-[#DFE8EF] hover:border-[#087EA4]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="c-org" className="block text-sm font-medium text-[#020B2D] mb-1">
                    Hospital / Organization *
                  </label>
                  <input
                    id="c-org"
                    type="text"
                    required
                    value={hospitalName}
                    onChange={(e) => setHospitalName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DFE8EF] focus:border-[#087EA4] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="c-name" className="block text-sm font-medium text-[#020B2D] mb-1">
                    Full Name *
                  </label>
                  <input
                    id="c-name"
                    type="text"
                    required
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DFE8EF] focus:border-[#087EA4] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="c-email" className="block text-sm font-medium text-[#020B2D] mb-1">
                    Email *
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DFE8EF] focus:border-[#087EA4] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="c-phone" className="block text-sm font-medium text-[#020B2D] mb-1">
                    Phone Number *
                  </label>
                  <input
                    id="c-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DFE8EF] focus:border-[#087EA4] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="c-role" className="block text-sm font-medium text-[#020B2D] mb-1">
                    Designation
                  </label>
                  <input
                    id="c-role"
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DFE8EF] focus:border-[#087EA4] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="c-city" className="block text-sm font-medium text-[#020B2D] mb-1">
                    City
                  </label>
                  <input
                    id="c-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DFE8EF] focus:border-[#087EA4] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="c-msg" className="block text-sm font-medium text-[#020B2D] mb-1">
                  Required Modules &amp; Message
                </label>
                <textarea
                  id="c-msg"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DFE8EF] focus:border-[#087EA4] focus:outline-none"
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#536579] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => setConsentAccepted(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#020B2D]"
                />
                <span>
                  I consent to TAQVION AI &amp; Technology Agency storing these details to respond to my enquiry.
                </span>
              </label>

              {errorMsg && (
                <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="px-7 py-3 rounded-lg bg-[#020B2D] text-white text-sm font-semibold hover:bg-[#102746] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'Saving enquiry...' : 'Submit Enquiry'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
