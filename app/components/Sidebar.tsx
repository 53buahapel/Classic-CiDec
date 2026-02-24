'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ciphers } from '@/lib/ciphers';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { MenuIcon, type MenuIconHandle } from './icons/MenuIcon';
import { cn } from '@/lib/utils';

const MIN_WIDTH = 180;
const MAX_WIDTH = 400;
const DEFAULT_WIDTH = 240;

function SidebarContents({ onNavClick }: { onNavClick?: () => void }) {
    const pathname = usePathname();

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="px-4 pt-5 pb-3">
                <Link
                    href="/"
                    className="text-foreground font-bold text-lg tracking-tight no-underline"
                    onClick={onNavClick}
                >
                    CiDec
                </Link>
                <p className="text-[0.7rem] text-muted-foreground mt-0.5 tracking-wide">
                    Classical Cipher Tools
                </p>
            </div>

            {/* Nav */}
            <nav className="flex-1 px-3 flex flex-col gap-0.5">
                <span className="text-[0.625rem] font-semibold uppercase tracking-widest text-muted-foreground px-2 pt-3 pb-1.5">
                    Ciphers
                </span>
                {ciphers.map((cipher) => {
                    const href = `/cipher/${cipher.slug}`;
                    const isActive = pathname === href;
                    return (
                        <Link
                            key={cipher.slug}
                            href={href}
                            onClick={onNavClick}
                            className={cn(
                                'flex items-center px-2.5 py-2 rounded-md text-[0.825rem] font-medium transition-colors no-underline',
                                isActive
                                    ? 'bg-accent text-accent-foreground font-semibold'
                                    : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
                            )}
                        >
                            {cipher.name}
                        </Link>
                    );
                })}
            </nav>

            {/* Footer */}
            <div className="px-4 py-3 border-t border-border text-[0.65rem] text-muted-foreground">
                Built with Next.js
            </div>
        </div>
    );
}

export default function Sidebar() {
    const [open, setOpen] = useState(true);
    const [width, setWidth] = useState(DEFAULT_WIDTH);
    const [isResizing, setIsResizing] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [sheetOpen, setSheetOpen] = useState(false);
    const menuRef = useRef<MenuIconHandle>(null);

    // Detect mobile
    useEffect(() => {
        const mq = window.matchMedia('(max-width: 768px)');
        setIsMobile(mq.matches);
        const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
        mq.addEventListener('change', handler);
        return () => mq.removeEventListener('change', handler);
    }, []);

    // Expose sidebar width as CSS variable for main content
    useEffect(() => {
        if (isMobile) {
            document.documentElement.style.setProperty('--sidebar-current-width', '0px');
        } else {
            document.documentElement.style.setProperty(
                '--sidebar-current-width',
                open ? `${width}px` : '0px'
            );
        }
    }, [open, width, isMobile]);

    // Toggle for desktop
    function toggleDesktop() {
        const next = !open;
        if (next) menuRef.current?.stopAnimation();
        else menuRef.current?.startAnimation();
        setOpen(next);
    }

    // Resize
    const startResize = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        setIsResizing(true);
    }, []);

    const handleMouseMove = useCallback(
        (e: MouseEvent) => {
            if (!isResizing) return;
            setWidth(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, e.clientX)));
        },
        [isResizing]
    );

    const stopResize = useCallback(() => setIsResizing(false), []);

    useEffect(() => {
        if (isResizing) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', stopResize);
            document.body.style.cursor = 'col-resize';
            document.body.style.userSelect = 'none';
        }
        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', stopResize);
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        };
    }, [isResizing, handleMouseMove, stopResize]);

    // ---- Mobile: shadcn Sheet ----
    if (isMobile) {
        return (
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <SheetTrigger asChild>
                    <Button
                        variant="outline"
                        size="icon"
                        className="fixed top-3 left-3 z-[100] h-8 w-8"
                    >
                        <MenuIcon ref={menuRef} size={18} />
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[260px] p-0 bg-sidebar border-sidebar-border">
                    <SheetTitle className="sr-only">Navigation</SheetTitle>
                    <SidebarContents onNavClick={() => setSheetOpen(false)} />
                </SheetContent>
            </Sheet>
        );
    }

    // ---- Desktop: persistent sidebar ----
    return (
        <>
            {/* Toggle button */}
            <Button
                variant="outline"
                size="icon"
                className="fixed top-3 z-[100] h-8 w-8 transition-[left] duration-200 ease-in-out"
                style={{ left: open ? `${width + 12}px` : '1rem' }}
                onClick={toggleDesktop}
            >
                <MenuIcon ref={menuRef} size={18} />
            </Button>

            {/* Sidebar panel */}
            <aside
                className={cn(
                    'fixed top-0 left-0 h-screen bg-sidebar border-r border-sidebar-border z-50 overflow-hidden transition-[width] duration-200 ease-in-out',
                    !open && 'border-r-transparent'
                )}
                style={{ width: open ? `${width}px` : '0px' }}
            >
                <div className="flex flex-col h-full min-w-[180px]">
                    <SidebarContents />
                </div>

                {/* Resize handle */}
                {open && (
                    <div
                        className={cn(
                            'absolute top-0 right-0 w-1 h-full cursor-col-resize transition-colors z-10',
                            isResizing ? 'bg-border' : 'hover:bg-border'
                        )}
                        onMouseDown={startResize}
                    />
                )}
            </aside>
        </>
    );
}
