import type { ReactNode } from 'react';
import { SceneBackdrop } from '../../components/scene/SceneBackdrop.js';
import './authLayout.css';

/** Account forms over the president's office: beside it on wide screens, below it on phones. */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth-layout">
      <SceneBackdrop scene="despacho" />
      <div className="auth-form">{children}</div>
    </div>
  );
}
