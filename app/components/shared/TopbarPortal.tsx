'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

interface TopbarPortalProps {
    children: React.ReactNode;
}

export const TopbarPortal = ({ children }: TopbarPortalProps) => {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    const target = document.getElementById('topbar-portal-root');
    if (!target) return null;

    return createPortal(children, target);
};
