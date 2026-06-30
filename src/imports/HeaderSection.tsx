import clsx from "clsx";
import svgPaths from "./svg-x67e8xmn3m";
const imgAvatar = "";
type InputProps = {
  additionalClassNames?: string;
};

function Input({ children, additionalClassNames = "" }: React.PropsWithChildren<InputProps>) {
  return (
    <div className={clsx("absolute bg-white h-[40px] rounded-[4px] top-0", additionalClassNames)}>
      <div className="content-stretch flex gap-[8px] items-center overflow-clip px-[16px] py-[10px] relative rounded-[inherit] size-full">{children}</div>
      <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[4px]" />
    </div>
  );
}

function Wrapper2({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="flex flex-row items-center justify-center size-full">
      <div className="content-stretch flex items-center justify-center px-[8px] py-[4px] relative">{children}</div>
    </div>
  );
}

function Wrapper1({ children }: React.PropsWithChildren<{}>) {
  return (
    <Wrapper2>
      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#344054] text-[14px]">{children}</p>
    </Wrapper2>
  );
}

function HomeLine({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="overflow-clip relative shrink-0 size-[20px]">
      <div className="absolute inset-[9.45%_12.5%_12.5%_12.5%]" data-name="Icon">
        <div className="absolute inset-[-5.34%_-5.56%]">{children}</div>
      </div>
    </div>
  );
}

function Wrapper({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="overflow-clip relative shrink-0 size-[20px]">
      <div className="absolute bottom-[37.5%] left-1/4 right-1/4 top-[37.5%]" data-name="Icon">
        <div className="absolute inset-[-16.67%_-8.33%]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 11.6667 6.66667">
            {children}
          </svg>
        </div>
      </div>
    </div>
  );
}

function ChevronDown() {
  return (
    <Wrapper>
      <path d={svgPaths.p1b1fa300} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
    </Wrapper>
  );
}
type ContentProps = {
  text: string;
  text1: string;
};

function Content({ text, text1 }: ContentProps) {
  return (
    <div className="content-stretch flex flex-[1_0_0] gap-[8px] items-center leading-[24px] min-h-px min-w-px relative text-[16px]">
      <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467]">{text}</p>
      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold relative shrink-0 text-[#182230]">{text1}</p>
    </div>
  );
}

function TabsChevronRight() {
  return (
    <div className="overflow-clip relative shrink-0 size-[16px]">
      <div className="absolute bottom-1/4 left-[37.5%] right-[37.5%] top-1/4" data-name="Icon">
        <div className="absolute inset-[-8.33%_-16.67%]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 5.33333 9.33333">
            <path d={svgPaths.p3ec8f700} id="Icon" stroke="var(--stroke-0, #D0D5DD)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33333" />
          </svg>
        </div>
      </div>
    </div>
  );
}
type BreadcrumbButtonBaseHelperProps = {
  additionalClassNames?: string;
};

function BreadcrumbButtonBaseHelper({ additionalClassNames = "" }: BreadcrumbButtonBaseHelperProps) {
  return (
    <div className={clsx("content-stretch flex items-start relative", additionalClassNames)}>
      <HomeLine>
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20.0003 20.7331">
          <path d={svgPaths.p1b0ddd00} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
        </svg>
      </HomeLine>
    </div>
  );
}
type BreadcrumbButtonBaseText2Props = {
  text: string;
};

function BreadcrumbButtonBaseText2({ text }: BreadcrumbButtonBaseText2Props) {
  return <Wrapper1>{text}</Wrapper1>;
}
type Text1Props = {
  text: string;
  additionalClassNames?: string;
};

function Text1({ text, additionalClassNames = "" }: Text1Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#6927da] text-[14px]">{text}</p>
    </div>
  );
}
type BreadcrumbButtonBaseText1Props = {
  text: string;
};

function BreadcrumbButtonBaseText1({ text }: BreadcrumbButtonBaseText1Props) {
  return (
    <div className="flex flex-row items-center justify-center size-full">
      <Text1 text={text} />
    </div>
  );
}
type TextProps = {
  text: string;
  additionalClassNames?: string;
};

function Text({ text, additionalClassNames = "" }: TextProps) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#475467] text-[14px]">{text}</p>
    </div>
  );
}
type BreadcrumbButtonBaseTextProps = {
  text: string;
};

