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
    <main className="kem-auth">
      <div className="kem-auth-photo">
        <div className="relative h-full w-full">
          <Image src="/images/hero/tea-ritual.png" alt="" fill sizes="(max-width: 800px) 1px, 50vw" loading="eager" />
        </div>
      </div>
      <div className="kem-auth-body">
        <div className="w-full max-w-md space-y-7">
          <Link className="inline-flex items-center gap-3 font-serif text-2xl text-forest" href="/">
            <Image src="/images/logo-badge.jpg" alt="" width={52} height={52} className="rounded-full" />
            Kemcare Natural
          </Link>
          <div>
            <h1>{title}</h1>
            <p className="mt-3 text-base text-charcoal/70">{subtitle}</p>
          </div>
          {children}
          {footer && (
            <div className="border-t border-light-border pt-5 text-center text-sm text-charcoal/70">
              {footer}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
