import React from 'react';

// Ícones das marcas (o lucide não tem): WhatsApp verde e envelope do Gmail
export function IconeWhatsApp({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="#25D366" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Z" />
      <path fill="#fff" d="M17.3 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1l-.9 1.1c-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.4.1-.6l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.9-2.1c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 2.4.9 2.9.8 3.4.7.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  );
}

export function IconeGmail({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="#4285F4" d="M2 6.5V18a1.5 1.5 0 0 0 1.5 1.5H6V10l-4-3.5Z" />
      <path fill="#34A853" d="M18 19.5h2.5A1.5 1.5 0 0 0 22 18V6.5L18 10v9.5Z" />
      <path fill="#FBBC04" d="M18 5.2V10l4-3.5V5.6c0-1.6-1.8-2.5-3.1-1.5L18 5.2Z" />
      <path fill="#EA4335" d="M6 10V5.2l6 4.6 6-4.6V10l-6 4.6L6 10Z" />
      <path fill="#C5221F" d="M2 5.6v.9L6 10V5.2L5.1 4.1C3.8 3.1 2 4 2 5.6Z" />
    </svg>
  );
}
