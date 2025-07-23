import { Link, useLocation } from "wouter";
import { useTheme } from "next-themes";
import { Sun, Moon, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";

/**
 * Navigation header component with theme toggle and navigation links
 */
export function NavigationHeader() {
  const [location] = useLocation();
  const { theme, setTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigationLinks = [
    { href: "/", label: "Dashboard", active: location === "/" },
    { href: "/tasks", label: "Tasks", active: location === "/tasks" },
    { href: "/journal", label: "Journal", active: location === "/journal" },
    { href: "/voice-memos", label: "Voice Memos", active: location === "/voice-memos" },
    { href: "/projects", label: "Projects", active: location === "/projects" },
    { href: "/calendar", label: "Calendar", active: location === "/calendar" },
    { href: "/insights", label: "Insights", active: location === "/insights" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto container-responsive">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Logo */}
          <div className="flex items-center min-w-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 bg-primary rounded-lg flex items-center justify-center mr-2 sm:mr-3 flex-shrink-0">
              <span className="text-primary-foreground font-bold text-xs sm:text-sm">F</span>
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-foreground truncate">FocusNest</h1>
          </div>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-4 lg:space-x-8">
            {navigationLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                <span
                  className={`font-medium transition-colors text-sm lg:text-base cursor-pointer ${
                    link.active
                      ? "text-primary border-b-2 border-primary pb-1"
                      : "text-muted-foreground hover:text-primary"
                  }`}
                >
                  {link.label}
                </span>
              </Link>
            ))}
          </nav>

          {/* Right side - Focus percentage and theme toggle */}
          <div className="flex items-center space-x-2 sm:space-x-4">
            <span className="hidden lg:block text-xs sm:text-sm text-muted-foreground">
              Today's Focus: 87%
            </span>
            <div className="w-6 h-6 sm:w-8 sm:h-8 bg-emerald-50 dark:bg-emerald-900 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-emerald-600 dark:text-emerald-400 text-xs font-medium">3</span>
            </div>
            
            {/* Theme Toggle */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" className="w-8 h-8 sm:w-10 sm:h-10">
                  <Sun className="h-4 w-4 sm:h-[1.2rem] sm:w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                  <Moon className="absolute h-4 w-4 sm:h-[1.2rem] sm:w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                  <span className="sr-only">Toggle theme</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setTheme("light")}>
                  Light
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("dark")}>
                  Dark
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("system")}>
                  System
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Mobile Menu */}
            <div className="md:hidden">
              <DropdownMenu open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" className="w-8 h-8">
                    <Menu className="h-4 w-4" />
                    <span className="sr-only">Open menu</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  {navigationLinks.map((link) => (
                    <DropdownMenuItem key={link.href} asChild>
                      <Link href={link.href}>
                        <a
                          className={`w-full text-wrap ${
                            link.active ? "text-primary font-medium" : ""
                          }`}
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          {link.label}
                        </a>
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
