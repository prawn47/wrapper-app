import type { Metadata } from 'next';
import { env } from '@/lib/env';

export const metadata: Metadata = {
  title: 'Terms of Service'
};

export default function TermsPage() {
  return (
    <div className="container prose max-w-4xl py-16 dark:prose-invert">
      <h1>Terms of Service</h1>
      <p>Effective date: {new Date().toLocaleDateString()}</p>
      <p>
        These Terms of Service (&quot;Terms&quot;) govern your access to and use of {env.APP_NAME}, operated by {env.COMPANY_NAME}
        (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;). The Services may be customised for different organisations or end users, so these Terms
        provide a template baseline. By creating an account, installing, or otherwise using the Services, you agree to be
        bound by these Terms and our Privacy Policy.
      </p>
      <h2>1. Eligibility and Accounts</h2>
      <p>
        You must be at least 18 years old, or the age of majority in your jurisdiction, to use the Services. When you
        register, you agree to provide accurate information and to keep your credentials confidential. You are
        responsible for all activity conducted under your account, including by users you invite or authorise.
      </p>
      <h2>2. Use of the Services</h2>
      <ul>
        <li>Use the Services only for lawful purposes and in accordance with all applicable laws and regulations.</li>
        <li>Do not interfere with or disrupt the integrity or performance of {env.APP_NAME} or its underlying infrastructure.</li>
        <li>Respect the rights of others and refrain from uploading content that is infringing, defamatory, or otherwise objectionable.</li>
        <li>
          Comply with usage limits or policies documented for each deployment, including any rate limits, AI usage caps, or
          content restrictions configured by administrators.
        </li>
      </ul>
      <h2>3. Subscriptions and Payments</h2>
      <p>
        If paid plans are enabled, fees will be disclosed at the time of purchase and are billed through integrated
        payment processors (for example, Stripe). Subscriptions renew automatically unless cancelled in accordance with
        the instructions provided in-app or by the billing provider. Refund requests are evaluated in line with
        requirements in {env.JURISDICTION} and any additional local consumer protections.
      </p>
      <h2>4. Third-Party Services</h2>
      <p>
        {env.APP_NAME} may integrate with third-party platforms (such as OpenAI, Twilio, Resend, or other APIs). We are
        not responsible for third-party services, and their terms and privacy policies govern your use of those features.
        By enabling an integration, you instruct {env.COMPANY_NAME} to share relevant data with the provider as needed to
        deliver the functionality.
      </p>
      <h2>5. Intellectual Property</h2>
      <p>
        {env.COMPANY_NAME} retains all rights, title, and interest in {env.APP_NAME}, including software, documentation,
        logos, and other associated intellectual property. You retain ownership of content you submit through the
        Services. By submitting content, you grant us a limited licence to host, process, transmit, and display the
        content solely for the purpose of providing the Services.
      </p>
      <h2>6. Confidentiality and Data Protection</h2>
      <p>
        Each party agrees to protect confidential information received from the other and to use it only for purposes of
        performing these Terms. We will process personal data in accordance with our Privacy Policy and any data
        protection agreements agreed with your organisation.
      </p>
      <h2>7. Suspension and Termination</h2>
      <p>
        We may suspend or terminate access if you breach these Terms, fail to pay fees, or if continued service would
        violate applicable law. You may terminate at any time by closing your account or uninstalling the deployment.
        Upon termination, your right to access the Services ceases, but obligations that by their nature should survive
        (including confidentiality, payment obligations, and indemnities) will remain in effect.
      </p>
      <h2>8. Disclaimers</h2>
      <p>
        The Services are provided on an &quot;as is&quot; and &quot;as available&quot; basis. {env.COMPANY_NAME} disclaims all warranties,
        whether express, implied, or statutory, including warranties of merchantability, fitness for a particular purpose,
        and non-infringement. We do not guarantee that {env.APP_NAME} will meet every requirement or operate without
        interruption or error.
      </p>
      <h2>9. Limitation of Liability</h2>
      <p>
        To the maximum extent permitted by law, {env.COMPANY_NAME} will not be liable for indirect, incidental,
        consequential, special, or exemplary damages, or for loss of revenue, profits, goodwill, data, or use. Our total
        liability under these Terms will not exceed the amounts paid to us for the Services in the twelve months preceding
        the event giving rise to the claim.
      </p>
      <h2>10. Indemnification</h2>
      <p>
        You agree to indemnify and hold harmless {env.COMPANY_NAME}, its affiliates, and personnel from any claims,
        damages, liabilities, and expenses (including reasonable legal fees) arising out of your use of the Services or
        your violation of these Terms or applicable law.
      </p>
      <h2>11. Governing Law and Disputes</h2>
      <p>
        These Terms are governed by the laws of {env.JURISDICTION}, without regard to conflict-of-law principles. Any
        disputes will be resolved in the courts located in that jurisdiction, unless the parties agree to an alternative
        dispute resolution method.
      </p>
      <h2>12. Changes to These Terms</h2>
      <p>
        We may update these Terms to reflect new features, legal requirements, or operational changes. When material
        updates occur, we will provide notice through the Services or by email. Continued use after the effective date of
        the updated Terms constitutes acceptance.
      </p>
      <h2>13. Contact</h2>
      <p>
        Questions about these Terms should be directed to {env.CONTACT_EMAIL}. {env.COMPANY_NAME} operates primarily from
        {env.JURISDICTION}, but regional contacts may be provided for specific deployments.
      </p>
    </div>
  );
}
