"use client"

import { X } from "lucide-react"

export function Dialog({ open, onOpenChange, children }) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" onClick={() => onOpenChange(false)} />
      <div className="relative z-50 w-full max-w-4xl max-h-[90vh] overflow-hidden">{children}</div>
    </div>
  )
}

export function DialogContent({ children, className = "" }) {
  return <div className={`bg-white rounded-lg shadow-xl ${className}`}>{children}</div>
}

export function DialogHeader({ children, className = "" }) {
  return (
    <div className={`px-6 py-4 border-b ${className}`}>
      {children}
    </div>
  )
}

export function DialogTitle({ children, className = "" }) {
  return <h2 className={`text-xl font-semibold ${className}`}>{children}</h2>
}

export function DialogClose({
  onOpenChange,
}) {
  return (
    <button
      type="button"
      onClick={() => onOpenChange(false)}
      className="
        absolute
        right-5
        top-1/2
        -translate-y-1/2
        w-8 h-8
        flex items-center justify-center
        rounded-lg
        text-gray-400
        hover:text-gray-700
        hover:bg-gray-100
        transition
        cursor-pointer
      "
    >
      <X className="h-5 w-5" />
      <span className="sr-only">
        Закрыть
      </span>
    </button>
  );
}