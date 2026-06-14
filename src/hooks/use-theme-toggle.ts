import { useTheme } from "next-themes"

export function useThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme()

  const toggleTheme = () => {
    const isDark = document.documentElement.classList.contains("dark")
    const switchTheme = () => {
      setTheme(isDark ? "light" : "dark")
    }

    if (!document.startViewTransition) {
      switchTheme()
      return
    }

    document.startViewTransition(switchTheme)
  }

  return {
    theme,
    resolvedTheme,
    toggleTheme,
    isDark: resolvedTheme === "dark",
  }
}
