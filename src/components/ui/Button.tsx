import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "primary" | "secondary" | "outline" | "gold";

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    "bg-royal text-ivory hover:bg-royal-dark border border-royal shadow-sm",
  secondary:
    "bg-white text-royal hover:bg-powder/40 border border-beige",
  outline:
    "bg-transparent text-royal border border-royal/30 hover:border-royal hover:bg-royal/5",
  gold:
    "bg-gold text-royal-dark hover:bg-gold-light border border-gold-dark/20 font-medium",
};

type BaseProps = {
  children: ReactNode;
  variant?: Variant;
  className?: string;
};

type ButtonProps = BaseProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type LinkButtonProps = BaseProps & {
  href: string;
};

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: ButtonProps | LinkButtonProps) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium tracking-wide transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${className}`;

  if ("href" in props && props.href) {
    return (
      <Link href={props.href} className={classes}>
        {children}
      </Link>
    );
  }

  const buttonProps = props as React.ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
