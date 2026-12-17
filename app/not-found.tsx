export default function NotFound() {
  return (
    <main className="wrap grid min-h-svh content-center gap-6">
      <h1 className="narrow-type text-6xl">This page does not exist</h1>
      <p className="text-lg text-soft">The address may be mistyped, or the project was renamed.</p>
      <p><a href="/" className="btn btn-main">Go to the home page</a></p>
    </main>
  );
}
