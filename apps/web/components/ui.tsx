import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes, InputHTMLAttributes, TextareaHTMLAttributes } from "react";

export function Button({
  className,
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" }) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 border border-[var(--line)] px-4 py-2 text-sm font-medium transition disabled:opacity-50",
        variant === "primary" && "border-transparent bg-[var(--violet)] text-white hover:opacity-90",
        variant === "ghost" && "bg-[var(--solid)]",
        variant === "danger" && "bg-[var(--danger)] text-white",
        className,
      )}
      {...props}
    />
  );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "mt-1 w-full border border-[var(--line)] bg-[var(--solid)] px-3 py-2 pr-14 text-sm text-[var(--text)]",
        props.className,
      )}
    />
  );
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        "mt-1 w-full border border-[var(--line)] bg-[var(--solid)] px-3 py-2 text-sm text-[var(--text)]",
        props.className,
      )}
    />
  );
}

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("glass rounded-[22px] p-5", className)} {...props} />;
}

export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "verified" }) {
  return (
    <span className={cn("rounded-full border px-2 py-0.5 text-xs", tone === "verified" ? "border-[var(--mint)] mint" : "border-[var(--line)] muted")}>
      {children}
    </span>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="solid rounded-[22px] p-8 text-center">
      <h2 className="text-lg">{title}</h2>
      <p className="mt-2 text-sm muted">{body}</p>
    </div>
  );
}
