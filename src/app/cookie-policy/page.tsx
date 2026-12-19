import type { Metadata } from "next";
import { CookieContent } from "@/components/PrivacyContent";
import styles from "../privacy-policy/Policy.module.css";

export const metadata: Metadata = { title: "Cookie Policy", description: "Information about cookies, local storage, advertising technologies and privacy choices on Saltsnap websites.", alternates: { canonical: "/cookie-policy/" } };
export default function Page() { return <article className="detail"><header><p className="kicker">Trust &amp; transparency</p><h1>Cookie Policy</h1><p>Last updated: 19 December 2026</p></header><div className={styles.content}><CookieContent privacyPath="/privacy-policy/" publication={true}/></div></article>; }
