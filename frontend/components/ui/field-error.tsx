interface FieldErrorProps {
  children?: string;
  id?: string;
}

export function FieldError({ children, id }: FieldErrorProps) {
  if (!children) return null;
  return (
    <p className="mt-1.5 text-xs text-rose-700" id={id} role="alert">
      {children}
    </p>
  );
}
