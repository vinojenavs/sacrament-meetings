import { Suspense } from "react";
import { auth } from "@/auth";
import NavLinks from "./NavLinks";

async function DynamicNavLinks() {
  const session = await auth();
  return <NavLinks isLoggedIn={!!session?.user} />;
}

export default function NavBar() {
  return (
    <Suspense fallback={<NavLinks isLoggedIn={false} />}>
      <DynamicNavLinks />
    </Suspense>
  );
}