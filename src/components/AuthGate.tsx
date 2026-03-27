import { type ReactNode } from "react";

// AuthGate desabilitado — implemente sua propria logica de autenticacao se necessario.
export default function AuthGate({ children }: { children: ReactNode; onAuthenticated?: (authed: boolean) => void }) {
  return <>{children}</>;
}
