import React, { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import {
  HOSPITAL_TYPES,
  HmsModule,
  INTEREST_MODULE_OPTIONS,
  LIVE_HMS_URL,
} from '../data/hmsData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { EMAIL_REGEX, LIMITS, truncate } from '../lib/validation';
import { InteractivePreview } from '../components/InteractivePreview';
import { PitchVideoSection } from '../components/PitchVideoSection';

const DEMO_TABS: { id: HmsModule['previewKind']; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'clinical', label: 'Doctor Workspace' },
  { id: 'patients', label: 'Patients & OPD' },
  { id: 'lab', label: 'Laboratory' },
  { id: 'pharmacy', label: 'Pharmacy' },
  { id: 'billing', label: 'Billing' },
  { id: 'analytics', label: 'Analytics' },
];

export const DemoPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<HmsModule['previewKind']>('dashboard');

  const [hospitalName, setHospitalName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [designation, setDesignation] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [hospitalType, setHospitalType] = useState<string>(HOSPITAL_TYPES[1]);
  const [bedsCount, setBedsCount] = useState('');
  const [doctorsCount, setDoctorsCount] = useState('');
  const [interestedModules, setInterestedModules] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const toggleModule = (mod: string) => {
    setInterestedModules((prev) =>
      prev.includes(mod) ? prev.filter((item) => item !== mod) : [...prev, mod].slice(0, 30)
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (hospitalName.trim().length < 2) return setErrorMsg('Please enter your hospital or clinic name.');
    if (contactPerson.trim().length < 2) return setErrorMsg('Please enter the contact person name.');
    if (designation.trim().length < 2) return setErrorMsg('Please enter your designation.');
    if (phone.trim().length < LIMITS.PHONE_MIN) return setErrorMsg('Please enter a valid phone number.');
    if (!EMAIL_REGEX.test(email.trim())) return setErrorMsg('Please enter a valid email address.');
    if (city.trim().length < 2) return setErrorMsg('Please enter your city.');
    if (!consentAccepted) return setErrorMsg('Please accept the privacy notice and consent checkbox to proceed.');

    setSubmitting(true);
    try {
      const payload = {
        hospitalName: truncate(hospitalName, LIMITS.HOSPITAL_NAME_MAX),
        contactPerson: truncate(contactPerson, LIMITS.PERSON_NAME_MAX),
        designation: truncate(designation, LIMITS.DESIGNATION_MAX),
        phone: truncate(phone, LIMITS.PHONE_MAX),
        email: truncate(email.toLowerCase(), LIMITS.EMAIL_MAX),
        city: truncate(city, LIMITS.CITY_MAX),
        hospitalType,
        bedsCount: truncate(bedsCount, 40),
        doctorsCount: truncate(doctorsCount, 40),
        interestedModules: interestedModules.slice(0, LIMITS.MODULES_LIST_MAX),
        message: truncate(message, LIMITS.MESSAGE_MAX),
        inquiryType: 'demo',
        consentAccepted: true,
        status: 'new',
        createdAt: serverTimestamp(),
      };
      await addDoc(collection(db, 'demo_requests'), payload);
      setSubmitted(true);
    } catch (err) {
      setErrorMsg('We could not submit your request right now. Please verify your connection and try again.');
      handleFirestoreError(err, OperationType.CREATE, 'demo_requests');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white min-h-screen">
      {/* Hero Header */}
      <section className="bg-[#020B2D] text-white py-16">
        <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-sm font-medium text-[#12D9FF]">Product Demonstration</p>
            <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight leading-tight">
              Preview TAQVION HMS and book a tailored walkthrough.
            </h1>
            <p className="text-base text-slate-300 leading-relaxed">
              Explore illustrative workspaces below, open the live hosted preview directly, or request a personal demonstration configured around your hospital’s departments.
            </p>
          </div>
          <a
            href={LIVE_HMS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#12D9FF] text-[#020B2D] text-sm font-semibold hover:bg-[#3CE1FF] transition-colors whitespace-nowrap shrink-0"
          >
            Explore the Product
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* Narrated Pitch Video Walkthrough */}
      <PitchVideoSection
        id="demo-pitch-video"
        variant="dark"
        featured
        eyebrow="Featured Walkthrough"
        heading="Watch the TAQVION HMS overview before exploring live previews."
        description="A concise Hindi-narrated pitch with on-screen English labels covering hospital challenges, connected modules, and our future AI-assisted vision."
        onBookDemo={() =>
          document
            .getElementById('hospitalName')
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }
      />

      {/* Interactive Workspace Previews */}
      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 space-y-6">
          <div className="flex flex-wrap gap-1 p-1 bg-white border border-slate-200 rounded-xl w-fit">
            {DEMO_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#020B2D] text-white'
                    : 'text-slate-600 hover:text-[#020B2D]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <InteractivePreview
            kind={activeTab}
            title={`TAQVION HMS · ${DEMO_TABS.find((t) => t.id === activeTab)?.label}`}
          />
        </div>
      </section>

      {/* Request Personal Demonstration Form */}
      <section className="py-20 max-w-4xl mx-auto px-6">
        <div className="space-y-2 mb-10">
          <p className="text-sm font-medium text-[#007799]">Lead Registration</p>
          <h2 className="text-3xl font-semibold text-[#020B2D]">
            Request a Personal Demonstration
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Submissions are securely stored in our protected admin registry and used strictly to coordinate your product demonstration.
          </p>
        </div>

        {submitted ? (
          <div className="p-8 sm:p-10 rounded-2xl bg-[#E8FCFF]/50 border border-[#12D9FF]/60 space-y-4">
            <CheckCircle2 className="w-8 h-8 text-[#007799]" />
            <h3 className="text-2xl font-semibold text-[#020B2D]">
              Demonstration request received
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              Thank you, {contactPerson}. Our team at TAQVION AI &amp; Technology Agency has recorded your inquiry for <strong>{hospitalName}</strong> and will follow up to schedule your walkthrough.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href={LIVE_HMS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#020B2D] text-white text-sm font-semibold"
              >
                Launch Live HMS Preview
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setHospitalName('');
                  setContactPerson('');
                  setDesignation('');
                  setPhone('');
                  setEmail('');
                  setCity('');
                  setBedsCount('');
                  setDoctorsCount('');
                  setInterestedModules([]);
                  setMessage('');
                  setConsentAccepted(false);
                }}
                className="px-5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm font-medium text-[#020B2D] cursor-pointer"
              >
                Submit another inquiry
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 space-y-6"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="hospitalName" className="block text-sm font-medium text-[#020B2D] mb-1.5">
                  Hospital / Clinic Name *
                </label>
                <input
                  id="hospitalName"
                  type="text"
                  required
                  value={hospitalName}
                  onChange={(e) => setHospitalName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#007799] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="contactPerson" className="block text-sm font-medium text-[#020B2D] mb-1.5">
                  Contact Person *
                </label>
                <input
                  id="contactPerson"
                  type="text"
                  required
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#007799] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="designation" className="block text-sm font-medium text-[#020B2D] mb-1.5">
                  Designation *
                </label>
                <input
                  id="designation"
                  type="text"
                  required
                  placeholder="e.g. Medical Director, Administrator"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#007799] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-[#020B2D] mb-1.5">
                  Phone Number *
                </label>
                <input
                  id="phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#007799] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-[#020B2D] mb-1.5">
                  Email *
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#007799] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="city" className="block text-sm font-medium text-[#020B2D] mb-1.5">
                  City *
                </label>
                <input
                  id="city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#007799] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="hospitalType" className="block text-sm font-medium text-[#020B2D] mb-1.5">
                  Hospital Type *
                </label>
                <select
                  id="hospitalType"
                  value={hospitalType}
                  onChange={(e) => setHospitalType(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:border-[#007799] focus:outline-none"
                >
                  {HOSPITAL_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="bedsCount" className="block text-sm font-medium text-[#020B2D] mb-1.5">
                    Number of Beds
                  </label>
                  <input
                    id="bedsCount"
                    type="text"
                    placeholder="e.g. 50"
                    value={bedsCount}
                    onChange={(e) => setBedsCount(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#007799] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="doctorsCount" className="block text-sm font-medium text-[#020B2D] mb-1.5">
                    Doctors
                  </label>
                  <input
                    id="doctorsCount"
                    type="text"
                    placeholder="e.g. 12"
                    value={doctorsCount}
                    onChange={(e) => setDoctorsCount(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#007799] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-[#020B2D] mb-2">
                Interested Modules (optional)
              </p>
              <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto p-3 rounded-xl border border-slate-200 bg-[#F5F7FA]/60">
                {INTEREST_MODULE_OPTIONS.map((mod) => {
                  const selected = interestedModules.includes(mod);
                  return (
                    <button
                      key={mod}
                      type="button"
                      onClick={() => toggleModule(mod)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#020B2D] text-white border-[#020B2D]'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      {mod}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="message" className="block text-sm font-medium text-[#020B2D] mb-1.5">
                Message / Specific Requirements
              </label>
              <textarea
                id="message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your current workflow challenges, branch count, or timeline."
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#007799] focus:outline-none"
              />
            </div>

            <div className="p-4 rounded-xl bg-[#F5F7FA] border border-slate-200">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => setConsentAccepted(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-[#020B2D]"
                />
                <span className="text-xs text-slate-600 leading-relaxed">
                  <strong>Privacy Notice &amp; Consent:</strong> I authorize TAQVION AI &amp; Technology Agency to store and review the details submitted above strictly for scheduling a product demonstration and responding to this inquiry. No patient clinical data should be submitted through this form.
                </span>
              </label>
            </div>

            {errorMsg && (
              <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-8 py-3.5 rounded-lg bg-[#020B2D] text-white text-sm font-semibold hover:bg-[#0A1B52] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Submitting Request...' : 'Request a Personal Demonstration'}
            </button>
          </form>
        )}
      </section>
    </div>
  );
};
