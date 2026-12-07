import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";
import { terms } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Terms · Flyndev",
  description: "The terms for using flyndev.com, and a plain summary of how Flyndev projects are agreed, paid for and handed over.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage
      index="TC"
      label="Terms"
      title={
        <>
          The rules of the <span className="accent">air.</span>
        </>
      }
      intro="The terms for using this site, and a plain summary of how every Flyndev project is agreed, paid for and handed over."
      doc={terms}
    />
  );
}
