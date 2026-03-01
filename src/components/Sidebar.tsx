"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, UserPlus, Upload, Settings, Users, LogOut } from "lucide-react";
import clsx from "clsx";

const navItems = [
    { name: "Dashboard", href: "/", icon: Home },
    { name: "Add Senior", href: "/add", icon: UserPlus },
    { name: "Import/Export", href: "/import", icon: Upload },
    { name: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
    const pathname = usePathname();

    const handleExit = async () => {
        if (typeof window !== "undefined") {
            try {
                const { getCurrentWindow } = await import("@tauri-apps/api/window");
                await getCurrentWindow().close();
            } catch (err) {
                console.error("Failed to exit:", err);
            }
        }
    };

    return (
        <div className="flex h-screen w-64 flex-col bg-gray-900 text-white border-r border-gray-800">
            <div className="flex items-center justify-center h-20 border-b border-gray-800">
                <div className="flex items-center gap-2">
                    <Users className="w-8 h-8 text-blue-500" />
                    <h1 className="text-xl font-bold tracking-tight text-gray-100">
                        Senior Systems
                    </h1>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto py-4">
                <nav className="flex flex-col gap-1 px-3">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== '/');
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={clsx(
                                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                                    isActive
                                        ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                                        : "text-gray-400 hover:bg-gray-800 hover:text-gray-50"
                                )}
                            >
                                <item.icon className={clsx("h-5 w-5", isActive ? "text-white" : "text-gray-400")} />
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="p-4 border-t border-gray-800 flex flex-col gap-3">
                <div className="flex items-center gap-3 rounded-lg bg-gray-800/50 p-3">
                    <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center text-sm font-bold text-white">
                        O
                    </div>
                    <div className="flex flex-col">
                        <span className="text-sm font-medium text-white">Offline Mode</span>
                        <span className="text-xs text-gray-400">Local DB Active</span>
                    </div>
                </div>

                <button
                    onClick={handleExit}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600/10 px-3 py-2.5 text-sm font-medium text-red-500 hover:bg-red-600 hover:text-white transition-all duration-200"
                >
                    <LogOut className="h-5 w-5" />
                    Exit App
                </button>
            </div>
        </div>
    );
}