function BreadcrumbButtonBaseText({ text }: BreadcrumbButtonBaseTextProps) {
  return (
    <div className="flex flex-row items-center justify-center size-full">
      <Text text={text} />
    </div>
  );
}
type BreadcrumbButtonBaseProps = {
  className?: string;
  current?: boolean;
  icon?: boolean;
  state?: "Default" | "Hover" | "Focused";
  type?: "Text" | "Button brand" | "Button gray";
};

function BreadcrumbButtonBase({ className, current = false, icon = true, state = "Default", type = "Text" }: BreadcrumbButtonBaseProps) {
  if (!current && type === "Text" && !icon && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Current=False, Type=Text, Icon=False, State=Focused">
        <BreadcrumbButtonBaseText text="Projects" />
      </div>
    );
  }
  if (current && type === "Text" && !icon && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Current=True, Type=Text, Icon=False, State=Focused">
        <BreadcrumbButtonBaseText1 text="Projects" />
      </div>
    );
  }
  if (!current && type === "Button brand" && !icon && state === "Focused") {
    return (
      <div className={className || "relative rounded-[6px]"} data-name="Current=False, Type=Button brand, Icon=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <Text text="Projects" additionalClassNames="px-[8px] py-[4px]" />
        </div>
      </div>
    );
  }
  if (!current && type === "Button gray" && !icon && state === "Focused") {
    return (
      <div className={className || "relative rounded-[6px]"} data-name="Current=False, Type=Button gray, Icon=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <Text text="Projects" additionalClassNames="px-[8px] py-[4px]" />
        </div>
      </div>
    );
  }
  if (current && type === "Button brand" && !icon && state === "Focused") {
    return (
      <div className={className || "bg-[#f5f3ff] relative rounded-[6px]"} data-name="Current=True, Type=Button brand, Icon=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <Text1 text="Projects" additionalClassNames="px-[8px] py-[4px]" />
        </div>
      </div>
    );
  }
  if (current && type === "Button gray" && !icon && state === "Focused") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[6px]"} data-name="Current=True, Type=Button gray, Icon=False, State=Focused">
        <BreadcrumbButtonBaseText2 text="Projects" />
      </div>
    );
  }
  if (!current && type === "Text" && !icon && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Current=False, Type=Text, Icon=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#182230] text-[14px]">Projects</p>
          </div>
        </div>
      </div>
    );
  }
  if (current && type === "Text" && !icon && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Current=True, Type=Text, Icon=False, State=Hover">
        <BreadcrumbButtonBaseText1 text="Projects" />
      </div>
    );
  }
  if (!current && type === "Button brand" && !icon && state === "Hover") {
    return (
      <div className={className || "bg-[#f5f3ff] relative rounded-[6px]"} data-name="Current=False, Type=Button brand, Icon=False, State=Hover">
        <Wrapper2>
          <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#6927da] text-[14px]">Projects</p>
        </Wrapper2>
      </div>
    );
  }
  if (!current && type === "Button gray" && !icon && state === "Hover") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[6px]"} data-name="Current=False, Type=Button gray, Icon=False, State=Hover">
        <Wrapper2>
          <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#344054] text-[14px]">Projects</p>
        </Wrapper2>
      </div>
    );
  }
  if (current && type === "Button brand" && !icon && state === "Hover") {
    return (
      <div className={className || "bg-[#f5f3ff] relative rounded-[6px]"} data-name="Current=True, Type=Button brand, Icon=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <Text1 text="Projects" additionalClassNames="px-[8px] py-[4px]" />
        </div>
      </div>
    );
  }
  if (current && type === "Button gray" && !icon && state === "Hover") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[6px]"} data-name="Current=True, Type=Button gray, Icon=False, State=Hover">
        <BreadcrumbButtonBaseText2 text="Projects" />
      </div>
    );
  }
  if (!current && type === "Text" && !icon && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Current=False, Type=Text, Icon=False, State=Default">
        <BreadcrumbButtonBaseText text="Projects" />
      </div>
    );
  }
  if (current && type === "Text" && !icon && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Current=True, Type=Text, Icon=False, State=Default">
        <BreadcrumbButtonBaseText1 text="Projects" />
      </div>
    );
  }
  if (!current && type === "Button brand" && !icon && state === "Default") {
    return (
      <div className={className || "relative rounded-[6px]"} data-name="Current=False, Type=Button brand, Icon=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <Text text="Projects" additionalClassNames="px-[8px] py-[4px]" />
        </div>
      </div>
    );
  }
  if (!current && type === "Button gray" && !icon && state === "Default") {
    return (
      <div className={className || "relative rounded-[6px]"} data-name="Current=False, Type=Button gray, Icon=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <Text text="Projects" additionalClassNames="px-[8px] py-[4px]" />
        </div>
      </div>
    );
  }
  if (current && type === "Button brand" && !icon && state === "Default") {
    return (
      <div className={className || "bg-[#f5f3ff] relative rounded-[6px]"} data-name="Current=True, Type=Button brand, Icon=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <Text1 text="Projects" additionalClassNames="px-[8px] py-[4px]" />
        </div>
      </div>
    );
  }
  if (current && type === "Button gray" && !icon && state === "Default") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[6px]"} data-name="Current=True, Type=Button gray, Icon=False, State=Default">
        <BreadcrumbButtonBaseText2 text="Projects" />
      </div>
    );
  }
  if (!current && type === "Text" && icon && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Current=False, Type=Text, Icon=True, State=Focused">
        <BreadcrumbButtonBaseHelper />
      </div>
    );
  }
  if (current && type === "Text" && icon && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Current=True, Type=Text, Icon=True, State=Focused">
        <BreadcrumbButtonBaseHelper />
      </div>
    );
  }
  if (!current && type === "Button brand" && icon && state === "Focused") {
    return (
      <div className={className || "relative rounded-[6px]"} data-name="Current=False, Type=Button brand, Icon=True, State=Focused">
        <BreadcrumbButtonBaseHelper additionalClassNames="p-[4px]" />
      </div>
    );
  }
  if (!current && type === "Button gray" && icon && state === "Focused") {
    return (
      <div className={className || "relative rounded-[6px]"} data-name="Current=False, Type=Button gray, Icon=True, State=Focused">
        <BreadcrumbButtonBaseHelper additionalClassNames="p-[4px]" />
      </div>
    );
  }
  if (current && type === "Button brand" && icon && state === "Focused") {
    return (
      <div className={className || "bg-[#f5f3ff] relative rounded-[6px]"} data-name="Current=True, Type=Button brand, Icon=True, State=Focused">
        <BreadcrumbButtonBaseHelper additionalClassNames="p-[4px]" />
      </div>
    );
  }
  if (current && type === "Button gray" && icon && state === "Focused") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[6px]"} data-name="Current=True, Type=Button gray, Icon=True, State=Focused">
        <BreadcrumbButtonBaseHelper additionalClassNames="p-[4px]" />
      </div>
    );
  }
  if (!current && type === "Text" && icon && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Current=False, Type=Text, Icon=True, State=Hover">
        <BreadcrumbButtonBaseHelper />
      </div>
    );
  }
  if (current && type === "Text" && icon && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Current=True, Type=Text, Icon=True, State=Hover">
        <BreadcrumbButtonBaseHelper />
      </div>
    );
  }
  if (!current && type === "Button brand" && icon && state === "Hover") {
    return (
      <div className={className || "bg-[#f5f3ff] relative rounded-[6px]"} data-name="Current=False, Type=Button brand, Icon=True, State=Hover">
        <BreadcrumbButtonBaseHelper additionalClassNames="p-[4px]" />
      </div>
    );
  }
  if (!current && type === "Button gray" && icon && state === "Hover") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[6px]"} data-name="Current=False, Type=Button gray, Icon=True, State=Hover">
        <BreadcrumbButtonBaseHelper additionalClassNames="p-[4px]" />
      </div>
    );
  }
  if (current && type === "Button brand" && icon && state === "Hover") {
    return (
      <div className={className || "bg-[#f5f3ff] relative rounded-[6px]"} data-name="Current=True, Type=Button brand, Icon=True, State=Hover">
        <BreadcrumbButtonBaseHelper additionalClassNames="p-[4px]" />
      </div>
    );
  }
  if (current && type === "Button gray" && icon && state === "Hover") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[6px]"} data-name="Current=True, Type=Button gray, Icon=True, State=Hover">
        <BreadcrumbButtonBaseHelper additionalClassNames="p-[4px]" />
      </div>
    );
  }
  if (current && type === "Text" && icon && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Current=True, Type=Text, Icon=True, State=Default">
        <BreadcrumbButtonBaseHelper />
      </div>
    );
  }
  if (!current && type === "Button brand" && icon && state === "Default") {
    return (
      <div className={className || "relative rounded-[6px]"} data-name="Current=False, Type=Button brand, Icon=True, State=Default">
        <BreadcrumbButtonBaseHelper additionalClassNames="p-[4px]" />
      </div>
    );
  }
  if (!current && type === "Button gray" && icon && state === "Default") {
    return (
      <div className={className || "relative rounded-[6px]"} data-name="Current=False, Type=Button gray, Icon=True, State=Default">
        <div className="content-stretch flex items-start p-[4px] relative">
          <HomeLine>
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16.6669 17.2776">
              <path d={svgPaths.p355a1380} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
            </svg>
          </HomeLine>
        </div>
      </div>
    );
  }
  if (current && type === "Button brand" && icon && state === "Default") {
    return (
      <div className={className || "bg-[#f5f3ff] relative rounded-[6px]"} data-name="Current=True, Type=Button brand, Icon=True, State=Default">
        <BreadcrumbButtonBaseHelper additionalClassNames="p-[4px]" />
      </div>
    );
  }
  if (current && type === "Button gray" && icon && state === "Default") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[6px]"} data-name="Current=True, Type=Button gray, Icon=True, State=Default">
        <BreadcrumbButtonBaseHelper additionalClassNames="p-[4px]" />
      </div>
    );
  }
  return (
    <div className={className || "relative"} data-name="Current=False, Type=Text, Icon=True, State=Default">
      <BreadcrumbButtonBaseHelper />
    </div>
  );
}

