import type { ReactNode } from "react";

type AuthCardProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function AuthCard({
  eyebrow,
  title,
  description,
  children,
  footer,
}: AuthCardProps) {
  return (
    <section className="editorial-container section-padding">
      <div className="hairline mx-auto max-w-md rounded-editorial bg-white p-8 shadow-editorial sm:p-10">
        <div className="text-center">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-3 font-serif text-4xl font-medium text-royal">
            {title}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
            {description}
          </p>
        </div>

        <div className="mt-8">{children}</div>

        {footer && (
          <div className="mt-6 border-t border-beige/80 pt-5 text-center text-xs text-ink-muted">
            {footer}
          </div>
        )}
      </div>
    </section>
  );
}
