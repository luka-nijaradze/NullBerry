// Centers the login / sign-up card on the page.
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-1 items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">{children}</div>
    </main>
  );
}
