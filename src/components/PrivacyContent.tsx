import Link from "next/link";

type Props = { privacyPath: string; publication: boolean };

const email = <a href="mailto:hello@saltsnap.com">hello@saltsnap.com</a>;
const googlePrivacy = <a href="https://policies.google.com/privacy">Google Privacy Policy</a>;
const googlePartners = <a href="https://policies.google.com/technologies/partner-sites">how Google uses information from partner sites and apps</a>;

export function PrivacyContent({ publication }: Pick<Props, "publication">) {
  return <>
    <section><h2>1. Who we are and what this policy covers</h2>
      <p>Saltsnap Media Private Limited (“Saltsnap”, “we”, “us”) operates <a href="https://saltsnap.com/">saltsnap.com</a>, our digital publication, and <a href="https://about.saltsnap.com/">about.saltsnap.com</a>, our company, creative services and marketing website. This policy explains how we handle personal information across these public websites.</p>
      <p>{publication ? "This website publishes articles, interviews, founder stories and other editorial content." : "This website showcases our services, creators, videos and brand work, and allows visitors to contact us about collaborations."} Separate contractual privacy terms may apply to clients or users of standalone products, including Saltsnap CRM. This notice does not replace those terms.</p>
    </section>
    <section><h2>2. Information we collect</h2>
      <p>When you contact us, we may receive your name, email address, phone number, company, service interests, budget and messages. We may also receive information you provide for interviews, editorial submissions, partnerships or requests to correct published material.</p>
      <p>Website infrastructure and service providers may process IP addresses, browser and device information, pages visited, referring URLs, dates and times, and technical or security logs. Search queries may be processed to return relevant articles. We may receive information from public sources, interviewees, business partners and third-party platforms when relevant to our work.</p>
      <p>Do not send confidential financial, identity or other sensitive information through general enquiry forms unless specifically required through an appropriate secure channel.</p>
    </section>
    <section><h2>3. How we use personal information</h2>
      <ul><li>Operate, maintain and secure our websites, deliver content and respond to searches.</li><li>Answer enquiries, manage collaborations, provide agreed services and maintain business records.</li><li>Research, verify, produce and publish stories, interviews and other media.</li><li>Prevent spam, abuse and technical problems; comply with legal obligations and resolve disputes.</li><li>Where enabled and permitted, understand website performance, deliver advertising or send communications requested by you.</li></ul>
      <p>We process information as permitted by applicable law, including with consent where required and for other lawful purposes. Providing optional information is your choice, although we may be unable to fulfil a request without necessary details.</p>
    </section>
    <section><h2>4. Cookies and similar technologies</h2>
      <p>Cookies, local storage, pixels, web beacons and comparable technologies may be used for site functionality, preferences, security, embedded content and, where enabled, measurement or advertising. Our websites remember your selected light or dark appearance using browser local storage.</p>
      <p>See our <Link href="/cookie-policy/">Cookie Policy</Link> for purposes, third-party technologies and available choices. We will seek consent for non-essential technologies where required by applicable law.</p>
    </section>
    <section><h2>5. Google Analytics and measurement</h2>
      <p>If Google Analytics or another measurement service is enabled, it may collect information such as device and browser details, approximate location, pages visited, interactions and identifiers to help us understand site usage. Such services are subject to their configuration, applicable consent requirements and their providers’ policies.</p>
      <p>See the {googlePrivacy} and <a href="https://tools.google.com/dlpage/gaoptout">Google Analytics opt-out browser add-on</a>. Describing this possible use does not mean analytics is currently enabled on these websites.</p>
    </section>
    <section><h2>6. Google AdSense and advertising</h2>
      <p>If we enable Google AdSense or other advertising services, Google and third-party advertising vendors may use cookies, web beacons, IP addresses, device or browser identifiers and other information to deliver, measure and personalize advertisements, including based on previous visits to this or other websites, where permitted.</p>
      <p>Information may be collected, shared or used by advertising partners when ads are served. Non-personalized advertisements may still use technologies for limited purposes such as frequency capping, reporting and fraud prevention. Where required, we will obtain consent before enabling relevant advertising technologies.</p>
      <p>Read {googlePartners}. Manage Google advertising preferences through <a href="https://myadcenter.google.com/">My Ad Center</a>, or use <a href="https://www.aboutads.info/choices/">industry advertising opt-out tools</a> where available. This section describes potential advertising arrangements and is not a statement that ads are currently enabled.</p>
    </section>
    <section><h2>7. Sponsored content and business relationships</h2>
      <p>Our websites may publish paid partnerships, sponsored stories and promotional content. We may process contact and campaign information for these arrangements. Commercial relationships do not automatically give partners access to private reader information. See our <a href="https://about.saltsnap.com/sponsored-content-policy/">Sponsored Content Policy</a> for disclosure standards.</p>
    </section>
    <section><h2>8. Sharing information and service providers</h2>
      <p>We may share information as necessary with hosting, content management, email delivery, security, professional advisers and other service providers; with collaborators where needed for an agreed project; or with authorities where legally required. Enquiry submissions are delivered to our business mailbox through an email service. Editorial content is managed through our publishing infrastructure.</p>
      <p>We may disclose information in connection with a lawful business transfer, subject to appropriate safeguards. Any third-party advertising or measurement processing is described above.</p>
    </section>
    <section><h2>9. International processing</h2>
      <p>Our service providers may process information in India or other countries. We handle cross-border transfers in accordance with applicable restrictions and safeguards. Third-party platforms may have their own processing locations and privacy practices.</p>
    </section>
    <section><h2>10. Retention and security</h2>
      <p>We retain information for as long as reasonably needed for its purpose, including enquiries, contracts, editorial records, security, legal obligations and dispute resolution. Retention may differ by information type and obligation. We aim to delete or appropriately anonymize information when it is no longer needed, subject to legitimate retention requirements.</p>
      <p>We aim to use reasonable administrative and technical safeguards to protect personal information. No internet transmission or storage system can be guaranteed completely secure. We will investigate suspected personal data breaches and notify affected individuals and authorities as required by applicable law.</p>
    </section>
    <section><h2>11. Your privacy rights and choices</h2>
      <p>Subject to applicable law, you may request access to information about your personal data, correction, completion or updating, erasure, and information about how it is processed and shared. Where processing depends on consent, you may withdraw that consent. You may also seek grievance redressal, nominate another individual to exercise rights where applicable, or use available regulatory complaint processes.</p>
      <p>To exercise a right, email {email} with the subject “Privacy Request”. Please identify the website and the nature of your request. We may ask for proportionate verification of identity and will respond within applicable time limits. Certain requests may be limited by legal obligations, the rights of others or lawful editorial and recordkeeping needs. Withdrawal does not invalidate earlier lawful processing.</p>
    </section>
    <section><h2>12. Children’s privacy</h2>
      <p>Our public websites are intended for general audiences and are not designed to solicit personal information directly from children. Where we process children’s personal data, including for editorial or production work, we will follow applicable legal requirements for parental or guardian consent and other protections. If you believe a child has provided information improperly, contact us so we can review it.</p>
    </section>
    <section><h2>13. External websites, embeds and social media</h2>
      <p>Articles and videos may link to or embed third-party content, including YouTube, Instagram, Google Drive and other platforms. Their servers may receive your IP address and device information or use cookies when content loads or is played. Those platforms are governed by their own privacy policies, which we encourage you to review. We do not control their independent processing.</p>
    </section>
    <section><h2>14. Newsletters, submissions and public content</h2>
      <p>If we provide newsletter subscriptions, we will use the details you supply to send requested communications, with an unsubscribe option for marketing messages. Transactional replies to enquiries may still be sent when necessary.</p>
      <p>Information intentionally submitted for publication, such as names, biographies, quotations, interviews, photographs and public comments, may appear in published material and be accessible to search engines and third parties. We handle editorial correction and removal requests in accordance with applicable law and our editorial policies. Do not submit third-party information without appropriate authority.</p>
      <p>Read our <a href="https://about.saltsnap.com/editorial-policy/">Editorial Policy</a> and <a href="https://about.saltsnap.com/corrections-policy/">Corrections Policy</a>.</p>
    </section>
    <section><h2>15. Automated processing and browser preferences</h2>
      <p>We may use automated tools to operate the site, return search results, detect spam or support editorial workflows. If we introduce automated processing that materially affects individuals, we will provide relevant information and safeguards as required. Advertising and measurement preferences can be managed using the tools described in the <Link href="/cookie-policy/">Cookie Policy</Link>.</p>
    </section>
    <section><h2>16. Contact, grievances and applicable law</h2>
      <p>For privacy questions, complaints and requests, contact Saltsnap Media Private Limited at {email}. Please use “Privacy Request” or “Privacy Grievance” in the subject so we can route the matter appropriately. You can also use our <a href="https://about.saltsnap.com/contact/">contact page</a>.</p>
      <p>This policy is intended to reflect applicable Indian privacy and data protection law, including the Digital Personal Data Protection Act, 2023 and its rules as they come into force, and other applicable requirements. It does not limit rights that cannot lawfully be excluded.</p>
    </section>
    <section><h2>17. Changes to this policy</h2>
      <p>We may revise this policy as our websites, services or legal requirements change. The updated date will appear on the policy page. Where required, we will provide further notice or obtain renewed consent.</p>
      <p>Related: <Link href="/cookie-policy/">Cookie Policy</Link> · <a href="https://about.saltsnap.com/terms/">Terms &amp; Conditions</a></p>
    </section>
  </>;
}

