'use client';

import { useRouter } from 'next/navigation';
import styling from '../page.module.css';

export default function TermsPage() {
  const router = useRouter();
  const today = new Date().toLocaleDateString();

  return (
    <div className={styling.page}>
      <main className={styling.main}>
        <h1 className={styling.modalTitle}>Terms and Conditions</h1>
        <p style={{ fontSize: '0.85rem', marginBottom: '12px', color: 'gray' }}>
          Last Updated: {today}
        </p>

        <div className={styling.TermsandConditions}>
          <h2>Terms and Conditions - Internship Website</h2>
           <p>
            By accessing or using <strong>Test Internship Website</strong> ("we," "our," or "us") 
            and its website ("Site"), you agree to comply with these Terms and Conditions. 
            If you do not agree, do not use the Site.
          </p>
          <h3>1. Eligibility</h3>
          <p>
            You must be at least 16 years old to use the Site. By using the Site, you confirm 
            that you have the legal capacity to enter into these Terms and comply with all applicable laws.
          </p>
          <h3>2. Account Registration</h3>
          <p>
            Some features require creating an account. You agree to provide accurate, current, 
            and complete information and to update it as needed. You are responsible for maintaining 
            the confidentiality of your login credentials and for all activities under your account. 
            Notify us immediately of any unauthorized use. We may suspend or terminate accounts that 
            contain false information or violate these Terms.
          </p>
          <p><strong>Test Account Info Example:</strong></p>
          <ul>
            <li>Username: <code>`testuser`</code></li>
            <li>Country: Lebanon</li>
          </ul>
          <h3>3. Use of the Site</h3>
          <p>
            You agree to use the Site lawfully and only for its intended purpose of connecting interns 
            and employers. You may not post false information, interfere with Site operations, access 
            others' accounts without permission, or violate applicable laws.
          </p>
          <h3>4. Internship Postings</h3>
          <p>
            Internship listings are submitted by third parties. We do not guarantee the accuracy, 
            reliability, or legality of any posting. Users are responsible for verifying the legitimacy 
            of internships and conducting their own due diligence.
          </p>
          <h3>5. Intellectual Property</h3>
          <p>
            All content on the Site, including text, graphics, logos, images, and software, is owned 
            or licensed by us and protected by intellectual property laws. You may not copy, reproduce, 
            modify, distribute, or create derivative works without our written permission.
          </p>
          <h3>6. Privacy</h3>
          <p>
            Personal information is collected and processed in accordance with our Privacy Policy. 
            By using the Site, you consent to the collection and use of your data as described in that policy.
          </p>
          <h3>7. Termination</h3>
          <p>
            We may suspend or terminate your access to the Site at any time for violating these Terms 
            or for any reason. Upon termination, you must stop using the Site and delete any content obtained from it.
          </p>
          <h3>8. Disclaimers</h3>
          <p>
            The Site is provided “as is” and “as available.” We do not guarantee uninterrupted or error-free 
            operation, or that the Site is secure or free from harmful components. We are not liable for any 
            loss or damage resulting from your use of the Site.
          </p>
          <h3>9. Limitation of Liability</h3>
          <p>
            To the fullest extent permitted by law, we and our affiliates are not liable for any indirect, 
            incidental, special, consequential, or punitive damages related to your use of the Site.
          </p>
          <h3>10. Indemnification</h3>
          <p>
            You agree to indemnify and hold harmless <strong>Test Internship Website</strong>, its affiliates, 
            officers, directors, employees, and agents from any claims, damages, or expenses (including legal fees) 
            arising from your use of the Site or your violation of these Terms.
          </p>
          <h3>11. Changes to Terms</h3>
          <p>
            We may update these Terms at any time by posting a revised version on the Site. Continued use of the 
            Site after changes are made constitutes your acceptance of the new Terms.
          </p>
          <h3>12. Governing Law</h3>
          <p>
            These Terms are governed by the laws of <strong>Lebanon</strong>. Any disputes shall be resolved in the 
            courts of <strong>Beirut, Lebanon</strong>.
          </p>
          <h3>13. Contact Information</h3>
          <p>
            For questions about these Terms, contact us at:{" "}
            <a href="mailto:test@example.com">test@example.com</a>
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
