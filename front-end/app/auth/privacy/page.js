'use client';

import { useRouter } from 'next/navigation';
import styling from '../page.module.css';

export default function TermsPage() {
  const router = useRouter();
  const today = new Date().toLocaleDateString();

  return (
    <div className={styling.page}>
      <main className={styling.main}>
        <h1 className={styling.modalTitle}>Privacy Policy</h1>
        <p style={{ fontSize: '0.85rem', marginBottom: '12px', color: 'gray' }}>
          Last Updated: {today}
        </p>

        <div className={styling.TermsandConditions}>
  <h2>Privacy Policy - Test Internship Website</h2>

  <p>
    This Privacy Policy explains how <strong>Test Internship Website</strong> ("we," "our," or "us") 
    collects, uses, and protects your personal information. By using our website ("Site"), 
    you agree to the terms of this policy.
  </p>

  <h3>1. Information We Collect</h3>
  <p>We only collect the following personal information when you register an account:</p>
  <ul>
    <li><strong>Username</strong></li>
    <li><strong>Password</strong> (stored in a securely hashed format)</li>
  </ul>
  <p>We do not collect any additional personal information, cookies, or tracking data.</p>

  <h3>2. How We Use Your Information</h3>
  <p>We use the information you provide solely to:</p>
  <ul>
    <li>Create and manage your user account</li>
    <li>Maintain the security and integrity of the Site</li>
  </ul>
  <p>We do not use your data for marketing, advertising, or profiling.</p>

  <h3>3. Data Security</h3>
  <p>
    We take reasonable technical and organizational measures to protect your personal information. 
    Passwords are stored using industry-standard <strong>hashing algorithms</strong> to enhance security.
  </p>
  <p>
    However, no method of electronic storage or transmission over the internet is 100% secure, 
    and we cannot guarantee absolute security.
  </p>

  <h3>4. Data Sharing</h3>
  <p>We do <strong>not</strong> sell, rent, or share your personal data with any third parties.</p>

  <h3>5. Data Retention</h3>
  <p>
    We retain your information for as long as your account is active or as needed to provide our services. 
    You may request deletion of your account at any time.
  </p>

  <h3>6. User Rights</h3>
  <p>You have the right to:</p>
  <ul>
    <li>Access the personal information we hold about you</li>
    <li>Request correction or deletion of your data</li>
    <li>Withdraw your consent to our use of your data (by deleting your account)</li>
  </ul>
  <p>
    To exercise any of these rights, contact us at{" "}
    <a href="mailto:test@example.com">test@example.com</a>.
  </p>

  <h3>7. Children’s Privacy</h3>
  <p>
    Our Site is intended for users aged <strong>16 and older</strong>. We do not knowingly collect personal data from children under 16.
  </p>

  <h3>8. Hosting and Jurisdiction</h3>
  <p>
    Our website is hosted in <strong>Lebanon</strong>. By using the Site, you consent to the processing and storage of your data in Lebanon.
  </p>

  <h3>9. Changes to This Policy</h3>
  <p>
    We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated effective date. 
    Continued use of the Site after changes constitutes your acceptance of the updated policy.
  </p>

  <h3>10. Contact Us</h3>
  <p>
    If you have any questions about this Privacy Policy, please contact us at:{" "}
    <a href="mailto:test@example.com">test@example.com</a>.
  </p>
</div>
        <button
          className={styling.button}
          style={{ maxWidth: '200px' }}
          onClick={() => router.push('/auth?mode=register')}
        >
          Back to Sign Up
        </button>
      </main>
    </div>
  );
}
