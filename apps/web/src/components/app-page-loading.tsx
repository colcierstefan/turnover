export default function AppPageLoading() {
  return (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-x-0 bottom-0 z-10 h-tab-bar border-t border-line bg-background"
      />
      <main
        aria-busy="true"
        className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-4 pt-4 pb-28"
      >
        <div className="h-[38px] w-2/3 animate-pulse rounded-xl bg-accent-tint" />
        <div className="h-28 animate-pulse rounded-[20px] bg-surface" />
        <div className="h-28 animate-pulse rounded-[20px] bg-surface" />
        <div className="h-28 animate-pulse rounded-[20px] bg-surface" />
      </main>
    </>
  );
}
