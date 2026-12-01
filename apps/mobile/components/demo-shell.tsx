import type { ReactNode } from 'react';
// Native screens keep their approved headers and existing demo notices.
export function DemoShell({ children }: { children: ReactNode }) {
  return children;
}
