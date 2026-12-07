import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";
import { privacy } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy · Flyndev",
  description: "What flyndev.com does with your data: no cookies, no analytics, and only what you choose to send us.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage
      index="PR"
      label="Privacy"
      title={
        <>
          Your data, <span className="accent">grounded.</span>
        </>
      }
      intro="What this site knows about you, what we do with anything you send us, and how to make us forget it."
      doc={privacy}
    />
  );
}
