import clsx from "clsx";
import svgPaths from "./svg-owbntykd8r";
type BackgroundImageProps = {
  additionalClassNames?: string;
};

function BackgroundImage({ children, additionalClassNames = "" }: React.PropsWithChildren<BackgroundImageProps>) {
  return (
    <div className={clsx("relative shrink-0", additionalClassNames)}>
      <div className="bg-clip-padding border-0 border-[transparent] border-solid overflow-clip relative rounded-[inherit] size-full">{children}</div>
    </div>
  );
}

function IconBackgroundImage({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="relative shrink-0 size-[13px]">
      <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 13 13">
        {children}
      </svg>
    </div>
  );
}

export default function MapSelectionPill() {
  return (
    <div className="backdrop-blur-[2px] content-stretch flex gap-[10px] items-center p-[13px] relative rounded-[2px] size-full" data-name="MapSelectionPill" style={{ backgroundImage: "linear-gradient(93.3292deg, rgba(255, 255, 255, 0.88) 0%, rgba(232, 232, 232, 0.43) 101.31%)" }}>
      <div aria-hidden="true" className="absolute border border-[rgba(0,0,0,0.08)] border-solid inset-0 pointer-events-none rounded-[2px] shadow-[0px_2px_8px_0px_rgba(0,0,0,0.08),0px_1px_3px_0px_rgba(0,0,0,0.06)]" />
      <div className="h-[13px] relative shrink-0 w-[143.594px]" data-name="Container">
        <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[6px] items-center relative size-full">
          <IconBackgroundImage>
            <g clipPath="url(#clip0_82_7702)" id="Icon" opacity="0.7">
              <path d={svgPaths.p1d11280} id="Vector" stroke="var(--stroke-0, #101828)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.08333" />
              <path d={svgPaths.p2fb53000} id="Vector_2" stroke="var(--stroke-0, #101828)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.08333" />
            </g>
            <defs>
              <clipPath id="clip0_82_7702">
                <rect fill="white" height="13" width="13" />
              </clipPath>
            </defs>
          </IconBackgroundImage>
          <div className="flex-[1_0_0] h-[12px] min-h-px min-w-px relative" data-name="Container">
            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
              <div className="flex-[1_0_0] h-[12px] min-h-px min-w-px relative" data-name="Text">
                <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
                  <p className="absolute font-['Figtree:Medium',sans-serif] font-medium leading-[12px] left-0 text-[#101828] text-[12px] top-[-0.5px]">25 Jan 2025, 10:30 Hrs</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-[#101828] h-[18px] opacity-15 shrink-0 w-px" data-name="Container" />
      <div className="relative shrink-0">
        <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[20px] items-center relative">
          <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-name="Container">
            <IconBackgroundImage>
              <g id="Icon" opacity="0.7">
                <path d={svgPaths.p1d79ab00} id="Vector" stroke="var(--stroke-0, #101828)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.08333" />
                <path d={svgPaths.p37a0d000} id="Vector_2" stroke="var(--stroke-0, #101828)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.08333" />
              </g>
            </IconBackgroundImage>
            <BackgroundImage additionalClassNames="h-[12px] w-[55px]">
              <p className="absolute font-['Figtree:Medium',sans-serif] font-medium leading-[12px] left-0 text-[#101828] text-[12px] top-[-0.5px] w-[53px] whitespace-pre-wrap">Jalandhar</p>
            </BackgroundImage>
          </div>
          <div className="bg-[#fef3f2] content-stretch flex gap-[4px] h-[18px] items-center pl-[6px] relative rounded-[2px] shrink-0 w-[50px]" data-name="Container">
            <BackgroundImage additionalClassNames="size-[8px]">
              <div className="absolute inset-[12.5%_12.5%_12.5%_8.33%]" data-name="Icon">
                <div className="absolute inset-[-5.56%_-5.26%]">
                  <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 7 6.66667">
                    <path d={svgPaths.p31172160} id="Icon" stroke="var(--stroke-0, #595959)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="0.666667" />
                  </svg>
                </div>
              </div>
            </BackgroundImage>
            <div className="h-[10px] relative shrink-0 w-[21.93px]" data-name="Text">
              <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
                <p className="absolute font-['Figtree:Medium',sans-serif] font-medium leading-[10px] left-0 text-[#393939] text-[10px] top-0 tracking-[0.2px]">Reset</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}