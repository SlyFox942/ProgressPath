import { Link } from "@tanstack/react-router";

const links = [
  { href: "/food", label: "Food", icon: "🍎" },
  { href: "/weight", label: "Weight", icon: "⚖️" },
  { href: "/exercise", label: "Exercise", icon: "🏃" },
  { href: "/water", label: "Water", icon: "💧" },
  { href: "/tips", label: "Tips", icon: "💡" },
];

export function NavBar() {
  return (
    <nav className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl text-indigo-600">
          <span className="text-2xl">💪</span>
          Progress Path
        </Link>
        <div className="flex gap-1">
          {links.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-indigo-50 hover:text-indigo-600 [&.active]:bg-indigo-100 [&.active]:text-indigo-700"
            >
              <span className="mr-1.5">{link.icon}</span>
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
