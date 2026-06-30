function BackgroundImage({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="flex-[1_0_0] min-h-px min-w-px relative">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-end relative w-full">{children}</div>
    </div>
  );
}
type ContainerBackgroundImageProps = {
  text: string;
  text1: string;
};

function ContainerBackgroundImage({ text, text1 }: ContainerBackgroundImageProps) {
  return (
    <div className="content-stretch flex flex-[1_0_0] flex-col items-start leading-[normal] min-h-px min-w-px relative">
      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold h-[14px] relative shrink-0 text-[12px] text-black w-[112px] whitespace-pre-wrap">{text}</p>
      <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#667085] text-[10px]">{text1}</p>
    </div>
  );
}

export default function InviteCollaborators() {
  return (
    <div className="backdrop-blur-[2.75px] content-stretch flex flex-col gap-[12px] items-center overflow-clip p-[12px] relative rounded-[4px] shadow-[0px_4px_12px_0px_rgba(112,121,143,0.12)] size-full" data-name="Invite collaborators" style={{ backgroundImage: "linear-gradient(145.932deg, rgba(255, 255, 255, 0.76) 1.8208%, rgba(245, 245, 245, 0.8) 104.24%)" }}>
      <div className="bg-[rgba(255,255,255,0.81)] content-stretch flex h-[52px] items-center justify-center px-[8px] relative rounded-[4px] shrink-0 w-[148px]" data-name="Container">
        <BackgroundImage>
          <div className="content-stretch flex flex-[1_0_0] gap-[12px] h-[27px] items-center min-h-px min-w-px relative">
            <ContainerBackgroundImage text="Near-Space Layer" text1="Above 60,000 ft" />
            <div className="flex items-center justify-center relative shrink-0 size-[18px]" style={{ "--transform-inner-width": "1200", "--transform-inner-height": "19" } as React.CSSProperties}>
              <div className="-rotate-90 flex-none">
                <div className="relative size-[18px]" data-name="Icon">
                  <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18 18">
                    <g id="Icon">
                      <path d="M6.75 13.5L11.25 9L6.75 4.5" id="Vector" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                    </g>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </BackgroundImage>
      </div>
      <div className="content-stretch flex flex-col gap-[8px] items-start relative rounded-[4px] shrink-0 w-[148px]">
        <div className="content-stretch flex items-center justify-center px-[8px] py-[12px] relative shrink-0 w-[224px]" data-name="Container">
          <BackgroundImage>
            <div className="content-stretch flex flex-[1_0_0] h-[27px] items-center min-h-px min-w-px relative">
              <ContainerBackgroundImage text="High Altitude Layer" text1="30,000 – 60,000 ft" />
            </div>
          </BackgroundImage>
        </div>
        <div className="content-stretch flex items-center justify-center px-[8px] py-[12px] relative shrink-0 w-[224px]" data-name="Container">
          <BackgroundImage>
            <div className="content-stretch flex flex-[1_0_0] h-[27px] items-center min-h-px min-w-px relative">
              <div className="content-stretch flex flex-[1_0_0] flex-col items-start leading-[normal] min-h-px min-w-px relative" data-name="Container">
                <p className="font-['Figtree:SemiBold',sans-serif] font-semibold h-[14px] relative shrink-0 text-[12px] text-black w-[132px] whitespace-pre-wrap">Medium Altitude Layer</p>
                <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#667085] text-[10px]">10,000 – 30,000 ft</p>
              </div>
            </div>
          </BackgroundImage>
        </div>
        <div className="content-stretch flex items-center justify-center px-[8px] py-[12px] relative shrink-0 w-[224px]" data-name="Container">
          <BackgroundImage>
            <div className="content-stretch flex flex-[1_0_0] h-[27px] items-center min-h-px min-w-px relative">
              <ContainerBackgroundImage text="Low-Altitude Layer" text1="100 ft – 10,000 ft" />
            </div>
          </BackgroundImage>
        </div>
        <div className="content-stretch flex items-center justify-center px-[8px] py-[12px] relative shrink-0 w-[224px]" data-name="Container">
          <BackgroundImage>
            <div className="content-stretch flex flex-[1_0_0] h-[27px] items-center min-h-px min-w-px relative">
              <div className="content-stretch flex flex-[1_0_0] flex-col items-start leading-[normal] min-h-px min-w-px relative" data-name="Container">
                <p className="font-['Figtree:SemiBold',sans-serif] font-semibold h-[14px] relative shrink-0 text-[12px] text-black w-[112px] whitespace-pre-wrap">{`Ground  Layer`}</p>
                <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#667085] text-[10px]">0–100 ft AGL</p>
              </div>
            </div>
          </BackgroundImage>
        </div>
      </div>
    </div>
  );
}