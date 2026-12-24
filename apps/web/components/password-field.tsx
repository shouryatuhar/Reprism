"use client";

import { useState } from "react";
import { Input } from "./ui";

export function PasswordField({
  name,
  label,
  autoComplete,
  required = true,
}: {
  name: string;
  label: string;
  autoComplete: string;
  required?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="block text-sm">
      {label}
      <span className="relative block">
        <Input name={name} type={visible ? "text" : "password"} required={required} autoComplete={autoComplete} />
        <button
          type="button"
          className="absolute right-3 top-[calc(50%+2px)] -translate-y-1/2 text-xs muted"
          onClick={() => setVisible((value) => !value)}
        >
          {visible ? "Hide" : "Show"}
        </button>
      </span>
    </label>
  );
}
