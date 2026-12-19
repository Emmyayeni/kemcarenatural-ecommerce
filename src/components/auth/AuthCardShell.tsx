import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";

interface AuthCardShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthCardShell({
  title,
  subtitle,
  children,
  footer,
}: AuthCardShellProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-7 rounded-2xl border border-black/10 bg-white p-8 shadow-xs sm:p-10">
        <div className="flex flex-col items-center text-center">
          <Link
            href="/"
            className="mb-4 flex flex-col items-center justify-center group"
          >
            <div className="relative h-16 w-16 overflow-hidden rounded-full border border-sage/70 bg-white shadow-xs transition-transform group-hover:scale-105">
              <Image
                src="/images/logo-badge-christmas.jpg"
                alt="Kemcare Natural"
                width={64}
                height={64}
                className="h-full w-full object-cover"
                priority
              />
            </div>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-charcoal font-heading">
            {title}
          </h1>
          <p className="mt-2 text-sm text-charcoal/70">{subtitle}</p>
        </div>

        {children}

        {footer && (
          <div className="border-t border-light-border pt-5 text-center text-sm text-charcoal/70">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
