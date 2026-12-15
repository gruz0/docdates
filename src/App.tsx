import { DocDatesTracker } from './components/docdates-tracker'
import { ThemeToggle } from './components/theme-toggle'
import { AUTHOR_URL, GUIDE_URL, REPOSITORY_URL, SAY42_URL } from './lib/site'
import { useTheme } from './theme'

export default function App() {
  const { theme, setTheme } = useTheme()

  return (
    <div className="flex min-h-screen flex-col">
      <main className="container mx-auto max-w-6xl flex-1 px-4 py-8 md:py-12 lg:py-16">
        <div className="space-y-12">
          <div className="space-y-4 text-center">
            <h1 className="text-2xl font-bold md:text-3xl lg:text-4xl">Never miss a UAE document date</h1>
            <p className="text-muted-foreground mx-auto max-w-3xl text-base lg:text-lg">
              Track expiry dates for your passport, visa, Emirates ID, and more. Export to your calendar with smart
              reminders.
            </p>
          </div>

          <DocDatesTracker />

          <ThemeToggle theme={theme} onChange={setTheme} />
        </div>
      </main>

      <footer className="text-muted-foreground border-t px-4 py-6 text-center text-sm">
        <p>
          Built by{' '}
          <a href={AUTHOR_URL} className="text-foreground underline underline-offset-2">
            Alexander Kadyrov
          </a>{' '}
          ·{' '}
          <a href={REPOSITORY_URL} className="text-foreground underline underline-offset-2">
            Source on GitHub
          </a>{' '}
          ·{' '}
          <a href={GUIDE_URL} className="text-foreground underline underline-offset-2">
            How it works
          </a>
        </p>
        <p className="mt-2">
          Also by Alexander:{' '}
          <a href={SAY42_URL} className="text-foreground underline underline-offset-2">
            Say42
          </a>
          , post on social media every day, even when your week gets busy.
        </p>
        <p className="mt-2 text-xs">
          DocDates is not affiliated with the UAE government. It provides reminder tools only.
        </p>
        <p className="mt-1 text-xs">No documents are uploaded or stored. All data stays on your device.</p>
      </footer>
    </div>
  )
}
