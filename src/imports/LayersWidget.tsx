import clsx from "clsx";
import svgPaths from "./svg-q5o35c48mm";
const imgScreenshot20260129At82849Pm2 = "";
type BackgroundImage4Props = {
  additionalClassNames?: string;
};

function BackgroundImage4({ children, additionalClassNames = "" }: React.PropsWithChildren<BackgroundImage4Props>) {
  return (
    <div style={{ "--transform-inner-width": "1200", "--transform-inner-height": "19" } as React.CSSProperties} className={clsx("flex items-center justify-center relative shrink-0", additionalClassNames)}>
      {children}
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

function BackgroundImage3({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="flex-[1_0_0] min-h-px min-w-px relative">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-end relative w-full">{children}</div>
    </div>
  );
}
type BackgroundImage2Props = {
  additionalClassNames?: string;
};

function BackgroundImage2({ children, additionalClassNames = "" }: React.PropsWithChildren<BackgroundImage2Props>) {
  return (
    <div className={clsx("relative shrink-0", additionalClassNames)}>
      <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">{children}</div>
    </div>
  );
}

function BackgroundImage1({ children }: React.PropsWithChildren<{}>) {
  return (
    <BackgroundImage2 additionalClassNames="rounded-[4px] size-[60px]">
      <div className="content-stretch flex items-center justify-center p-[16px] relative size-full">{children}</div>
    </BackgroundImage2>
  );
}
type ButtonsButtonBackgroundImageProps = {
  additionalClassNames?: string;
};

function ButtonsButtonBackgroundImage({ children, additionalClassNames = "" }: React.PropsWithChildren<ButtonsButtonBackgroundImageProps>) {
  return (
    <BackgroundImage1 additionalClassNames={additionalClassNames}>
      <ActionsSldBackgroundImage>{children}</ActionsSldBackgroundImage>
    </BackgroundImage1>
  );
}

function ActionsSldBackgroundImage({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="overflow-clip relative shrink-0 size-[24px]">
      <div className="absolute inset-[8.33%]" data-name="Icon">
        <div className="absolute inset-[-5%]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 22 22">
            {children}
          </svg>
        </div>
      </div>
    </div>
  );
}
type ActionsBackgroundImageProps = {
  additionalClassNames?: string;
};

function ActionsBackgroundImage({ children, additionalClassNames = "" }: React.PropsWithChildren<ActionsBackgroundImageProps>) {
  return (
    <div className={clsx("content-stretch flex items-start relative shrink-0", additionalClassNames)}>
      <BackgroundImage2 additionalClassNames="bg-white rounded-[6px] w-[40px]">
        <div className="content-stretch flex items-center justify-center p-[8px] relative w-full">{children}</div>
      </BackgroundImage2>
    </div>
  );
}

function BackgroundImage({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="overflow-clip relative shrink-0 size-[20px]">
      <div className="absolute inset-[12.5%]" data-name="Icon">
        <div className="absolute inset-[-5.56%]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16.6667 16.6667">
            {children}
          </svg>
        </div>
      </div>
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

export default function LayersWidget() {
  return (
    <div className="bg-[#f5f8ff] relative size-full" data-name="Layers Widget">
      <div className="absolute contents left-0 top-0">
        <div className="absolute bg-white h-[72px] left-0 top-0 w-[1440px]" data-name="Header navigation">
          <div className="-translate-y-1/2 absolute content-stretch flex gap-[8px] items-center right-[11px] top-1/2" data-name="Content">
            <button className="cursor-pointer relative shrink-0 w-[270px]" data-name="Input dropdown">
              <div className="content-stretch flex flex-col gap-[8px] items-start relative w-full">
                <div className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full" data-name="Input with label">
                  <div className="relative rounded-[8px] shrink-0 w-full" data-name="Input">
                    <div className="flex flex-row items-center overflow-clip rounded-[inherit] size-full">
                      <div className="content-stretch flex items-center px-[14px] py-[10px] relative w-full">
                        <div className="content-stretch flex flex-[1_0_0] gap-[8px] items-center min-h-px min-w-px relative" data-name="Content">
                          <BackgroundImage>
                            <path d={svgPaths.p3190da80} id="Icon" stroke="var(--stroke-0, #475467)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                          </BackgroundImage>
                          <p className="flex-[1_0_0] font-['Figtree:Regular',sans-serif] font-normal leading-[24px] min-h-px min-w-px overflow-hidden relative text-[#475467] text-[16px] text-ellipsis text-left whitespace-nowrap">Search</p>
                        </div>
                      </div>
                    </div>
                    <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px]" />
                  </div>
                </div>
              </div>
            </button>
            <ActionsBackgroundImage additionalClassNames="overflow-clip rounded-[16px]">
              <BackgroundImage>
                <path d={svgPaths.p1a8a4a40} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
              </BackgroundImage>
            </ActionsBackgroundImage>
            <ActionsBackgroundImage>
              <div className="overflow-clip relative shrink-0 size-[20px]" data-name="dots-grid">
                <div className="absolute inset-[16.67%]" data-name="Icon">
                  <div className="absolute inset-[-6.25%]">
                    <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 15 15">
                      <g id="Icon">
                        <path d={svgPaths.p12d54100} stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                        <path d={svgPaths.p1f44a700} stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                        <path d={svgPaths.p82e9740} stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                        <path d={svgPaths.p1b9b0400} stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                        <path d={svgPaths.pedc3a80} stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                        <path d={svgPaths.p5a80b00} stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                        <path d={svgPaths.p3815c300} stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                        <path d={svgPaths.p3ed2dd80} stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                        <path d={svgPaths.p39ad1980} stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                      </g>
                    </svg>
                  </div>
                </div>
              </div>
            </ActionsBackgroundImage>
          </div>
          <div className="absolute content-stretch flex items-center left-[24px] top-[14px]">
            <BackgroundImage2 additionalClassNames="rounded-[8px]">
              <div className="content-stretch flex items-center justify-center p-[8px] relative">
                <div className="overflow-clip relative shrink-0 size-[24px]" data-name="menu-01">
                  <div className="absolute bottom-1/4 left-[12.5%] right-[12.5%] top-1/4" data-name="Icon">
                    <div className="absolute inset-[-8.33%_-5.56%]">
                      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20 14">
                        <path d="M1 7H19M1 1H19M1 13H19" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </BackgroundImage2>
          </div>
        </div>
      </div>
      <div className="absolute contents left-0 top-[72px]">
        <div className="absolute h-[908px] left-0 top-[72px] w-[1440px]" data-name="Screenshot 2026-01-29 at 8.28.49 PM 2">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgScreenshot20260129At82849Pm2} />
        </div>
      </div>
      <div className="absolute bottom-0 contents left-0">
        <div className="absolute bottom-0 contents left-0">
          <div className="absolute bottom-0 h-[132px] left-0 w-[1440px]">
            <div className="absolute bg-gradient-to-b bottom-0 from-[rgba(241,241,241,0)] h-[132px] left-0 right-0 to-[rgba(0,0,0,0.4)]" data-name="bottom mask" />
            <div className="absolute bottom-0 h-[calc(100%-calc(50%+12px)+0px)] left-1/2 pointer-events-none top-[calc(50%+12px)]">
              <div className="-translate-x-1/2 -translate-y-1/2 bg-[#fdfdfd] content-stretch flex gap-[6px] items-center justify-center overflow-clip p-[12px] pointer-events-auto rounded-[4px] shadow-[0px_1px_3px_0px_rgba(16,24,40,0.1),0px_1px_2px_0px_rgba(16,24,40,0.06),0px_0px_0px_4px_rgba(152,162,179,0.14)] sticky top-0" data-name="actions_SLD">
                <BackgroundImage1>
                  <div className="overflow-clip relative shrink-0 size-[24px]" data-name="navigation-pointer-01">
                    <div className="absolute inset-[9.96%_9.96%_9.91%_9.9%]" data-name="Icon">
                      <div className="absolute inset-[-5.2%]">
                        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 21.2319 21.2319">
                          <path d={svgPaths.p3d31fd00} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </BackgroundImage1>
                <ButtonsButtonBackgroundImage>
                  <g id="Icon">
                    <path d={svgPaths.pe01380} stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                    <path d={svgPaths.p29896c00} stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                    <path d={svgPaths.p12634d80} stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                    <path d={svgPaths.p81bc040} stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                  </g>
                </ButtonsButtonBackgroundImage>
                <ButtonsButtonBackgroundImage additionalClassNames="bg-white">
                  <path d={svgPaths.p59da100} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </ButtonsButtonBackgroundImage>
                <BackgroundImage1 additionalClassNames="bg-white">
                  <div className="overflow-clip relative shrink-0 size-[24px]" data-name="layers-three-01">
                    <div className="absolute inset-[8.58%_8.33%]" data-name="Icon">
                      <div className="absolute inset-[-5.03%_-5%]">
                        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 22.0004 21.882">
                          <path d={svgPaths.p2b36ad00} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </BackgroundImage1>
                <BackgroundImage1 additionalClassNames="bg-white">
                  <div className="overflow-clip relative shrink-0 size-[24px]" data-name="clock-fast-forward">
                    <div className="absolute inset-[12.5%_5.42%_12.5%_12.5%]" data-name="Icon">
                      <div className="absolute inset-[-5.56%_-5.08%]">
                        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 21.7 20">
                          <path d={svgPaths.p1619a780} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </BackgroundImage1>
                <BackgroundImage4 additionalClassNames="h-[60px] w-px">
                  <div className="flex-none rotate-90">
                    <div className="h-px relative w-[60px]" data-name="Divider">
                      <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 60 1">
                        <path clipRule="evenodd" d="M60 1H0V0H60V1Z" fill="var(--fill-0, #EAECF0)" fillRule="evenodd" id="Divider" />
                      </svg>
                    </div>
                  </div>
                </BackgroundImage4>
                <div className="content-stretch flex gap-[6px] items-center relative shrink-0">
                  <BackgroundImage1>
                    <div className="overflow-clip relative shrink-0 size-[24px]" data-name="bell-01">
                      <div className="absolute inset-[8.33%_13.59%]" data-name="Icon">
                        <div className="absolute inset-[-5%_-5.72%]">
                          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 19.478 22">
                            <path d={svgPaths.p1924ad80} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </BackgroundImage1>
                  <div className="bg-white relative rounded-[4px] shrink-0 size-[60px]" data-name="Buttons/Button">
                    <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                      <div className="content-stretch flex items-center justify-center p-[16px] relative size-full">
                        <div className="overflow-clip relative shrink-0 size-[24px]" data-name="left-indent-01">
                          <div className="absolute inset-[16.67%_12.5%]" data-name="Icon">
                            <div className="absolute inset-[-6.25%_-5.56%]">
                              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20 18">
                                <path d={svgPaths.p2dedf40} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                              </svg>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div aria-hidden="true" className="absolute border border-solid border-white inset-0 pointer-events-none rounded-[4px]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute backdrop-blur-[2.75px] content-stretch flex flex-col gap-[12px] items-center left-[16px] overflow-clip p-[12px] rounded-[4px] shadow-[0px_4px_12px_0px_rgba(112,121,143,0.12)] top-[108px] w-[166px]" data-name="Invite collaborators" style={{ backgroundImage: "linear-gradient(145.932deg, rgba(255, 255, 255, 0.76) 1.8208%, rgba(245, 245, 245, 0.8) 104.24%)" }}>
        <div className="bg-[rgba(255,255,255,0.81)] content-stretch flex h-[52px] items-center justify-center px-[8px] relative rounded-[4px] shrink-0 w-[148px]" data-name="Container">
          <BackgroundImage3>
            <div className="content-stretch flex flex-[1_0_0] gap-[12px] h-[27px] items-center min-h-px min-w-px relative">
              <ContainerBackgroundImage text="Near-Space Layer" text1="Above 60,000 ft" />
              <BackgroundImage4 additionalClassNames="size-[18px]">
                <div className="-rotate-90 flex-none">
                  <div className="relative size-[18px]" data-name="Icon">
                    <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18 18">
                      <g id="Icon">
                        <path d="M6.75 13.5L11.25 9L6.75 4.5" id="Vector" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                      </g>
                    </svg>
                  </div>
                </div>
              </BackgroundImage4>
            </div>
          </BackgroundImage3>
        </div>
        <div className="content-stretch flex flex-col gap-[8px] items-start relative rounded-[4px] shrink-0 w-[148px]">
          <div className="content-stretch flex items-center justify-center px-[8px] py-[12px] relative shrink-0 w-[224px]" data-name="Container">
            <BackgroundImage3>
              <div className="content-stretch flex flex-[1_0_0] h-[27px] items-center min-h-px min-w-px relative">
                <ContainerBackgroundImage text="High Altitude Layer" text1="30,000 – 60,000 ft" />
              </div>
            </BackgroundImage3>
          </div>
          <div className="content-stretch flex items-center justify-center px-[8px] py-[12px] relative shrink-0 w-[224px]" data-name="Container">
            <BackgroundImage3>
              <div className="content-stretch flex flex-[1_0_0] h-[27px] items-center min-h-px min-w-px relative">
                <div className="content-stretch flex flex-[1_0_0] flex-col items-start leading-[normal] min-h-px min-w-px relative" data-name="Container">
                  <p className="font-['Figtree:SemiBold',sans-serif] font-semibold h-[14px] relative shrink-0 text-[12px] text-black w-[132px] whitespace-pre-wrap">Medium Altitude Layer</p>
                  <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#667085] text-[10px]">10,000 – 30,000 ft</p>
                </div>
              </div>
            </BackgroundImage3>
          </div>
          <div className="content-stretch flex items-center justify-center px-[8px] py-[12px] relative shrink-0 w-[224px]" data-name="Container">
            <BackgroundImage3>
              <div className="content-stretch flex flex-[1_0_0] h-[27px] items-center min-h-px min-w-px relative">
                <ContainerBackgroundImage text="Low-Altitude Layer" text1="100 ft – 10,000 ft" />
              </div>
            </BackgroundImage3>
          </div>
          <div className="content-stretch flex items-center justify-center px-[8px] py-[12px] relative shrink-0 w-[224px]" data-name="Container">
            <BackgroundImage3>
              <div className="content-stretch flex flex-[1_0_0] h-[27px] items-center min-h-px min-w-px relative">
                <div className="content-stretch flex flex-[1_0_0] flex-col items-start leading-[normal] min-h-px min-w-px relative" data-name="Container">
                  <p className="font-['Figtree:SemiBold',sans-serif] font-semibold h-[14px] relative shrink-0 text-[12px] text-black w-[112px] whitespace-pre-wrap">{`Ground  Layer`}</p>
                  <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#667085] text-[10px]">0–100 ft AGL</p>
                </div>
              </div>
            </BackgroundImage3>
          </div>
        </div>
      </div>
      <div className="absolute backdrop-blur-[2px] content-stretch flex gap-[10px] items-center left-[1063px] p-[13px] rounded-[2px] top-[108px]" data-name="MapSelectionPill" style={{ backgroundImage: "linear-gradient(93.2795deg, rgba(255, 255, 255, 0.88) 0%, rgba(232, 232, 232, 0.43) 101.31%)" }}>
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
              <div className="h-[12px] relative shrink-0 w-[55px]" data-name="Text">
                <div className="bg-clip-padding border-0 border-[transparent] border-solid overflow-clip relative rounded-[inherit] size-full">
                  <p className="absolute font-['Figtree:Medium',sans-serif] font-medium leading-[12px] left-0 text-[#101828] text-[12px] top-[-0.5px] w-[53px] whitespace-pre-wrap">Jalandhar</p>
                </div>
              </div>
            </div>
            <div className="bg-[#f04438] content-stretch flex gap-[4px] h-[16px] items-center justify-center p-px relative rounded-[2px] shrink-0 w-[45px]" data-name="Container">
              <div aria-hidden="true" className="absolute border border-[#f04438] border-solid inset-0 pointer-events-none rounded-[2px]" />
              <div className="bg-white opacity-100 rounded-[2px] shrink-0 size-[4px]" data-name="Container" />
              <div className="h-[10px] relative shrink-0 w-[21.93px]" data-name="Text">
                <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
                  <p className="absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[10px] left-0 text-[10px] text-white top-0 tracking-[0.2px] uppercase">LIVE</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}