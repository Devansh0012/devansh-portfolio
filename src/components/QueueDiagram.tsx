function Jobs({ tenants, y }: { tenants: string; y: number }) {
  return tenants.split("").map((tenant, index) => (
    <g
      key={index}
      transform={`translate(${266 - (tenants.length - index) * 30} ${y})`}
      className={tenant === "A" ? "text-accent" : "text-positive"}
    >
      <rect width="23" height="23" stroke="currentColor" fill="currentColor" fillOpacity=".13" />
      <text x="11.5" y="16.5" textAnchor="middle" fill="currentColor">
        {tenant}
      </text>
    </g>
  ));
}

export default function QueueDiagram() {
  return (
    <figure className="mx-auto w-full max-w-lg">
      <svg
        viewBox="0 0 442 210"
        className="w-full font-mono text-[14px]"
        role="img"
        aria-label="A slow job blocks both tenants in a shared queue. After splitting the queue, tenant B continues processing."
      >
        <defs>
          <pattern
            id="slow-job"
            width="5"
            height="5"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(38)"
          >
            <path d="M0 0V5" className="stroke-accent" strokeWidth="2.5" />
          </pattern>
        </defs>
        <g className="fill-muted">
          <text x="10" y="24">
            Shared queue
          </text>
          <text x="10" y="118">
            Per tenant
          </text>
        </g>
        <g fill="none" className="stroke-muted">
          <path d="M10 34H310M10 71H310M10 127H310M10 164H310M10 201H310" />
          <path d="M10 91H430" strokeDasharray="2 5" />
        </g>
        <Jobs tenants="BAABBAB" y={41} />
        <Jobs tenants="AAA" y={134} />
        <Jobs tenants="BBBB" y={171} />
        {[41, 134].map((y) => (
          <g key={y} transform={`translate(0 ${y})`}>
            <rect x="266" width="39" height="23" fill="url(#slow-job)" className="stroke-accent" />
            <path d="M317 11H334M334 2V20" className="stroke-accent" strokeWidth="2" />
            <text x="345" y="16" className="fill-accent">
              Blocked
            </text>
          </g>
        ))}
        <path
          d="M295 182H336M330 177L337 182L330 187"
          fill="none"
          className="stroke-positive"
          strokeWidth="1.5"
        />
        <text x="345" y="187" className="fill-positive">
          Running
        </text>
      </svg>
      <figcaption className="mt-3 text-center font-serif italic text-muted">
        With separate queues, B can run while A waits.
      </figcaption>
    </figure>
  );
}
