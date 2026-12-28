import type { Metadata } from "next";
import CertificatePaper from "@/components/ielts/CertificatePaper";
import { Icon, Mark } from "@/components/ielts/art";
import { findCertificate } from "@/lib/ielts/certificates";

export const runtime = "edge";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "ELEVEL Mock Test Certificate" };

/** Where the QR code of a certificate leads. Everybody who has the number can see it */
export default async function CertificatePage({ params }: { params: { number: string } }) {
  const certificate = await findCertificate(params.number.toUpperCase());
  return (
    <main lang="en" className="el-verify">
      {certificate ? (
        <>
          <p className="el-genuine">
            <Icon name="check" size={20} width={2.6} />
            Issued by ELEVEL
          </p>
          <CertificatePaper certificate={certificate} />
          <p>Practice exam in the Telegram app ELEVEL. Not connected with IELTS, the British Council, IDP or Cambridge.</p>
        </>
      ) : (
        <>
          <Mark size={96} />
          <h1>Certificate not found</h1>
          <p>Check the number: {params.number.slice(0, 24)}</p>
        </>
      )}
    </main>
  );
}
