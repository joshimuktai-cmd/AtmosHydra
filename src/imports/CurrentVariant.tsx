import svgPaths from "./svg-w70msdabvo";

export default function CurrentVariant() {
  return (
    <div className="content-stretch flex items-start relative size-full" data-name="Current variant">
      <div className="h-[32px] relative shrink-0 w-[142px]" data-name="Logo wrap">
        <div className="absolute contents left-0 top-0">
          <div className="absolute bg-black left-0 size-[32px] top-0" />
          <div className="absolute h-[20.868px] left-[5.57px] top-[5.57px] w-[20.869px]">
            <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20.8694 20.8681">
              <g id="Group 1855">
                <path d={svgPaths.p1991fd00} fill="var(--fill-0, white)" id="Subtract" />
                <path d={svgPaths.p17c9cd00} fill="var(--fill-0, white)" id="Subtract_2" />
                <path d={svgPaths.p3db03e70} fill="var(--fill-0, white)" id="Subtract_3" />
                <path d={svgPaths.pa67f000} fill="var(--fill-0, white)" id="Subtract_4" />
              </g>
            </svg>
          </div>
        </div>
        <p className="absolute font-['Figtree:SemiBold',sans-serif] font-semibold inset-[0_33.1%_12.5%_28.17%] leading-[28px] text-[18px] text-black whitespace-nowrap">Atmos</p>
      </div>
    </div>
  );
}