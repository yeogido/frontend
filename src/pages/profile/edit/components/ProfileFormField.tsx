import type { ReactNode } from 'react';

export function ProfileFormField({
  label,
  scale,
  error,
  desktop = false,
  children,
}: {
  label: string;
  scale: number;
  error?: string;
  desktop?: boolean;
  children: ReactNode;
}) {
  const isEmail = label === '이메일';

  return (
    <div className="flex flex-col" style={{ gap: desktop ? 20 : 12 * scale }}>
      <span
        className="font-semibold text-[#1c1c1c]"
        style={{
          fontSize: desktop ? 20 : 16 * scale,
          lineHeight: desktop ? '24px' : `${19 * scale}px`,
        }}
      >
        {label}
      </span>
      <div
        className={`flex h-full items-center overflow-hidden rounded-xl border border-[#e4e4e4] ${isEmail ? 'bg-[#f1f1f1]' : 'bg-[#f9f9f9]'}`}
        style={{
          height: desktop ? 59 : 46 * scale,
          paddingInline: desktop ? 20 : 14 * scale,
        }}
      >
        {children}
      </div>
      {error && (
        <p
          role="alert"
          className="text-main-5 font-medium"
          style={{ fontSize: 12 * scale, lineHeight: `${14 * scale}px` }}
        >
          {error}
        </p>
      )}
    </div>
  );
}
