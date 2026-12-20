import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Botón de arrepentimiento",
  description: "Cancelá tu compra online dentro de los 10 días de recibida.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
