
import './globals.css'



export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>
          <header className="justify-center items-center">
            <h1>Welcome</h1>

          </header>
          {children}
      </body>
    </html>
  )
}