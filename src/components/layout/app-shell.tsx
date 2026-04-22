"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { BottomNav } from "./bottom-nav";
import { useCharacterStore } from "@/stores/character-store";

const NO_NAV_PATHS = ["/", "/onboarding", "/character/create"];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { character, hasCompletedOnboarding } = useCharacterStore();
  const showNav = !NO_NAV_PATHS.includes(pathname);

  useEffect(() => {
    if (!hasCompletedOnboarding && pathname !== "/" && pathname !== "/onboarding" && pathname !== "/character/create") {
      router.replace("/");
    }
  }, [hasCompletedOnboarding, pathname, router]);

  return (
    <>
      <main className={cn("flex-1", showNav && "pb-20")}>
        {children}
      </main>
      {showNav && <BottomNav />}
    </>
  );
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
