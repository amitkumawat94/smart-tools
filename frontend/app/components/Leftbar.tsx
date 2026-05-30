"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
	{ href: "/summarize", label: "Summarizer" },
	{ href: "/chats", label: "Chats" },
	{ href: "/history", label: "History", disabled: true },
];

export default function Leftbar() {
	const pathname = usePathname();

	return (
		<aside className="hidden w-64 shrink-0 border-r border-zinc-200 bg-zinc-950 p-4 text-white md:flex md:flex-col">
			<div className="mb-6 flex h-10 items-center rounded-md border border-white/15 px-3 text-sm font-medium">
				AI Summary Chat
			</div>
			<nav className="space-y-2 text-sm text-zinc-300">
				{navItems.map((item) => {
					const isActive = pathname === item.href;

					if (item.disabled) {
						return (
							<div
								key={item.href}
								className="rounded-md px-3 py-2 text-zinc-500"
							>
								{item.label}
							</div>
						);
					}

					return (
						<Link
							key={item.href}
							href={item.href}
							className={`block rounded-md px-3 py-2 transition ${
								isActive
									? "bg-white/10 text-white"
									: "text-zinc-300 hover:bg-white/5 hover:text-white"
							}`}
						>
							{item.label}
						</Link>
					);
				})}
			</nav>
		</aside>
	);
}
