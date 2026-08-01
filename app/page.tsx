import Link from "next/link";
import DashboardPage from "./dashboard/page";
import { getCurrentUser } from "./lib/auth";

export default async function Home() {
  const user = await getCurrentUser();

  if (user) {
    return <DashboardPage />;
  }

  return (
    <main className="min-h-screen bg-white text-[#111827]">
      <header className="border-b border-[#eef0f3] bg-white">
        <div className="mx-auto flex h-[72px] max-w-[1688px] items-center justify-between px-[38px]">
          <Link href="/" className="text-[20px] font-bold leading-none text-[#111827]">
            Invoice Generator
          </Link>
          <nav className="flex items-center gap-[22px]" aria-label="Account navigation">
            <Link href="/login" className="text-[14px] font-semibold leading-none text-[#202124]">
              Login
            </Link>
            <Link
              href="/register"
              className="inline-flex h-[36px] items-center justify-center rounded-[6px] bg-[#111827] px-[16px] text-[14px] font-bold text-white shadow-[0_2px_4px_rgba(0,0,0,0.22)]"
            >
              Register
            </Link>
          </nav>
        </div>
      </header>

      <section className="flex min-h-[420px] items-center justify-center px-6 pt-[4px] text-center">
        <div className="max-w-[1050px]">
          <h1 className="text-[clamp(36px,3.45vw,58px)] font-bold leading-[1.08] tracking-normal text-black">
            Simple Invoicing for Modern Businesses
          </h1>
          <p className="mx-auto mt-[16px] max-w-[720px] text-[20px] leading-[1.42] text-[#8a8f98]">
            Create professional invoices, get paid faster, and manage your business finances with
            ease.
          </p>
          <div className="mt-[22px] flex items-center justify-center gap-[14px]">
            <Link
              href="/register"
              className="inline-flex h-[44px] min-w-[140px] items-center justify-center rounded-[6px] bg-[#111827] px-[22px] text-[15px] font-bold text-white shadow-[0_2px_4px_rgba(0,0,0,0.22)]"
            >
              Get Started
            </Link>
            <Link
              href="/login"
              className="inline-flex h-[44px] min-w-[112px] items-center justify-center rounded-[6px] border border-[#e5e7eb] bg-white px-[22px] text-[15px] font-semibold text-[#4b5563] shadow-[0_1px_2px_rgba(17,24,39,0.04)]"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-[#f8f9fb] px-6 pt-[62px] text-center">
        <h2 className="text-[34px] font-bold leading-none text-black">Everything You Need</h2>
        <p className="mt-[16px] text-[18px] leading-none text-[#9aa0a8]">
          Powerful features to streamline your invoicing workflow
        </p>
        <div className="mx-auto mt-[48px] grid max-w-[1400px] gap-[22px] pb-14 md:grid-cols-3">
          <FeatureCard title="Create Invoices" description="Build professional invoices quickly." />
          <FeatureCard title="Get Paid" description="Share payment links with clients." />
          <FeatureCard title="Manage Clients" description="Keep customer billing details organized." />
        </div>
      </section>
    </main>
  );
}

function FeatureCard({ title, description }: { title: string; description: string }) {
  return (
    <article className="min-h-[126px] rounded-[10px] border border-[#eceff3] bg-white p-6 text-left shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
      <h3 className="text-[17px] font-bold leading-none text-black">{title}</h3>
      <p className="mt-3 text-[14px] leading-5 text-[#7a8089]">{description}</p>
    </article>
  );
}
