import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Package, Search } from "lucide-react";
import { TOOLS } from "@/lib/tools";
import { useCms } from "@/lib/cms/context";
import { CmsIcon } from "@/components/cms/CmsIcon";
import { useQuery } from "@tanstack/react-query";
import { FileText } from "lucide-react";
import { listPublishedPosts } from "@/lib/blog-posts.functions";

const PAGES = [
  { title: "Home", to: "/" },
  { title: "Products", to: "/products" },
  { title: "Services", to: "/services" },
  { title: "Tools", to: "/tools" },
  { title: "Blog", to: "/blog" },
  { title: "Portfolio", to: "/portfolio" },
  { title: "About", to: "/about" },
  { title: "Contact", to: "/contact" },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "/" && !["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    (window as unknown as { openCommandPalette?: () => void }).openCommandPalette = () =>
      setOpen(true);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (to: string) => {
    setOpen(false);
    navigate({ to });
  };

  const tools = useMemo(() => TOOLS, []);
  const cms = useCms();
  const products = useMemo(() => cms.products.slice(0, 8), [cms.products]);
  const services = useMemo(() => cms.services.slice(0, 8), [cms.services]);
  // Real posts from the database, fetched only once the palette is opened.
  const { data: allPosts = [] } = useQuery({
    queryKey: ["blog", "published"],
    queryFn: () => listPublishedPosts(),
    enabled: open,
    staleTime: 5 * 60 * 1000,
  });
  const posts = allPosts.slice(0, 12);

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Search tools, products, services, blog..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Pages">
          {PAGES.map((p) => (
            <CommandItem key={p.to} value={`page ${p.title}`} onSelect={() => go(p.to)}>
              {p.title}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Tools">
          {tools.map((t) => (
            <CommandItem
              key={t.slug}
              value={`tool ${t.title} ${t.description}`}
              onSelect={() => go(t.to)}
            >
              <t.icon className="mr-2 h-4 w-4 text-primary" />
              {t.title}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Products">
          {products.map((p) => (
            <CommandItem
              key={p.slug}
              value={`product ${p.title} ${p.description}`}
              onSelect={() => go(`/products/${p.slug}`)}
            >
              <Package className="mr-2 h-4 w-4 text-primary" />
              {p.title}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Services">
          {services.map((s) => (
            <CommandItem
              key={s.slug}
              value={`service ${s.title} ${s.description}`}
              onSelect={() => go(`/services/${s.slug}`)}
            >
              <CmsIcon name={s.icon} className="mr-2 h-4 w-4 text-primary" />
              {s.title}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Blog">
          {posts.map((b) => (
            <CommandItem
              key={b.slug}
              value={`blog ${b.title} ${b.excerpt}`}
              onSelect={() => go(`/blog/${b.slug}`)}
            >
              <FileText className="mr-2 h-4 w-4 text-primary" />
              {b.title}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}

export function CommandPaletteTrigger() {
  const open = () =>
    (window as unknown as { openCommandPalette?: () => void }).openCommandPalette?.();
  return (
    <button
      onClick={open}
      className="hidden h-9 items-center gap-2 rounded-md border border-border/60 bg-background/60 px-3 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground md:inline-flex"
      aria-label="Open search"
    >
      <Search className="h-3.5 w-3.5" />
      <span>Search</span>
      <kbd className="ml-2 rounded border border-border bg-muted/60 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
        ⌘K
      </kbd>
    </button>
  );
}
