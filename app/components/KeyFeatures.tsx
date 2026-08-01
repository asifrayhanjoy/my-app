import Link from "next/link";

export function KeyFeatures() {
  return (
    <section className="mx-auto mt-6 max-w-[1120px] rounded-xl border border-[#e8e8e5] bg-white px-8 py-8 shadow-[0_10px_30px_rgba(17,24,39,0.06)]">
      <h2 className="text-center text-[18px] font-semibold leading-none text-black">
        Key Features
      </h2>

      <div className="mt-10 grid gap-8 text-center md:grid-cols-3">
        <div>
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#f5f7f8] ring-1 ring-[#edf0f2]">
            <svg
              aria-hidden="true"
              className="size-8"
              viewBox="0 0 48 48"
              fill="none"
            >
              <path
                d="M13 7h17l7 7v27H13V7Z"
                stroke="#111827"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path d="M30 7v8h7" stroke="#111827" strokeWidth="3" strokeLinejoin="round" />
              <path d="M18 20h14M18 25h14M18 30h14M18 35h10" stroke="#9ca3af" strokeWidth="2" />
            </svg>
          </div>
          <h3 className="mt-5 text-[18px] font-medium leading-none text-black">
            PDF Generation
          </h3>
          <p className="mx-auto mt-3 max-w-[235px] text-[14px] leading-6 text-[#727780]">
            Create professional PDF invoices with your branding
          </p>
        </div>

        <div>
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#f5f7f8] ring-1 ring-[#edf0f2]">
            <svg
              aria-hidden="true"
              className="size-8"
              viewBox="0 0 48 48"
              fill="none"
            >
              <path
                d="M18.2 29.8 29.8 18.2M18.5 18.5l3.3-3.3a9 9 0 0 1 12.7 12.7l-3.3 3.3a9 9 0 0 1-12.7 0"
                stroke="#111827"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="m29.5 29.5-3.3 3.3a9 9 0 0 1-12.7-12.7l3.3-3.3a9 9 0 0 1 12.7 0"
                stroke="#111827"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <h3 className="mt-5 text-[18px] font-medium leading-none text-black">
            Payment Links
          </h3>
          <p className="mx-auto mt-3 max-w-[235px] text-[14px] leading-6 text-[#727780]">
            Generate shareable links for online payments
          </p>
        </div>

        <div>
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#f5f7f8] ring-1 ring-[#edf0f2]">
            <svg
              aria-hidden="true"
              className="size-8"
              viewBox="0 0 48 48"
              fill="none"
            >
              <path
                d="M8 9h32v30H8V9Z"
                stroke="#111827"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path d="M16 32V20" stroke="#22c55e" strokeWidth="4" />
              <path d="M24 32V25" stroke="#ef4444" strokeWidth="4" />
              <path d="M32 32V16" stroke="#0ea5e9" strokeWidth="4" />
            </svg>
          </div>
          <h3 className="mt-5 text-[18px] font-medium leading-none text-black">
            Invoice Tracking
          </h3>
          <p className="mx-auto mt-3 max-w-[235px] text-[14px] leading-6 text-[#727780]">
            Monitor payment status and send reminders
          </p>
        </div>
      </div>

      <div className="mt-10 grid max-w-[360px]">
        <div className="rounded-xl border border-[#e8e8e5] bg-white px-7 py-8 text-center shadow-[0_10px_30px_rgba(17,24,39,0.06)]">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#f5f7f8] ring-1 ring-[#edf0f2]">
            <svg
              aria-hidden="true"
              className="size-8"
              viewBox="0 0 48 48"
              fill="none"
            >
              <path
                d="M8 14h32v22H8V14Z"
                stroke="#111827"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path
                d="m9 15 15 12 15-12"
                stroke="#9ca3af"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h3 className="mt-5 text-[18px] font-medium leading-none text-black">
            Email Testing
          </h3>
          <p className="mx-auto mt-3 max-w-[260px] text-[14px] leading-6 text-[#727780]">
            Test your email configuration to ensure invoices can be sent.
          </p>
          <Link
            href="/admin/email-test"
            className="mt-6 inline-flex h-10 w-full items-center justify-center rounded-md border border-[#eeeeee] bg-white text-[14px] leading-none text-[#222222] shadow-[0_1px_3px_rgba(0,0,0,0.05)] transition hover:bg-[#fafafa]"
          >
            Test Email Settings
          </Link>
        </div>
      </div>
    </section>
  );
}