export default function HeaderSection() {
  return (
    <div className="bg-white content-stretch flex flex-col items-start pb-[24px] pt-[16px] relative shadow-[0px_8px_20px_0px_rgba(112,121,143,0.12)] size-full" data-name="Header section">
      <div className="content-stretch flex flex-col items-start relative shrink-0 w-[1360px]" data-name="Header section">
        <div className="relative shrink-0 w-full" data-name="Container">
          <div className="content-stretch flex flex-col gap-[24px] items-start px-[32px] relative w-full">
            <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0 w-full" data-name="Page header">
              <div className="relative shrink-0" data-name="Breadcrumbs">
                <div className="flex flex-row items-center size-full">
                  <div className="content-stretch flex items-center relative">
                    <div className="content-stretch flex gap-[8px] items-center relative shrink-0" data-name="Tabs">
                      <BreadcrumbButtonBase className="relative rounded-[6px] shrink-0" type="Button gray" />
                      <TabsChevronRight />
                      <div className="relative rounded-[6px] shrink-0" data-name="_Breadcrumb button base">
                        <div className="flex flex-row items-center justify-center size-full">
                          <Text text="Dashboard" additionalClassNames="px-[8px] py-[4px]" />
                        </div>
                      </div>
                      <TabsChevronRight />
                      <div className="relative rounded-[6px] shrink-0" data-name="_Breadcrumb button base">
                        <div className="flex flex-row items-center justify-center size-full">
                          <Text text="..." additionalClassNames="px-[8px] py-[4px]" />
                        </div>
                      </div>
                      <TabsChevronRight />
                      <div className="bg-[#f9fafb] relative rounded-[6px] shrink-0" data-name="_Breadcrumb button base">
                        <Wrapper1>{`AT&C Losses - Kota Circle`}</Wrapper1>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="content-center flex flex-wrap gap-[20px_16px] items-center relative shrink-0 w-full" data-name="Content">
                <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-h-px min-w-[320px] relative" data-name="Text and supporting text">
                  <div className="content-stretch flex gap-[16px] items-center relative shrink-0" data-name="Header">
                    <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[38px] relative shrink-0 text-[#101828] text-[30px]">{`AT&C Losses`}</p>
                  </div>
                  <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[24px] min-w-full relative shrink-0 text-[#475467] text-[16px] w-[min-content] whitespace-pre-wrap">{`Monitor AT&C Losses against selected jurisdiction `}</p>
                </div>
                <div className="content-stretch flex gap-[12px] items-center relative rounded-[4px] shrink-0" data-name="Actions">
                  <div className="bg-[#eef4ff] relative rounded-[4px] shrink-0" data-name="Button">
                    <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                      <div className="content-stretch flex gap-[6px] items-center justify-center px-[16px] py-[10px] relative">
                        <div className="overflow-clip relative shrink-0 size-[20px]" data-name="marker-pin-01">
                          <div className="absolute inset-[8.33%_16.67%]" data-name="Icon">
                            <div className="absolute inset-[-5%_-6.25%]">
                              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 15 18.3333">
                                <g id="Icon">
                                  <path d={svgPaths.p2e4bfe80} stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                                  <path d={svgPaths.p262ef680} stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                                </g>
                              </svg>
                            </div>
                          </div>
                        </div>
                        <div className="content-stretch flex items-center justify-center px-[2px] relative shrink-0" data-name="Text padding">
                          <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] relative shrink-0 text-[16px] text-black">Kota Circle</p>
                        </div>
                        <Wrapper>
                          <path d={svgPaths.p1b1fa300} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                        </Wrapper>
                      </div>
                    </div>
                    <div aria-hidden="true" className="absolute border border-[#c7d7fe] border-solid inset-0 pointer-events-none rounded-[4px]" />
                  </div>
                </div>
                <div className="content-stretch flex gap-[12px] h-[44px] items-start relative shrink-0">
                  <div className="content-stretch flex h-[44px] items-center px-[16px] py-[8px] relative rounded-[4px] shrink-0" data-name="Avatar label group">
                    <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[4px]" />
                    <div className="content-stretch flex gap-[8px] items-center relative shrink-0">
                      <div className="relative rounded-[200px] shrink-0 size-[24px]" data-name="Avatar">
                        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgAvatar} />
                        <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />
                      </div>
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#344054] text-[14px]">Amit Desai</p>
                      <div className="content-stretch flex items-center relative shrink-0">
                        <ul className="block font-['Figtree:Regular',sans-serif] font-normal leading-[0] relative shrink-0 text-[#344054] text-[14px] whitespace-nowrap">
                          <li className="list-disc ms-[21px] whitespace-pre-wrap">
                            <span className="leading-[20px]">CE</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-white relative rounded-[4px] shrink-0 size-[44px]" data-name="Buttons/Button">
                  <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                    <div className="content-stretch flex gap-[6px] items-center justify-center px-[16px] py-[10px] relative size-full">
                      <div className="overflow-clip relative shrink-0 size-[20px]" data-name="search-md">
                        <div className="absolute inset-[12.5%]" data-name="Icon">
                          <div className="absolute inset-[-5.56%]">
                            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16.6667 16.6667">
                              <path d={svgPaths.p36596e80} id="Icon" stroke="var(--stroke-0, #344054)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[4px]" />
                </div>
              </div>
              <div className="h-px relative shrink-0 w-full" data-name="Divider">
                <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 1296 1">
                  <path clipRule="evenodd" d="M1296 1H0V0H1296V1Z" fill="var(--fill-0, #EAECF0)" fillRule="evenodd" id="Divider" />
                </svg>
              </div>
            </div>
            <div className="h-[40px] relative shrink-0 w-full" data-name="Tabs and filters">
              <div className="absolute content-stretch flex gap-[12px] items-center left-0 top-0" data-name="Actions">
                <button className="cursor-pointer relative rounded-[4px] shrink-0" data-name="Date picker dropdown">
                  <div className="content-stretch flex flex-col items-start relative">
                    <div className="bg-white relative rounded-[4px] shrink-0" data-name="Buttons/Button">
                      <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                        <div className="content-stretch flex gap-[4px] items-center justify-center px-[14px] py-[10px] relative">
                          <div className="overflow-clip relative shrink-0 size-[20px]" data-name="calendar">
                            <div className="absolute inset-[8.33%_12.5%]" data-name="Icon">
                              <div className="absolute inset-[-5%_-5.56%]">
                                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16.6667 18.3333">
                                  <path d={svgPaths.p16594900} id="Icon" stroke="var(--stroke-0, #344054)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                                </svg>
                              </div>
                            </div>
                          </div>
                          <div className="content-stretch flex items-center justify-center px-[2px] relative shrink-0" data-name="Text padding">
                            <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#344054] text-[14px] text-left">Jan 2026 - Jun 2026</p>
                          </div>
                        </div>
                      </div>
                      <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[4px] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)]" />
                    </div>
                  </div>
                </button>
                <div className="bg-white h-[40px] relative rounded-[4px] shrink-0 w-[216px]" data-name="Input">
                  <div className="content-stretch flex gap-[8px] items-center overflow-clip px-[16px] py-[10px] relative rounded-[inherit] size-full">
                    <Content text="Frequency" text1="Monthly" />
                    <ChevronDown />
                  </div>
                  <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[4px]" />
                </div>
              </div>
              <Input additionalClassNames="left-[903px] w-[182px]">
                <Content text="Voltage Level" text1="All" />
                <ChevronDown />
              </Input>
              <Input additionalClassNames="left-[1101px] w-[195px]">
                <Content text="Currency" text1="USD ($)" />
                <ChevronDown />
              </Input>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}