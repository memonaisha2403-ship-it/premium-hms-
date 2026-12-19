import React, { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { ArrowUpRight, CheckCircle2, Mail, MessageSquare } from 'lucide-react';
import { HOSPITAL_TYPES, LIVE_HMS_URL } from '../data/hmsData';
import { useCms } from '../lib/cmsContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { EMAIL_REGEX, LIMITS, truncate } from '../lib/validation';

const INQUIRY_CATEGORIES = [
  { id: 'partnership', label: 'Hospital Partnership' },
  { id: 'demo', label: 'Product Demo' },
  { id: 'sales', label: 'Sales Inquiry' },
  { id: 'investor', label: 'Investor Inquiry' },
  { id: 'technology', label: 'Technology Partnership' },
] as const;

export const ContactPage: React.FC = () => {
  const { contactContent } = useCms();

  const [inquiryType, setInquiryType] = useState<string>('partnership');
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

    if (hospitalName.trim().length < 2) return setErrorMsg('Please enter your organization name.');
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
      setErrorMsg('Unable to submit inquiry right now. Please try again.');
      handleFirestoreError(err, OperationType.CREATE, 'demo_requests');
    } finally {
      setSubmitting(false);
    }
  };

  const emailHref = contactContent.contactEmail
    ? `mailto:${contactContent.contactEmail}`
    : null;
  const whatsappHref = contactContent.whatsappNumber
    ? `https://wa.me/${contactContent.whatsappNumber.replace(/[^\d]/g, '')}`
    : null;

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#F5F7FA] border-b border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-sm font-medium text-[#007799]">Contact &amp; Partnerships</p>
          <h1 className="mt-3 text-3xl sm:text-5xl font-semibold tracking-tight text-[#020B2D] max-w-3xl">
            {contactContent.title}
          </h1>
          <p className="mt-4 text-base text-slate-600 max-w-2xl leading-relaxed">
            {contactContent.subtitle}
          </p>
        </div>
      </section>

      <section className="py-20 max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Editable Contact Configuration */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-7 rounded-2xl bg-[#020B2D] text-white space-y-5">
            <h2 className="text-xl font-semibold">TAQVION AI &amp; Technology Agency</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {contactContent.address || 'Digital Healthcare Solutions'}
            </p>
            <div className="pt-3 border-t border-white/15 space-y-3 text-sm">
              <a
                href={contactContent.liveAppUrl || LIVE_HMS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between text-[#12D9FF] hover:text-white transition-colors"
              >
                <span>Live HMS Preview Website</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>

              {emailHref && (
                <a
                  href={emailHref}
                  className="flex items-center gap-2 text-slate-200 hover:text-white transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#12D9FF]" />
                  <span>{contactContent.contactEmail}</span>
                </a>
              )}

              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 mt-2 px-4 py-2.5 rounded-lg bg-[#12D9FF] text-[#020B2D] font-semibold text-xs hover:bg-[#3CE1FF] transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  Connect via WhatsApp
                </a>
              )}

              {!emailHref && !whatsappHref && (
                <p className="text-xs text-slate-400 leading-relaxed">
                  Verified email and WhatsApp contact details can be configured directly by an authorized administrator inside the Admin CMS panel.
                </p>
              )}
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-slate-200 bg-[#F5F7FA] space-y-2.5 text-sm">
            <h3 className="font-semibold text-[#020B2D]">Inquiry Channels</h3>
            <ul className="space-y-1.5 text-slate-600">
              <li>— Hospital partnerships &amp; pilot programs</li>
              <li>— Product demonstrations &amp; walkthroughs</li>
              <li>— Commercial &amp; pricing inquiries</li>
              <li>— Investor conversations</li>
              <li>— Technology &amp; integration partnerships</li>
            </ul>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          {submitted ? (
            <div className="p-8 rounded-2xl bg-[#E8FCFF]/50 border border-[#12D9FF]/60 space-y-3">
              <CheckCircle2 className="w-8 h-8 text-[#007799]" />
              <h2 className="text-2xl font-semibold text-[#020B2D]">Message submitted</h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                Thank you for contacting TAQVION AI &amp; Technology Agency. Your inquiry has been securely saved for review by our team.
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="p-7 sm:p-10 rounded-2xl border border-slate-200 bg-white space-y-5"
            >
              <div>
                <p className="text-sm font-medium text-[#020B2D] mb-2">Inquiry Type</p>
                <div className="flex flex-wrap gap-1.5">
                  {INQUIRY_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setInquiryType(cat.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        inquiryType === cat.id
                          ? 'bg-[#020B2D] text-white border-[#020B2D]'
                          : 'bg-[#F5F7FA] text-slate-600 border-slate-200 hover:border-slate-400'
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
                    Organization / Hospital *
                  </label>
                  <input
                    id="c-org"
                    type="text"
                    required
                    value={hospitalName}
                    onChange={(e) => setHospitalName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#007799] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="c-name" className="block text-sm font-medium text-[#020B2D] mb-1">
                    Your Name *
                  </label>
                  <input
                    id="c-name"
                    type="text"
                    required
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#007799] focus:outline-none"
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
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#007799] focus:outline-none"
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
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#007799] focus:outline-none"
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
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#007799] focus:outline-none"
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
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#007799] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="c-msg" className="block text-sm font-medium text-[#020B2D] mb-1">
                  Message
                </label>
                <textarea
                  id="c-msg"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#007799] focus:outline-none"
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => setConsentAccepted(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#020B2D]"
                />
                <span>
                  I consent to TAQVION AI &amp; Technology Agency storing these details to respond to my inquiry.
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
                className="px-7 py-3 rounded-lg bg-[#020B2D] text-white text-sm font-semibold hover:bg-[#0A1B52] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'Sending...' : 'Send Inquiry'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
