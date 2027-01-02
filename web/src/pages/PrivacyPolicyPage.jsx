import React, { use, useEffect, useState } from 'react';

const SECTIONS = [
  { id: "overview", title: "1. Overview" },
  { id: "data-collected", title: "2. Personal Data We Collect" },
  { id: "how-we-use", title: "3. How We Use Your Data" },
  { id: "auth-future", title: "4. Authentication & Google Login" },
  { id: "sharing", title: "5. Sharing & Disclosure" },
  { id: "retention", title: "6. Data Retention & Deletion" },
  { id: "age-policy", title: "7. Age Requirement (18+ Only)" },
  { id: "security", title: "8. Security & Breach Notice" },
  { id: "transfers", title: "9. Cross-Border Transfers" },
  { id: "rights", title: "10. Your Rights" },
  { id: "contact", title: "11. Grievance Officer & Contact" },
  { id: "updates", title: "12. Policy Updates" },
];

export function PrivacyPolicyPage() {
  const [activeSection, setActiveSection] = useState("overview");

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 140;
      for (let i = SECTIONS.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTIONS[i].id);
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSection(SECTIONS[i].id);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveSection(id);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased selection:bg-rose-100 selection:text-rose-900">
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
          <div className="max-w-3xl">
            <span className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700">
              Privacy Policy
            </span>
            <p className="mt-4 mb-3 inline-flex items-center gap-2 text-sm font-semibold text-rose-600">
              <span className="h-2 w-2 rounded-full bg-rose-600" />
              Legal Documentation • 18+ Platform
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              Privacy Policy for{" "}
              <span className="text-rose-600">Sticked</span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              We value your privacy. This policy explains what personal data we
              collect, why we process it, how we protect it, and how you can
              exercise your rights under India’s{" "}
              <strong className="font-semibold text-slate-900">
                Digital Personal Data Protection (DPDP) Act, 2023
              </strong>{" "}
              and{" "}
              <strong className="font-semibold text-slate-900">
                DPDP Rules, 2025
              </strong>
              .
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm text-slate-500">
              <span className="rounded-md bg-slate-100 px-3 py-1.5 font-medium text-slate-700">
                Effective Date: January 1, 2027
              </span>
              <span className="rounded-md bg-slate-100 px-3 py-1.5 font-medium text-slate-700">
                Last Updated: January 1, 2027
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <main className="mx-auto max-w-6xl px-1 py-10 sm:px-2 lg:px-4 lg:py-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Sidebar Table of Contents (Desktop) */}
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                On This Page
              </h2>
              <nav className="space-y-1">
                {SECTIONS.map((section) => {
                  const isActive = activeSection === section.id;
                  return (
                    <button
                      key={section.id}
                      onClick={() => scrollToSection(section.id)}
                      className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                        isActive
                          ? "bg-rose-50 font-semibold text-rose-700"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      }`}
                    >
                      {section.title}
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* Policy Content */}
          <article className="space-y-8 lg:col-span-9">
            {/* 1. Overview */}
            <section
              id="overview"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
            >
              <h2 className="text-xl font-bold text-slate-900">1. Overview</h2>
              <p className="mt-3 leading-relaxed text-slate-600">
                Welcome to <strong className="text-slate-900">Sticked</strong>{" "}
                (“we,” “our,” or “us”), operated by{" "}
                <strong className="text-slate-900">
                  [Your Company / Legal Name]
                </strong>
                . By creating an account or using Sticked, you agree to the
                collection and use of your personal data as described in this
                Privacy Policy. You are a “Data Principal” under applicable
                Indian data protection law.
              </p>
            </section>

            {/* 2. Personal Data We Collect */}
            <section
              id="data-collected"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
            >
              <h2 className="text-xl font-bold text-slate-900">
                2. Personal Data We Collect
              </h2>
              <p className="mt-3 leading-relaxed text-slate-600">
                Depending on how you use Sticked, we may collect the following
                categories of personal data:
              </p>
              <ul className="mt-4 space-y-3 text-slate-600">
                <li className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  <span>
                    <strong className="text-slate-900">
                      Account &amp; Registration Information:
                    </strong>{" "}
                    Full name, username, email address, password (stored securely
                    as a cryptographic hash), date of birth (to verify you are
                    18+), profile picture, and bio.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  <span>
                    <strong className="text-slate-900">
                      User-Generated Content:
                    </strong>{" "}
                    Posts, images, videos, comments, likes, and any other media
                    or text you choose to share on Sticked.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  <span>
                    <strong className="text-slate-900">
                      Device &amp; Technical Data:
                    </strong>{" "}
                    IP address, browser type, operating system, device model,
                    session timestamps, and error/crash logs.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  <span>
                    <strong className="text-slate-900">
                      Usage &amp; Interaction Data:
                    </strong>{" "}
                    Accounts you follow, content you interact with, and basic
                    in-app activity needed to keep your feed functional.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  <span>
                    <strong className="text-slate-900">
                      Cookies &amp; Authentication Tokens:
                    </strong>{" "}
                    Essential cookies or secure HttpOnly tokens used strictly to
                    keep you logged in and protect your session.
                  </span>
                </li>
              </ul>
            </section>

            {/* 3. How We Use Your Data */}
            <section
              id="how-we-use"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
            >
              <h2 className="text-xl font-bold text-slate-900">
                3. How We Use Your Data
              </h2>
              <p className="mt-3 leading-relaxed text-slate-600">
                We process your personal data only for specific, lawful purposes
                with your consent or as permitted by law:
              </p>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  {
                    title: "Account & Service Delivery",
                    desc: "Creating your profile, authenticating logins, and enabling social features.",
                  },
                  {
                    title: "Safety & Moderation",
                    desc: "Detecting spam, abuse, fake accounts, and enforcing Community Guidelines.",
                  },
                  {
                    title: "Essential Communications",
                    desc: "Sending email verifications, password resets, and security alerts.",
                  },
                  {
                    title: "Performance & Legal Compliance",
                    desc: "Fixing bugs, improving reliability, and responding to lawful requests.",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <h3 className="font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">{item.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* 4. Authentication & Google Login */}
            <section
              id="auth-future"
              className="scroll-mt-24 rounded-2xl border border-rose-200 bg-rose-50/40 p-6 shadow-sm sm:p-8"
            >
              <h2 className="text-xl font-bold text-slate-900">
                4. Authentication &amp; Future Google Login
              </h2>
              <p className="mt-3 leading-relaxed text-slate-600">
                Currently, Sticked supports{" "}
                <strong className="text-slate-900">
                  custom user registration and email-based login
                </strong>
                . We store your password in hashed form and never store
                plain-text passwords.
              </p>
              <p className="mt-3 leading-relaxed text-slate-600">
                <strong className="text-slate-900">
                  Planned Google Sign-In Integration:
                </strong>{" "}
                In the future, we may introduce{" "}
                <strong className="text-slate-900">
                  Sign in with Google (OAuth 2.0)
                </strong>
                . When you choose to log in using Google, we will receive only
                the basic profile details you authorize (such as your name,
                verified email address, and profile picture URL). We will not
                access your Google Contacts, Gmail, or Google Drive, and any
                Google user data will be used strictly for authentication and
                profile creation.
              </p>
            </section>

            {/* 5. Sharing & Disclosure */}
            <section
              id="sharing"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
            >
              <h2 className="text-xl font-bold text-slate-900">
                5. Sharing &amp; Disclosure of Data
              </h2>
              <p className="mt-3 leading-relaxed text-slate-600">
                We <strong className="text-slate-900">do not sell</strong> your
                personal data. We may share it only with:
              </p>
              <ul className="mt-4 space-y-2.5 text-slate-600">
                <li className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  <span>
                    <strong className="text-slate-900">Other Users:</strong>{" "}
                    Public posts, username, display name, and profile photo you
                    choose to make visible.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  <span>
                    <strong className="text-slate-900">
                      Service Providers (Data Processors):
                    </strong>{" "}
                    Cloud hosting, database, email delivery, and media storage
                    providers acting under confidentiality and security
                    obligations.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  <span>
                    <strong className="text-slate-900">
                      Legal Authorities:
                    </strong>{" "}
                    When required by applicable law, court order, or valid
                    government request.
                  </span>
                </li>
              </ul>
            </section>

            {/* 6. Retention & Deletion */}
            <section
              id="retention"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
            >
              <h2 className="text-xl font-bold text-slate-900">
                6. Data Retention &amp; Account Deletion
              </h2>
              <p className="mt-3 leading-relaxed text-slate-600">
                We keep your personal data only while your account is active or
                as needed to provide Sticked. If you request account deletion,
                we will permanently erase your personal data within{" "}
                <strong className="text-slate-900">30 days</strong>, except
                where retention is legally required. For inactive accounts
                subject to statutory erasure timelines, we will notify you at
                least <strong className="text-slate-900">48 hours</strong> in
                advance before deleting your data.
              </p>
            </section>

            {/* 7. Age Requirement */}
            <section
              id="age-policy"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
            >
              <h2 className="text-xl font-bold text-slate-900">
                7. Age Requirement (18+ Only)
              </h2>
              <p className="mt-3 leading-relaxed text-slate-600">
                Sticked is strictly intended for individuals who are{" "}
                <strong className="text-slate-900">
                  18 years of age or older
                </strong>
                . We do not knowingly collect personal data from anyone under
                18. If we learn that an account belongs to someone under 18, we
                will promptly suspend the account and delete the associated
                personal data.
              </p>
            </section>

            {/* 8. Security & Breach Notice */}
            <section
              id="security"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
            >
              <h2 className="text-xl font-bold text-slate-900">
                8. Data Security &amp; Breach Notification
              </h2>
              <p className="mt-3 leading-relaxed text-slate-600">
                We protect your data using reasonable technical and
                organizational safeguards, including HTTPS encryption in
                transit, hashed passwords, secure session handling, and strict
                access controls. In the unlikely event of a personal data
                breach, we will notify affected users and the{" "}
                <strong className="text-slate-900">
                  Data Protection Board of India
                </strong>{" "}
                as required by law.
              </p>
            </section>

            {/* 9. Cross-Border Transfers */}
            <section
              id="transfers"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
            >
              <h2 className="text-xl font-bold text-slate-900">
                9. Cross-Border Data Transfers
              </h2>
              <p className="mt-3 leading-relaxed text-slate-600">
                Your data may be hosted or processed on servers located outside
                India depending on our cloud infrastructure provider. All
                transfers comply with applicable Indian data protection laws and
                government notifications.
              </p>
            </section>

            {/* 10. Your Rights */}
            <section
              id="rights"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
            >
              <h2 className="text-xl font-bold text-slate-900">
                10. Your Rights as a Data Principal
              </h2>
              <p className="mt-3 leading-relaxed text-slate-600">
                Under the DPDP Act, 2023, you have the right to:
              </p>
              <ul className="mt-4 space-y-2.5 text-slate-600">
                <li className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  <span>
                    <strong className="text-slate-900">Access:</strong> Request
                    a summary of your personal data and how it is shared.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  <span>
                    <strong className="text-slate-900">
                      Correction &amp; Erasure:
                    </strong>{" "}
                    Update inaccurate information or delete your account and
                    data.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  <span>
                    <strong className="text-slate-900">
                      Withdraw Consent:
                    </strong>{" "}
                    Withdraw your consent at any time via account settings or
                    email.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  <span>
                    <strong className="text-slate-900">Nominate:</strong>{" "}
                    Nominate another person to exercise your rights in the event
                    of death or incapacity.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  <span>
                    <strong className="text-slate-900">
                      Grievance Redressal:
                    </strong>{" "}
                    File a complaint with our Grievance Officer and escalate to
                    the Data Protection Board of India if unresolved.
                  </span>
                </li>
              </ul>
            </section>

            {/* 11. Grievance Officer & Contact */}
            <section
              id="contact"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
            >
              <h2 className="text-xl font-bold text-slate-900">
                11. Grievance Officer &amp; Contact Information
              </h2>
              <p className="mt-3 leading-relaxed text-slate-600">
                If you have questions, requests, or privacy complaints, please
                reach out to our Grievance Officer:
              </p>
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700 space-y-2">
                <p>
                  <strong className="text-slate-900">Name:</strong> [Grievance
                  Officer Name]
                </p>
                <p>
                  <strong className="text-slate-900">App / Company:</strong>{" "}
                  Sticked — [Your Company / Legal Name]
                </p>
                <p>
                  <strong className="text-slate-900">Address:</strong> [Business
                  Address, City, State, PIN, India]
                </p>
                <p>
                  <strong className="text-slate-900">Email:</strong>{" "}
                  <a
                    href="mailto:privacy@sticked.app"
                    className="font-medium text-rose-600 hover:text-rose-700 hover:underline"
                  >
                    privacy@sticked.app
                  </a>
                </p>
                <p className="text-slate-500 pt-1">
                  We aim to acknowledge requests promptly and resolve grievances
                  within 90 days (or earlier if required by applicable rules).
                </p>
              </div>
            </section>

            {/* 12. Updates */}
            <section
              id="updates"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
            >
              <h2 className="text-xl font-bold text-slate-900">
                12. Changes to This Privacy Policy
              </h2>
              <p className="mt-3 leading-relaxed text-slate-600">
                We may update this Privacy Policy from time to time (for
                example, when we launch Google Sign-In or new features). When we
                make material changes, we will notify you through the app or by
                email before the updated policy takes effect.
              </p>
            </section>
          </article>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Sticked. All rights reserved.</p>
          <p>
            Questions? Contact{" "}
            <a
              href="mailto:privacy@sticked.app"
              className="font-medium text-rose-600 hover:text-rose-700 hover:underline"
            >
              privacy@sticked.app
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}