export default function Badge() {
  return (
    <div className="bg-white relative rounded-[6px] size-full" data-name="Badge">
      <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[6px] shadow-[0px_2px_4px_0px_rgba(112,120,143,0.16)]" />
      <div className="flex flex-row items-center size-full">
        <div className="content-stretch flex gap-[4px] items-center px-[6px] py-[2px] relative size-full">
          <div className="relative shrink-0 size-[8px]" data-name="_Dot">
            <div className="absolute left-px size-[6px] top-px" data-name="Dot">
              <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 6 6">
                <circle cx="3" cy="3" fill="var(--fill-0, #667085)" id="Dot" r="3" />
              </svg>
            </div>
          </div>
          <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[18px] relative shrink-0 text-[#344054] text-[12px] text-center whitespace-nowrap">Label</p>
        </div>
      </div>
    </div>
  );
}