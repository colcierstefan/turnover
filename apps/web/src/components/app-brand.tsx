import AppBrandMark from "@/components/app-brand-mark";

export default function AppBrand() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex size-10 items-center justify-center rounded-xl bg-accent">
        <AppBrandMark size={22} />
      </span>
      <span className="text-[22px] font-bold tracking-[-0.02em]">Turnover</span>
    </div>
  );
}
