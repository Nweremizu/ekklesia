import { useEffect, useState  } from 'react';
import type {RefObject} from 'react';

export function useResizeObserver<T extends HTMLElement>(
    targetRef: RefObject<T | null>,
): ResizeObserverEntry | null {
    const [entry, setEntry] = useState<ResizeObserverEntry | null>(null);

    useEffect(() => {
        const element = targetRef.current;

        if (!element || typeof ResizeObserver === 'undefined') {
            return;
        }

        const observer = new ResizeObserver((entries) => {
            const first = entries[0];

            if (first) {
                setEntry(first);
            }
        });

        observer.observe(element);

        return () => {
            observer.disconnect();
        };
    }, [targetRef]);

    return entry;
}
