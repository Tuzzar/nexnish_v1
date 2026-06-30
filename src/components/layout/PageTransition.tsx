import { useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [displayed, setDisplayed] = useState(children);
  const [key, setKey] = useState(pathname);
  const prevPath = useRef(pathname);

  useEffect(() => {
    if (pathname !== prevPath.current) {
      prevPath.current = pathname;
      setKey(pathname);
      setDisplayed(children);
    } else {
      setDisplayed(children);
    }
  }, [pathname, children]);

  return (
    <div key={key} className="nn-page-enter">
      {displayed}
    </div>
  );
}
