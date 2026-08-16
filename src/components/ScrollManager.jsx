import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Handles:
 *  - scroll to top on route change
 *  - smooth scroll to #hash targets (also when arriving from another page)
 */
export default function ScrollManager() {
    const { pathname, hash } = useLocation();

    useEffect(() => {
        if (hash) {
            const id = hash.slice(1);
            let tries = 0;
            const tick = () => {
                const el = document.getElementById(id);
                if (el) {
                    el.scrollIntoView({ behavior: "smooth", block: "start" });
                } else if (tries++ < 25) {
                    requestAnimationFrame(tick);
                }
            };
            const timer = setTimeout(tick, 60);
            return () => clearTimeout(timer);
        }

        window.scrollTo({ top: 0, left: 0, behavior: "instant" in document.documentElement.style ? "auto" : "auto" });
        return undefined;
    }, [pathname, hash]);

    return null;
}