export function CookieContent({ privacyPath }: Props) {
  return <>
    <section><h2>What this policy covers</h2><p>This Cookie Policy applies to saltsnap.com and about.saltsnap.com. It explains how Saltsnap Media Private Limited uses cookies and similar technologies such as browser storage, pixels and web beacons. Read it with our <Link href={privacyPath}>Privacy Policy</Link>.</p></section>
    <section><h2>Essential functions and preferences</h2><p>Our sites use browser local storage to remember your light or dark theme preference (the keys are “saltsnap-theme” on the publication and “theme” on the company website). These preferences persist until changed or cleared. Website infrastructure may also use necessary technologies to provide security and core functionality.</p></section>
    <section><h2>Third-party content</h2><p>Embedded videos or media from YouTube, Instagram, Google Drive and other services may use their own cookies or similar technologies when loaded or played. See their respective privacy policies and settings. Some embeds are loaded only after you choose to play them.</p></section>
    <section><h2>Analytics and advertising, if enabled</h2><p>Measurement tools such as Google Analytics may use cookies and identifiers to understand visits and interactions. Google AdSense and other advertising vendors may use cookies, pixels, IP addresses or other identifiers to show and measure ads, including personalized ads where permitted. These categories are conditional on the service being enabled; this notice does not establish that those technologies are currently deployed.</p><p>See {googlePartners} and the {googlePrivacy}. We will obtain consent for non-essential technologies where required.</p></section>
    <section><h2>Manage your choices</h2><p>You can block or delete cookies, clear local storage and adjust tracking preferences in your browser settings. Blocking certain technologies may affect functionality or embedded content. Where a consent interface is required and provided, use it to manage or withdraw your choices.</p><ul><li><a href="https://myadcenter.google.com/">Google My Ad Center</a></li><li><a href="https://tools.google.com/dlpage/gaoptout">Google Analytics opt-out add-on</a></li><li><a href="https://www.aboutads.info/choices/">Advertising opt-out tools</a></li></ul></section>
    <section><h2>Contact and updates</h2><p>For questions or requests about these technologies, contact {email}. We may update this notice as our website technologies change.</p></section>
  </>;
}
