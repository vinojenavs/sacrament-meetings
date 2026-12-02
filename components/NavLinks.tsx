"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignOutButton } from "./SignOut";

type NavLinksProps = {
    isLoggedIn: boolean;
};

const links = [
    { href: "/", label: "Home" },
    { href: "/meetings", label: "Meetings" },
    { href: "/login", label: "Login" },
    { href: "/dashboard", label: "Dashboard" }
];

export default function NavLinks({ isLoggedIn }: NavLinksProps) {
    const pathname = usePathname();

    const visibleLinks = links.filter((link) => {
        if (link.href === "/dashboard") return isLoggedIn;
        if (link.href === "/login") return !isLoggedIn;
        return true;
    });

    return (
        <nav className="flex items-center justify-between gap-4" aria-label="Main navigation">
            <div className="flex gap-5">
                {visibleLinks.map((link) => {
                    const active =
                        link.href === "/"
                            ? pathname === "/"
                            : pathname.startsWith(link.href);

                    return (

                        <Link
                            key={link.href}
                            href={link.href}
                            className={`text-sm font-medium transition-colors ${active
                                    ? "text-yellow-300 border-b-2 border-yellow-300"
                                    : "text-white hover:text-yellow-200"
                                }`}
                            aria-current={active ? "page" : undefined}
                        >
                            {link.label}
                        </Link>
                    );
                })}
            </div>
            {isLoggedIn && <SignOutButton />}
        </nav>
    );
}