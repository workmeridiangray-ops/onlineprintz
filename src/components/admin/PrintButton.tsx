"use client";

export function PrintButton() {
  return (
    <button onClick={() => window.print()} className="btn-secondary !py-2 text-xs">
      Print
    </button>
  );
}
