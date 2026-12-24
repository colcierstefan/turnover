export default function AppPageLoading() {
  return (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-x-0 bottom-0 z-10 h-[calc(68px+env(safe-area-inset-bottom))] border-t border-line bg-surface"
      />
      <main
        aria-busy="true"
        className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-4 pt-4 pb-28"
      >
        <div className="h-[34px] w-2/3 animate-pulse rounded-lg bg-skeleton" />
        <div className="h-28 animate-pulse rounded-2xl bg-skeleton" />
        <div className="h-28 animate-pulse rounded-2xl bg-skeleton" />
        <div className="h-28 animate-pulse rounded-2xl bg-skeleton" />
      </main>
    </>
  );
}
