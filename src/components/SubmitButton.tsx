"use client";
import { useFormStatus } from "react-dom";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { pendingText?: string };

/** A submit button that disables itself and shows a spinner while its form is being sent. */
export default function SubmitButton({ children, pendingText, className = "btn", disabled, ...rest }: Props) {
  const { pending, data } = useFormStatus();
  // When a form has several buttons with name/value, only the one that was pressed shows the spinner
  const mine = !rest.name || !data || data.get(String(rest.name)) === String(rest.value ?? "");
  const busy = pending && mine;
  return (
    <button {...rest} className={`${className} gap-2`} disabled={disabled || pending} aria-busy={busy}>
      {busy && (
        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
          <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )}
      {busy && pendingText ? pendingText : children}
    </button>
  );
}
