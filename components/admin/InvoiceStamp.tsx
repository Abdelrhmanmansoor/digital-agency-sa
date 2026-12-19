/* الختم الإلكتروني: يُرسم ببيانات الفاتورة نفسها (رقمها وتاريخها) فلا يصلح
   لفاتورة أخرى، ويظهر باهتًا خلف التوقيع كما يظهر ختم الوكالة على الورق.
   ليس شعارًا حكوميًا ولا يدّعي اعتمادًا من جهة رسمية. */
export default function InvoiceStamp({
  number,
  date,
  size = 132,
}: {
  number: string;
  date: string;
  size?: number;
}) {
  const shortDate = date || "";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      role="img"
      aria-label={`ختم إلكتروني للفاتورة ${number}`}
      style={{ transform: "rotate(-7deg)", opacity: 0.92 }}
    >
      <defs>
        <path id="stamp-arc-top" d="M 80,80 m -58,0 a 58,58 0 1,1 116,0" fill="none" />
      </defs>
      <circle cx="80" cy="80" r="76" fill="none" stroke="#725200" strokeWidth="2.4" />
      <circle cx="80" cy="80" r="70" fill="none" stroke="#725200" strokeWidth="0.9" />
      <text fill="#725200" fontSize="9.6" fontWeight="700" letterSpacing="1.6" fontFamily="Arial, sans-serif">
        <textPath href="#stamp-arc-top" startOffset="50%" textAnchor="middle">
          SOLIMANX · سليمان · فاتورة معتمدة
        </textPath>
      </text>
      <text x="80" y="72" textAnchor="middle" fill="#725200" fontSize="15" fontWeight="800" fontFamily="Arial, sans-serif">
        سليمان
      </text>
      <line x1="42" y1="80" x2="118" y2="80" stroke="#725200" strokeWidth="0.9" />
      <text x="80" y="95" textAnchor="middle" fill="#725200" fontSize="9" fontFamily="'Space Mono', monospace" letterSpacing="0.6">
        {number}
      </text>
      <text x="80" y="108" textAnchor="middle" fill="#725200" fontSize="8" fontFamily="Arial, sans-serif">
        {shortDate}
      </text>
      <text x="80" y="126" textAnchor="middle" fill="#725200" fontSize="8.4" fontFamily="Arial, sans-serif" letterSpacing="0.4">
        ختم إلكتروني
      </text>
    </svg>
  );
}
