import React from 'react';
import { twMerge } from 'tailwind-merge';

export function Button({ children, className = '', ...props }) {
  return (
    <button
      className={twMerge('w-full cursor-pointer rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-60',
       className)}
      {...props}
    >
      {children}
    </button>
  );
};