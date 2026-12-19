import type { Metadata } from "next";
import { PrivacyContent } from "@/components/PrivacyContent";
import styles from "../privacy-policy/Policy.module.css";

export const metadata: Metadata = { title: "Privacy Policy", description: "How Saltsnap collects, uses and protects personal information across its websites.", alternates: { canonical: "/privacy-policy/" } };
export default function Page() { return <article className="detail"><header><p className="kicker">Trust &amp; transparency</p><h1>Privacy Policy</h1><p>Last updated: 19 December 2026</p></header><div className={styles.content}><PrivacyContent publication={true}/></div></article>; }
