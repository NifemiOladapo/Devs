import { Suspense } from "react";
import Link from "next/link";
import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";

type HeaderProps = {
  actions?: React.ReactNode;
};

const Header = ({ actions }: HeaderProps) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-surface/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground">
            D
          </span>
          <span className="text-base font-semibold tracking-tight text-foreground">
            Devv
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <Suspense
            fallback={<div className="h-8 w-8 animate-pulse rounded-full bg-muted" />}
          >
            <Show when="signed-in">
              {actions}
              <UserButton appearance={{ elements: { avatarBox: "h-8 w-8" } }} />
            </Show>

            <Show when="signed-out">
              <SignInButton mode="modal">
                <button className="rounded-md px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted">
                  Sign in
                </button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                  Get started
                </button>
              </SignUpButton>
            </Show>
          </Suspense>
        </div>
      </div>
    </header>
  );
};

export default Header;