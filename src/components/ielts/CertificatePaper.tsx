import { formatBand } from "@/lib/bands";
import { SKILLS, toCefr, type Certificate } from "@/lib/ielts";
import { Mark, vars } from "./art";

const NAMES = { listening: "Listening", reading: "Reading", writing: "Writing", speaking: "Speaking" };
const LAYERS = [330, 280, 232, 186, 142, 100, 60];

/** In English like all certificates, and by the calendar of Tashkent on every phone */
export const writeDate = (time: number) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Tashkent" }).format(time);
/** How high the step of a band is, between 0 and 1 */
export const toStep = (band: number) => Math.max(0.42, (band - 1) / 8);

/** The certificate itself. The page behind its QR code shows it too, so it needs nothing from the app */
export default function CertificatePaper({ certificate: { number, name, bands, takenAt }, qr, isSample }: { certificate: Certificate; qr?: { size: number; path: string } | null; isSample?: boolean }) {
  return (
    <article lang="en" className="el-paper">
      <svg viewBox="0 0 360 560" preserveAspectRatio="xMaxYMin slice" aria-hidden className="el-layers">
        {LAYERS.map((radius, i) => (
          <circle key={radius} cx="350" cy="16" r={radius} fill="#ff8a5c" fillOpacity={0.05 + i * 0.012} stroke="#fff" strokeWidth="1.5" />
        ))}
      </svg>
      <p className="el-brand">
        <Mark size={28} />
        ELEVEL
      </p>
      <h1>ELEVEL Mock Test Certificate</h1>
      <strong className="el-not">Not an official IELTS result</strong>
      <p className="el-candidate">
        Candidate<b>{name}</b>
      </p>
      <div className="el-score">
        <p>
          Overall band<b className="el-num">{formatBand(bands.overall)}</b>
          CEFR level <strong>{toCefr(bands.overall)}</strong>
        </p>
        <ul>
          {SKILLS.map((skill) => (
            <li key={skill} className="el-num" style={vars({ "--v": toStep(bands[skill]) })}>
              {formatBand(bands[skill])}
              <span>{NAMES[skill]}</span>
            </li>
          ))}
        </ul>
      </div>
      <footer>
        <dl>
          <dt>Test date</dt>
          <dd className="el-num">{writeDate(takenAt)}</dd>
          <dt>Number</dt>
          <dd className="el-num">{number}</dd>
          {qr !== undefined && (
            <>
              <dt>Check</dt>
              <dd>Scan the code</dd>
            </>
          )}
        </dl>
        {qr && (
          <svg viewBox={`0 0 ${qr.size} ${qr.size}`} shapeRendering="crispEdges" role="img" aria-label="QR">
            <path d={qr.path} fill="#3b1a14" />
          </svg>
        )}
      </footer>
      {isSample && (
        <span aria-hidden className="el-sample">
          SAMPLE
        </span>
      )}
      <span aria-hidden className="el-shine" />
    </article>
  );
}
