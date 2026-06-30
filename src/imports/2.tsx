import clsx from "clsx";
const imgSizeXs = "";
import svgPaths from "./svg-j90m9mciqa";
const imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault = "";

function Checkbox({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="relative shrink-0 w-full">
      <div className="content-stretch flex gap-[8px] items-start relative w-full">{children}</div>
    </div>
  );
}
type Wrapper5Props = {
  additionalClassNames?: string;
};

function Wrapper5({ children, additionalClassNames = "" }: React.PropsWithChildren<Wrapper5Props>) {
  return (
    <div className={additionalClassNames}>
      <div className="absolute bottom-[29.17%] left-[16.67%] right-[16.67%] top-1/4" data-name="Icon">
        {children}
      </div>
    </div>
  );
}
type NavItemBaseProps = {
  additionalClassNames?: string;
};

function NavItemBase({ children, additionalClassNames = "" }: React.PropsWithChildren<NavItemBaseProps>) {
  return (
    <div className={clsx("bg-white relative rounded-[6px]", additionalClassNames)}>
      <div className="flex flex-row items-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex gap-[8px] items-center p-[12px] relative w-full">{children}</div>
      </div>
    </div>
  );
}
type Wrapper4Props = {
  additionalClassNames?: string;
};

function Wrapper4({ children, additionalClassNames = "" }: React.PropsWithChildren<Wrapper4Props>) {
  return (
    <div className={clsx("overflow-clip relative shrink-0", additionalClassNames)}>
      <div className="absolute inset-[12.5%]" data-name="Icon">
        <div className="absolute inset-[-5.56%]">{children}</div>
      </div>
    </div>
  );
}

function Input1({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0">
      <div className="bg-black relative rounded-[8px] shrink-0 size-[16px]" data-name="_Checkbox base">
        <div className="overflow-clip relative rounded-[inherit] size-full">{children}</div>
        <div aria-hidden="true" className="absolute border border-black border-solid inset-0 pointer-events-none rounded-[8px]" />
      </div>
    </div>
  );
}
type Wrapper3Props = {
  additionalClassNames?: string;
};

function Wrapper3({ children, additionalClassNames = "" }: React.PropsWithChildren<Wrapper3Props>) {
  return (
    <div className={additionalClassNames}>
      <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
      <div className="flex flex-row items-center justify-center min-h-[inherit] size-full">
        <div className="content-stretch flex items-center justify-center min-h-[inherit] px-[16px] py-[8px] relative">{children}</div>
      </div>
    </div>
  );
}

function Wrapper2({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="relative rounded-[8px] shrink-0">
      <div className="overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex isolate items-start relative">{children}</div>
      </div>
      <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px] shadow-[0px_2px_4px_0px_rgba(112,120,143,0.16)]" />
    </div>
  );
}

function Wrapper1({ children }: React.PropsWithChildren<{}>) {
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

function Wrapper({ children }: React.PropsWithChildren<{}>) {
  return (
    <Wrapper1>
      <g id="Icon">{children}</g>
    </Wrapper1>
  );
}
type TextAndSupportingTextTextProps = {
  text: string;
};

function TextAndSupportingTextText({ text }: TextAndSupportingTextTextProps) {
  return (
    <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-h-px min-w-px relative">
      <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#344054] text-[14px] w-full whitespace-pre-wrap">{text}</p>
    </div>
  );
}
type TextAndSupportingTextProps = {
  text: string;
  text1: string;
  additionalClassNames?: string;
};

function TextAndSupportingText({ text, text1, additionalClassNames = "" }: TextAndSupportingTextProps) {
  return (
    <div className={clsx("content-stretch flex flex-col items-start leading-[20px] relative text-[14px] whitespace-pre-wrap", additionalClassNames)}>
      <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">{text}</p>
      <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">{text1}</p>
    </div>
  );
}

function Input() {
  return (
    <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0">
      <div className="bg-black relative rounded-[4px] shrink-0 size-[16px]" data-name="_Checkbox base">
        <Helper />
        <div aria-hidden="true" className="absolute border border-black border-solid inset-0 pointer-events-none rounded-[4px]" />
      </div>
    </div>
  );
}
type SectionLabelProps = {
  text: string;
  text1: string;
};

function SectionLabel({ text, text1 }: SectionLabelProps) {
  return (
    <div className="flex-[1_0_0] max-w-[280px] min-h-px min-w-[200px] relative">
      <div className="content-stretch flex flex-col items-start leading-[20px] max-w-[inherit] min-w-[inherit] relative text-[14px] w-full whitespace-pre-wrap">
        <p className="font-['Figtree:SemiBold',sans-serif] font-semibold relative shrink-0 text-[#344054] w-full">{text}</p>
        <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">{text1}</p>
      </div>
    </div>
  );
}
type RowText1Props = {
  text: string;
  additionalClassNames?: string;
};

function RowText1({ text, additionalClassNames = "" }: RowText1Props) {
  return (
    <div className="content-stretch flex gap-[16px] items-center relative shrink-0 w-full">
      <p className="flex-[1_0_0] font-['Figtree:Medium',sans-serif] font-medium leading-[20px] min-h-px min-w-px relative text-[#344054] text-[14px] whitespace-pre-wrap">{text}</p>
      <Wrapper2>
        <ButtonGroupBaseText text="None" additionalClassNames="z-[9]" />
        <ButtonGroupBaseText text="In-app" additionalClassNames="z-[8]" />
        <ButtonGroupBaseText1 text="Email" additionalClassNames="z-[1]" />
      </Wrapper2>
    </div>
  );
}
type RowTextProps = {
  text: string;
};

function RowText({ text }: RowTextProps) {
  return (
    <div className="content-stretch flex gap-[16px] items-center relative shrink-0 w-full">
      <p className="flex-[1_0_0] font-['Figtree:Medium',sans-serif] font-medium leading-[20px] min-h-px min-w-px relative text-[#344054] text-[14px] whitespace-pre-wrap">{text}</p>
      <Wrapper2>
        <ButtonGroupBaseText text="None" additionalClassNames="z-[9]" />
        <ButtonGroupBaseText1 text="In-app" additionalClassNames="z-[8]" />
        <ButtonGroupBaseText text="Email" additionalClassNames="z-[1]" />
      </Wrapper2>
    </div>
  );
}
type ButtonGroupBaseText1Props = {
  text: string;
  additionalClassNames?: string;
};

function ButtonGroupBaseText1({ text, additionalClassNames = "" }: ButtonGroupBaseText1Props) {
  return (
    <Wrapper3 additionalClassNames={clsx("bg-[#f9fafb] min-h-[40px] relative shrink-0", additionalClassNames)}>
      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#182230] text-[14px]">{text}</p>
    </Wrapper3>
  );
}
type ButtonGroupBaseTextProps = {
  text: string;
  additionalClassNames?: string;
};

function ButtonGroupBaseText({ text, additionalClassNames = "" }: ButtonGroupBaseTextProps) {
  return (
    <Wrapper3 additionalClassNames={clsx("bg-white min-h-[40px] relative shrink-0", additionalClassNames)}>
      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#344054] text-[14px]">{text}</p>
    </Wrapper3>
  );
}
type CheckProps = {
  additionalClassNames?: string;
};

function Check({ additionalClassNames = "" }: CheckProps) {
  return (
    <Wrapper5 additionalClassNames={clsx("absolute overflow-clip", additionalClassNames)}>
      <div className="absolute inset-[-9.09%_-6.25%]">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18 13">
          <path d="M17 1L6 12L1 7" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
        </svg>
      </div>
    </Wrapper5>
  );
}

function CheckboxBaseHelper1() {
  return (
    <div className="overflow-clip relative rounded-[inherit] size-full">
      <Check additionalClassNames="inset-[12.5%]" />
    </div>
  );
}
type MinusProps = {
  additionalClassNames?: string;
};

function Minus({ additionalClassNames = "" }: MinusProps) {
  return (
    <div className={clsx("absolute overflow-clip", additionalClassNames)}>
      <div className="absolute bottom-1/2 left-[20.83%] right-[20.83%] top-1/2" data-name="Icon">
        <div className="absolute inset-[-1px_-7.14%]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 2">
            <path d="M1 1H15" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function CheckboxBaseHelper() {
  return (
    <div className="overflow-clip relative rounded-[inherit] size-full">
      <Minus additionalClassNames="inset-[12.5%]" />
    </div>
  );
}

function Helper() {
  return (
    <div className="overflow-clip relative rounded-[inherit] size-full">
      <Wrapper5 additionalClassNames="absolute inset-[12.5%] overflow-clip">
        <div className="absolute inset-[-15.15%_-10.42%]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 9.6666 7.1666">
            <path d={svgPaths.p38f57cf0} id="Icon" stroke="var(--stroke-0, white)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6666" />
          </svg>
        </div>
      </Wrapper5>
    </div>
  );
}
type AvatarHelper1Props = {
  contrastBorder: boolean;
};

function AvatarHelper1({ contrastBorder }: AvatarHelper1Props) {
  return <div className="overflow-clip relative rounded-[inherit] size-full">{contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}</div>;
}
type AvatarHelperProps = {
  contrastBorder: boolean;
};

function AvatarHelper({ contrastBorder }: AvatarHelperProps) {
  return <div className="overflow-clip relative rounded-[inherit] size-full">{contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}</div>;
}

function AvatarVerifiedTick5() {
  return (
    <div className="absolute bottom-[-1px] overflow-clip right-[-1px] size-[10px]">
      <div className="absolute flex inset-[-14.21%_-14.22%_-14.22%_-14.21%] items-center justify-center">
        <div className="flex-none h-[9.829px] rotate-[22.5deg] w-[9.83px]">
          <div className="relative size-full" data-name="Vector">
            <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 9.83022 9.82929">
              <path d={svgPaths.p3de18900} fill="var(--fill-0, #0788F5)" id="Vector" />
            </svg>
          </div>
        </div>
      </div>
      <div className="absolute inset-[29.68%_29.68%_26.56%_26.56%]" data-name="Vector">
        <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 4.37541 4.37577">
          <path clipRule="evenodd" d={svgPaths.p2ca44f00} fill="var(--fill-0, white)" fillRule="evenodd" id="Vector" />
        </svg>
      </div>
    </div>
  );
}

function AvatarVerifiedTick4() {
  return (
    <div className="absolute bottom-0 overflow-clip right-0 size-[12px]">
      <div className="absolute flex inset-[-14.21%_-14.22%_-14.22%_-14.21%] items-center justify-center">
        <div className="flex-none h-[11.795px] rotate-[22.5deg] w-[11.796px]">
          <div className="relative size-full" data-name="Vector">
            <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 11.7963 11.7951">
              <path d={svgPaths.p1162c200} fill="var(--fill-0, #0788F5)" id="Vector" />
            </svg>
          </div>
        </div>
      </div>
      <div className="absolute inset-[29.68%_29.68%_26.56%_26.56%]" data-name="Vector">
        <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 5.2505 5.25093">
          <path clipRule="evenodd" d={svgPaths.p12da2500} fill="var(--fill-0, white)" fillRule="evenodd" id="Vector" />
        </svg>
      </div>
    </div>
  );
}

function AvatarVerifiedTick3() {
  return (
    <div className="absolute bottom-0 overflow-clip right-0 size-[14px]">
      <div className="absolute flex inset-[-14.21%_-14.22%_-14.22%_-14.22%] items-center justify-center">
        <div className="flex-none h-[13.761px] rotate-[22.5deg] w-[13.762px]">
          <div className="relative size-full" data-name="Vector">
            <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 13.7623 13.761">
              <path d={svgPaths.p1230ae00} fill="var(--fill-0, #0788F5)" id="Vector" />
            </svg>
          </div>
        </div>
      </div>
      <div className="absolute inset-[29.68%_29.68%_26.56%_26.56%]" data-name="Vector">
        <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 6.12558 6.12608">
          <path clipRule="evenodd" d={svgPaths.p2b545700} fill="var(--fill-0, white)" fillRule="evenodd" id="Vector" />
        </svg>
      </div>
    </div>
  );
}

function AvatarVerifiedTick2() {
  return (
    <div className="absolute bottom-0 overflow-clip right-0 size-[16px]">
      <div className="absolute flex inset-[-14.21%_-14.22%_-14.22%_-14.22%] items-center justify-center">
        <div className="flex-none h-[15.727px] rotate-[22.5deg] w-[15.728px]">
          <div className="relative size-full" data-name="Vector">
            <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 15.7284 15.7269">
              <path d={svgPaths.p34f8ee80} fill="var(--fill-0, #0788F5)" id="Vector" />
            </svg>
          </div>
        </div>
      </div>
      <div className="absolute inset-[29.68%_29.68%_26.56%_26.56%]" data-name="Vector">
        <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 7.00066 7.00124">
          <path clipRule="evenodd" d={svgPaths.p3e61c8f0} fill="var(--fill-0, white)" fillRule="evenodd" id="Vector" />
        </svg>
      </div>
    </div>
  );
}

function AvatarVerifiedTick1() {
  return (
    <div className="absolute bottom-0 overflow-clip right-0 size-[20px]">
      <div className="absolute flex inset-[-14.21%_-14.22%_-14.22%_-14.22%] items-center justify-center">
        <div className="flex-none h-[19.659px] rotate-[22.5deg] w-[19.66px]">
          <div className="relative size-full" data-name="Vector">
            <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 19.6604 19.6586">
              <path d={svgPaths.p1a936d40} fill="var(--fill-0, #0788F5)" id="Vector" />
            </svg>
          </div>
        </div>
      </div>
      <div className="absolute inset-[29.68%_29.68%_26.56%_26.56%]" data-name="Vector">
        <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 8.75083 8.75155">
          <path clipRule="evenodd" d={svgPaths.p32b89900} fill="var(--fill-0, white)" fillRule="evenodd" id="Vector" />
        </svg>
      </div>
    </div>
  );
}

function AvatarVerifiedTick() {
  return (
    <div className="absolute bottom-0 overflow-clip right-0 size-[18px]">
      <div className="absolute flex inset-[-14.21%_-14.22%_-14.22%_-14.22%] items-center justify-center">
        <div className="flex-none h-[17.693px] rotate-[22.5deg] w-[17.694px]">
          <div className="relative size-full" data-name="Vector">
            <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 17.6944 17.6927">
              <path d={svgPaths.p3746af80} fill="var(--fill-0, #0788F5)" id="Vector" />
            </svg>
          </div>
        </div>
      </div>
      <div className="absolute inset-[29.68%_29.68%_26.56%_26.56%]" data-name="Vector">
        <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 7.87575 7.87639">
          <path clipRule="evenodd" d={svgPaths.p108e6800} fill="var(--fill-0, white)" fillRule="evenodd" id="Vector" />
        </svg>
      </div>
    </div>
  );
}
type AvatarUserProps = {
  additionalClassNames?: string;
};

function AvatarUser({ additionalClassNames = "" }: AvatarUserProps) {
  return (
    <div className={clsx("absolute overflow-clip", additionalClassNames)}>
      <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
        <div className="absolute inset-[-5.56%_-6.25%]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
            <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function AvatarAvatarCompanyIconImage1() {
  return (
    <div className="absolute bottom-[-2px] right-[-2px] rounded-[13.333px] size-[20px]">
      <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[13.333px] size-full" src={imgSizeXs} />
      <div className="flex flex-row items-center justify-center size-full">
        <div className="size-full" />
      </div>
      <div aria-hidden="true" className="absolute border-[1.667px] border-solid border-white inset-[-1.667px] pointer-events-none rounded-[15px]" />
    </div>
  );
}
type AvatarAvatarCompanyIconImageProps = {
  additionalClassNames?: string;
};

function AvatarAvatarCompanyIconImage({ additionalClassNames = "" }: AvatarAvatarCompanyIconImageProps) {
  return (
    <div className={clsx("absolute bottom-[-2px] right-[-2px] rounded-[12px]", additionalClassNames)}>
      <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
      <div className="flex flex-row items-center justify-center size-full">
        <div className="size-full" />
      </div>
      <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
    </div>
  );
}
type AvatarCompanyIconProps = {
  className?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
};

function AvatarCompanyIcon({ className, size = "xs" }: AvatarCompanyIconProps) {
  const is2Xl = size === "2xl";
  return (
    <div className={className || `overflow-clip relative ${is2Xl ? "rounded-[13.333px] size-[20px]" : size === "xl" ? "rounded-[12px] size-[18px]" : size === "lg" ? "rounded-[12px] size-[16px]" : size === "md" ? "rounded-[12px] size-[14px]" : size === "sm" ? "rounded-[12px] size-[12px]" : "rounded-[12px] size-[10px]"}`}>
      <img alt="" className={`absolute inset-0 max-w-none object-cover pointer-events-none size-full ${is2Xl ? "rounded-[13.333px]" : "rounded-[12px]"}`} src={imgSizeXs} />
      <div className="flex flex-row items-center justify-center size-full">
        <div className="overflow-clip size-full" />
      </div>
      <div aria-hidden="true" className={`absolute border-solid border-white pointer-events-none ${is2Xl ? "border-[1.667px] inset-[-1.667px] rounded-[15px]" : "border-[1.5px] inset-[-1.5px] rounded-[13.5px]"}`} />
    </div>
  );
}
type AvatarOnlineIndicatorProps = {
  className?: string;
  online?: boolean;
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
};

function AvatarOnlineIndicator({ className, online = false, size = "xs" }: AvatarOnlineIndicatorProps) {
  if (size === "xs" && online) {
    return (
      <div className={className || "bg-[#17b26a] overflow-clip relative rounded-[3px] size-[6px]"} data-name="Size=xs, Online=True">
        <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[4.5px]" />
      </div>
    );
  }
  if (size === "sm" && !online) {
    return (
      <div className={className || "bg-[#d0d5dd] overflow-clip relative rounded-[4px] size-[8px]"} data-name="Size=sm, Online=False">
        <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[5.5px]" />
      </div>
    );
  }
  if (size === "sm" && online) {
    return (
      <div className={className || "bg-[#17b26a] overflow-clip relative rounded-[4px] size-[8px]"} data-name="Size=sm, Online=True">
        <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[5.5px]" />
      </div>
    );
  }
  if (size === "md" && !online) {
    return (
      <div className={className || "bg-[#d0d5dd] overflow-clip relative rounded-[5px] size-[10px]"} data-name="Size=md, Online=False">
        <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[6.5px]" />
      </div>
    );
  }
  if (size === "md" && online) {
    return (
      <div className={className || "bg-[#17b26a] overflow-clip relative rounded-[5px] size-[10px]"} data-name="Size=md, Online=True">
        <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[6.5px]" />
      </div>
    );
  }
  if (size === "lg" && !online) {
    return (
      <div className={className || "bg-[#d0d5dd] overflow-clip relative rounded-[6px] size-[12px]"} data-name="Size=lg, Online=False">
        <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[7.5px]" />
      </div>
    );
  }
  if (size === "lg" && online) {
    return (
      <div className={className || "bg-[#17b26a] overflow-clip relative rounded-[6px] size-[12px]"} data-name="Size=lg, Online=True">
        <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[7.5px]" />
      </div>
    );
  }
  if (size === "xl" && !online) {
    return (
      <div className={className || "bg-[#d0d5dd] overflow-clip relative rounded-[7px] size-[14px]"} data-name="Size=xl, Online=False">
        <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[8.5px]" />
      </div>
    );
  }
  if (size === "2xl" && !online) {
    return (
      <div className={className || "bg-[#d0d5dd] overflow-clip relative rounded-[8px] size-[16px]"} data-name="Size=2xl, Online=False">
        <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[9.5px]" />
      </div>
    );
  }
  if (size === "xl" && online) {
    return (
      <div className={className || "bg-[#17b26a] overflow-clip relative rounded-[7px] size-[14px]"} data-name="Size=xl, Online=True">
        <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[8.5px]" />
      </div>
    );
  }
  if (size === "2xl" && online) {
    return (
      <div className={className || "bg-[#17b26a] overflow-clip relative rounded-[8px] size-[16px]"} data-name="Size=2xl, Online=True">
        <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[9.5px]" />
      </div>
    );
  }
  return (
    <div className={className || "bg-[#d0d5dd] overflow-clip relative rounded-[3px] size-[6px]"} data-name="Size=xs, Online=False">
      <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[4.5px]" />
    </div>
  );
}
type AvatarProps = {
  className?: string;
  contrastBorder?: boolean;
  placeholder?: boolean;
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
  state?: "Default" | "Hover" | "Focused";
  statusIcon?: "False" | "Online indicator" | "Company" | "Verified";
  text?: boolean;
};

function Avatar({ className, contrastBorder = true, placeholder = false, size = "xs", state = "Default", statusIcon = "False", text = false }: AvatarProps) {
  if (size === "xl" && !placeholder && text && statusIcon === "False" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=False, Text=True, Status icon=False, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[30px] left-1/2 text-[#475467] text-[20px] text-center top-[calc(50%-15px)] w-[56px] whitespace-pre-wrap">OR</p>
      </div>
    );
  }
  if (size === "2xl" && !placeholder && text && statusIcon === "False" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=False, Text=True, Status icon=False, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[32px] left-1/2 text-[#475467] text-[24px] text-center top-[calc(50%-16px)] w-[64px] whitespace-pre-wrap">OR</p>
      </div>
    );
  }
  if (size === "xl" && !placeholder && text && statusIcon === "False" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=False, Text=True, Status icon=False, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[30px] left-1/2 text-[#475467] text-[20px] text-center top-[calc(50%-15px)] w-[56px] whitespace-pre-wrap">OR</p>
      </div>
    );
  }
  if (size === "2xl" && !placeholder && text && statusIcon === "False" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=False, Text=True, Status icon=False, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[32px] left-1/2 text-[#475467] text-[24px] text-center top-[calc(50%-16px)] w-[64px] whitespace-pre-wrap">OR</p>
      </div>
    );
  }
  if (size === "xl" && !placeholder && text && statusIcon === "False" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=False, Text=True, Status icon=False, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[30px] left-1/2 text-[#475467] text-[20px] text-center top-[calc(50%-15px)] w-[56px] whitespace-pre-wrap">OR</p>
      </div>
    );
  }
  if (size === "2xl" && !placeholder && text && statusIcon === "False" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=False, Text=True, Status icon=False, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[32px] left-1/2 text-[#475467] text-[24px] text-center top-[calc(50%-16px)] w-[64px] whitespace-pre-wrap">OR</p>
      </div>
    );
  }
  if (size === "xl" && !placeholder && text && statusIcon === "Company" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=False, Text=True, Status icon=Company, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[30px] left-1/2 text-[#475467] text-[20px] text-center top-[calc(50%-15px)] w-[56px] whitespace-pre-wrap">OR</p>
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[18px]" />
      </div>
    );
  }
  if (size === "2xl" && !placeholder && text && statusIcon === "Company" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=False, Text=True, Status icon=Company, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[32px] left-1/2 text-[#475467] text-[24px] text-center top-[calc(50%-16px)] w-[64px] whitespace-pre-wrap">OR</p>
        <AvatarAvatarCompanyIconImage1 />
      </div>
    );
  }
  if (size === "xl" && !placeholder && text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=False, Text=True, Status icon=Company, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[30px] left-1/2 text-[#475467] text-[20px] text-center top-[calc(50%-15px)] w-[56px] whitespace-pre-wrap">OR</p>
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[18px]" />
      </div>
    );
  }
  if (size === "2xl" && !placeholder && text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=False, Text=True, Status icon=Company, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[32px] left-1/2 text-[#475467] text-[24px] text-center top-[calc(50%-16px)] w-[64px] whitespace-pre-wrap">OR</p>
        <AvatarAvatarCompanyIconImage1 />
      </div>
    );
  }
  if (size === "xl" && !placeholder && text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=False, Text=True, Status icon=Company, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[30px] left-1/2 text-[#475467] text-[20px] text-center top-[calc(50%-15px)] w-[56px] whitespace-pre-wrap">OR</p>
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[18px]" />
      </div>
    );
  }
  if (size === "2xl" && !placeholder && text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=False, Text=True, Status icon=Company, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[32px] left-1/2 text-[#475467] text-[24px] text-center top-[calc(50%-16px)] w-[64px] whitespace-pre-wrap">OR</p>
        <AvatarAvatarCompanyIconImage1 />
      </div>
    );
  }
  if (size === "xl" && !placeholder && text && statusIcon === "Online indicator" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=False, Text=True, Status icon=Online indicator, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[30px] left-1/2 text-[#475467] text-[20px] text-center top-[calc(50%-15px)] w-[56px] whitespace-pre-wrap">OR</p>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[7px] size-[14px]" online size="xl" />
      </div>
    );
  }
  if (size === "2xl" && !placeholder && text && statusIcon === "Online indicator" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=False, Text=True, Status icon=Online indicator, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[32px] left-1/2 text-[#475467] text-[24px] text-center top-[calc(50%-16px)] w-[64px] whitespace-pre-wrap">OR</p>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[8px] size-[16px]" online size="2xl" />
      </div>
    );
  }
  if (size === "xl" && !placeholder && text && statusIcon === "Online indicator" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=False, Text=True, Status icon=Online indicator, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[30px] left-1/2 text-[#475467] text-[20px] text-center top-[calc(50%-15px)] w-[56px] whitespace-pre-wrap">OR</p>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[7px] size-[14px]" online size="xl" />
      </div>
    );
  }
  if (size === "2xl" && !placeholder && text && statusIcon === "Online indicator" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=False, Text=True, Status icon=Online indicator, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[32px] left-1/2 text-[#475467] text-[24px] text-center top-[calc(50%-16px)] w-[64px] whitespace-pre-wrap">OR</p>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[8px] size-[16px]" online size="2xl" />
      </div>
    );
  }
  if (size === "xl" && !placeholder && text && statusIcon === "Online indicator" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=False, Text=True, Status icon=Online indicator, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[30px] left-1/2 text-[#475467] text-[20px] text-center top-[calc(50%-15px)] w-[56px] whitespace-pre-wrap">OR</p>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[7px] size-[14px]" online size="xl" />
      </div>
    );
  }
  if (size === "2xl" && !placeholder && text && statusIcon === "Online indicator" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=False, Text=True, Status icon=Online indicator, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[32px] left-1/2 text-[#475467] text-[24px] text-center top-[calc(50%-16px)] w-[64px] whitespace-pre-wrap">OR</p>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[8px] size-[16px]" online size="2xl" />
      </div>
    );
  }
  if (size === "lg" && !placeholder && text && statusIcon === "False" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=False, Text=True, Status icon=False, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] left-1/2 text-[#475467] text-[18px] text-center top-[calc(50%-14px)] w-[48px] whitespace-pre-wrap">OR</p>
      </div>
    );
  }
  if (size === "lg" && !placeholder && text && statusIcon === "False" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=False, Text=True, Status icon=False, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] left-1/2 text-[#475467] text-[18px] text-center top-[calc(50%-14px)] w-[48px] whitespace-pre-wrap">OR</p>
      </div>
    );
  }
  if (size === "lg" && !placeholder && text && statusIcon === "False" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=False, Text=True, Status icon=False, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] left-1/2 text-[#475467] text-[18px] text-center top-[calc(50%-14px)] w-[48px] whitespace-pre-wrap">OR</p>
      </div>
    );
  }
  if (size === "lg" && !placeholder && text && statusIcon === "Company" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=False, Text=True, Status icon=Company, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] left-1/2 text-[#475467] text-[18px] text-center top-[calc(50%-14px)] w-[48px] whitespace-pre-wrap">OR</p>
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[16px]" />
      </div>
    );
  }
  if (size === "lg" && !placeholder && text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=False, Text=True, Status icon=Company, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] left-1/2 text-[#475467] text-[18px] text-center top-[calc(50%-14px)] w-[48px] whitespace-pre-wrap">OR</p>
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[16px]" />
      </div>
    );
  }
  if (size === "lg" && !placeholder && text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=False, Text=True, Status icon=Company, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] left-1/2 text-[#475467] text-[18px] text-center top-[calc(50%-14px)] w-[48px] whitespace-pre-wrap">OR</p>
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[16px]" />
      </div>
    );
  }
  if (size === "lg" && !placeholder && text && statusIcon === "Online indicator" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=False, Text=True, Status icon=Online indicator, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] left-1/2 text-[#475467] text-[18px] text-center top-[calc(50%-14px)] w-[48px] whitespace-pre-wrap">OR</p>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[6px] size-[12px]" online size="lg" />
      </div>
    );
  }
  if (size === "lg" && !placeholder && text && statusIcon === "Online indicator" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=False, Text=True, Status icon=Online indicator, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] left-1/2 text-[#475467] text-[18px] text-center top-[calc(50%-14px)] w-[48px] whitespace-pre-wrap">OR</p>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[6px] size-[12px]" online size="lg" />
      </div>
    );
  }
  if (size === "lg" && !placeholder && text && statusIcon === "Online indicator" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=False, Text=True, Status icon=Online indicator, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] left-1/2 text-[#475467] text-[18px] text-center top-[calc(50%-14px)] w-[48px] whitespace-pre-wrap">OR</p>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[6px] size-[12px]" online size="lg" />
      </div>
    );
  }
  if (size === "md" && !placeholder && text && statusIcon === "False" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=False, Text=True, Status icon=False, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] left-1/2 text-[#475467] text-[16px] text-center top-[calc(50%-12px)] w-[40px] whitespace-pre-wrap">OR</p>
      </div>
    );
  }
  if (size === "md" && !placeholder && text && statusIcon === "False" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=False, Text=True, Status icon=False, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] left-1/2 text-[#475467] text-[16px] text-center top-[calc(50%-12px)] w-[40px] whitespace-pre-wrap">OR</p>
      </div>
    );
  }
  if (size === "md" && !placeholder && text && statusIcon === "False" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=False, Text=True, Status icon=False, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] left-1/2 text-[#475467] text-[16px] text-center top-[calc(50%-12px)] w-[40px] whitespace-pre-wrap">OR</p>
      </div>
    );
  }
  if (size === "md" && !placeholder && text && statusIcon === "Company" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=False, Text=True, Status icon=Company, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] left-1/2 text-[#475467] text-[16px] text-center top-[calc(50%-12px)] w-[40px] whitespace-pre-wrap">OR</p>
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[14px]" />
      </div>
    );
  }
  if (size === "md" && !placeholder && text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=False, Text=True, Status icon=Company, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] left-1/2 text-[#475467] text-[16px] text-center top-[calc(50%-12px)] w-[40px] whitespace-pre-wrap">OR</p>
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[14px]" />
      </div>
    );
  }
  if (size === "md" && !placeholder && text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=False, Text=True, Status icon=Company, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] left-1/2 text-[#475467] text-[16px] text-center top-[calc(50%-12px)] w-[40px] whitespace-pre-wrap">OR</p>
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[14px]" />
      </div>
    );
  }
  if (size === "md" && !placeholder && text && statusIcon === "Online indicator" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=False, Text=True, Status icon=Online indicator, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] left-1/2 text-[#475467] text-[16px] text-center top-[calc(50%-12px)] w-[40px] whitespace-pre-wrap">OR</p>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[5px] size-[10px]" online size="md" />
      </div>
    );
  }
  if (size === "md" && !placeholder && text && statusIcon === "Online indicator" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=False, Text=True, Status icon=Online indicator, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] left-1/2 text-[#475467] text-[16px] text-center top-[calc(50%-12px)] w-[40px] whitespace-pre-wrap">OR</p>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[5px] size-[10px]" online size="md" />
      </div>
    );
  }
  if (size === "md" && !placeholder && text && statusIcon === "Online indicator" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=False, Text=True, Status icon=Online indicator, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] left-1/2 text-[#475467] text-[16px] text-center top-[calc(50%-12px)] w-[40px] whitespace-pre-wrap">OR</p>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[5px] size-[10px]" online size="md" />
      </div>
    );
  }
  if (size === "sm" && !placeholder && text && statusIcon === "False" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=False, Text=True, Status icon=False, State=Default">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] left-1/2 text-[#475467] text-[14px] text-center top-[calc(50%-10px)] w-[32px] whitespace-pre-wrap">OR</p>
      </div>
    );
  }
  if (size === "sm" && !placeholder && text && statusIcon === "False" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=False, Text=True, Status icon=False, State=Hover">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] left-1/2 text-[#475467] text-[14px] text-center top-[calc(50%-10px)] w-[32px] whitespace-pre-wrap">OR</p>
      </div>
    );
  }
  if (size === "sm" && !placeholder && text && statusIcon === "False" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=False, Text=True, Status icon=False, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] left-1/2 text-[#475467] text-[14px] text-center top-[calc(50%-10px)] w-[32px] whitespace-pre-wrap">OR</p>
      </div>
    );
  }
  if (size === "sm" && !placeholder && text && statusIcon === "Company" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=False, Text=True, Status icon=Company, State=Default">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] left-1/2 text-[#475467] text-[14px] text-center top-[calc(50%-10px)] w-[32px] whitespace-pre-wrap">OR</p>
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[12px]" />
      </div>
    );
  }
  if (size === "sm" && !placeholder && text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=False, Text=True, Status icon=Company, State=Hover">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] left-1/2 text-[#475467] text-[14px] text-center top-[calc(50%-10px)] w-[32px] whitespace-pre-wrap">OR</p>
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[12px]" />
      </div>
    );
  }
  if (size === "sm" && !placeholder && text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=False, Text=True, Status icon=Company, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] left-1/2 text-[#475467] text-[14px] text-center top-[calc(50%-10px)] w-[32px] whitespace-pre-wrap">OR</p>
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[12px]" />
      </div>
    );
  }
  if (size === "sm" && !placeholder && text && statusIcon === "Online indicator" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=False, Text=True, Status icon=Online indicator, State=Default">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] left-1/2 text-[#475467] text-[14px] text-center top-[calc(50%-10px)] w-[32px] whitespace-pre-wrap">OR</p>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[4px] size-[8px]" online size="sm" />
      </div>
    );
  }
  if (size === "sm" && !placeholder && text && statusIcon === "Online indicator" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=False, Text=True, Status icon=Online indicator, State=Hover">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] left-1/2 text-[#475467] text-[14px] text-center top-[calc(50%-10px)] w-[32px] whitespace-pre-wrap">OR</p>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[4px] size-[8px]" online size="sm" />
      </div>
    );
  }
  if (size === "sm" && !placeholder && text && statusIcon === "Online indicator" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=False, Text=True, Status icon=Online indicator, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] left-1/2 text-[#475467] text-[14px] text-center top-[calc(50%-10px)] w-[32px] whitespace-pre-wrap">OR</p>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[4px] size-[8px]" online size="sm" />
      </div>
    );
  }
  if (size === "xs" && !placeholder && text && statusIcon === "False" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=False, Text=True, Status icon=False, State=Default">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[18px] left-1/2 text-[#475467] text-[12px] text-center top-[calc(50%-9px)] w-[24px] whitespace-pre-wrap">OR</p>
      </div>
    );
  }
  if (size === "xs" && !placeholder && text && statusIcon === "False" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=False, Text=True, Status icon=False, State=Hover">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[18px] left-1/2 text-[#475467] text-[12px] text-center top-[calc(50%-9px)] w-[24px] whitespace-pre-wrap">OR</p>
      </div>
    );
  }
  if (size === "xs" && !placeholder && text && statusIcon === "False" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=False, Text=True, Status icon=False, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[18px] left-1/2 text-[#475467] text-[12px] text-center top-[calc(50%-9px)] w-[24px] whitespace-pre-wrap">OR</p>
      </div>
    );
  }
  if (size === "xs" && !placeholder && text && statusIcon === "Company" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=False, Text=True, Status icon=Company, State=Default">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[18px] left-1/2 text-[#475467] text-[12px] text-center top-[calc(50%-9px)] w-[24px] whitespace-pre-wrap">OR</p>
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[10px]" />
      </div>
    );
  }
  if (size === "xs" && !placeholder && text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=False, Text=True, Status icon=Company, State=Hover">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[18px] left-1/2 text-[#475467] text-[12px] text-center top-[calc(50%-9px)] w-[24px] whitespace-pre-wrap">OR</p>
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[10px]" />
      </div>
    );
  }
  if (size === "xs" && !placeholder && text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=False, Text=True, Status icon=Company, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[18px] left-1/2 text-[#475467] text-[12px] text-center top-[calc(50%-9px)] w-[24px] whitespace-pre-wrap">OR</p>
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[10px]" />
      </div>
    );
  }
  if (size === "xs" && !placeholder && text && statusIcon === "Online indicator" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=False, Text=True, Status icon=Online indicator, State=Default">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[18px] left-1/2 text-[#475467] text-[12px] text-center top-[calc(50%-9px)] w-[24px] whitespace-pre-wrap">OR</p>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[3px] size-[6px]" online />
      </div>
    );
  }
  if (size === "xs" && !placeholder && text && statusIcon === "Online indicator" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=False, Text=True, Status icon=Online indicator, State=Hover">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[18px] left-1/2 text-[#475467] text-[12px] text-center top-[calc(50%-9px)] w-[24px] whitespace-pre-wrap">OR</p>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[3px] size-[6px]" online />
      </div>
    );
  }
  if (size === "xs" && !placeholder && text && statusIcon === "Online indicator" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=False, Text=True, Status icon=Online indicator, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[18px] left-1/2 text-[#475467] text-[12px] text-center top-[calc(50%-9px)] w-[24px] whitespace-pre-wrap">OR</p>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[3px] size-[6px]" online />
      </div>
    );
  }
  if (size === "xl" && placeholder && !text && statusIcon === "False" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=True, Text=False, Status icon=False, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[21.43%]" />
      </div>
    );
  }
  if (size === "2xl" && placeholder && !text && statusIcon === "False" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=True, Text=False, Status icon=False, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-1/4" />
      </div>
    );
  }
  if (size === "xl" && placeholder && !text && statusIcon === "False" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=True, Text=False, Status icon=False, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[21.43%]" />
      </div>
    );
  }
  if (size === "2xl" && placeholder && !text && statusIcon === "False" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=True, Text=False, Status icon=False, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-1/4" />
      </div>
    );
  }
  if (size === "xl" && placeholder && !text && statusIcon === "False" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=True, Text=False, Status icon=False, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[21.43%]" />
      </div>
    );
  }
  if (size === "2xl" && placeholder && !text && statusIcon === "False" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=True, Text=False, Status icon=False, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-1/4" />
      </div>
    );
  }
  if (size === "xl" && placeholder && !text && statusIcon === "Company" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=True, Text=False, Status icon=Company, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[21.43%]" />
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[18px]" />
      </div>
    );
  }
  if (size === "2xl" && placeholder && !text && statusIcon === "Company" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=True, Text=False, Status icon=Company, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-1/4" />
        <AvatarAvatarCompanyIconImage1 />
      </div>
    );
  }
  if (size === "xl" && placeholder && !text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=True, Text=False, Status icon=Company, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[21.43%]" />
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[18px]" />
      </div>
    );
  }
  if (size === "2xl" && placeholder && !text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=True, Text=False, Status icon=Company, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-1/4" />
        <AvatarAvatarCompanyIconImage1 />
      </div>
    );
  }
  if (size === "xl" && placeholder && !text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=True, Text=False, Status icon=Company, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[21.43%]" />
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[18px]" />
      </div>
    );
  }
  if (size === "2xl" && placeholder && !text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=True, Text=False, Status icon=Company, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-1/4" />
        <AvatarAvatarCompanyIconImage1 />
      </div>
    );
  }
  if (size === "xl" && placeholder && !text && statusIcon === "Online indicator" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=True, Text=False, Status icon=Online indicator, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[21.43%]" />
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[7px] size-[14px]" online size="xl" />
      </div>
    );
  }
  if (size === "2xl" && placeholder && !text && statusIcon === "Online indicator" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=True, Text=False, Status icon=Online indicator, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-1/4" />
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[8px] size-[16px]" online size="2xl" />
      </div>
    );
  }
  if (size === "xl" && placeholder && !text && statusIcon === "Online indicator" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=True, Text=False, Status icon=Online indicator, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[21.43%]" />
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[7px] size-[14px]" online size="xl" />
      </div>
    );
  }
  if (size === "2xl" && placeholder && !text && statusIcon === "Online indicator" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=True, Text=False, Status icon=Online indicator, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-1/4" />
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[8px] size-[16px]" online size="2xl" />
      </div>
    );
  }
  if (size === "xl" && placeholder && !text && statusIcon === "Online indicator" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=True, Text=False, Status icon=Online indicator, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[21.43%]" />
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[7px] size-[14px]" online size="xl" />
      </div>
    );
  }
  if (size === "2xl" && placeholder && !text && statusIcon === "Online indicator" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=True, Text=False, Status icon=Online indicator, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-1/4" />
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[8px] size-[16px]" online size="2xl" />
      </div>
    );
  }
  if (size === "lg" && placeholder && !text && statusIcon === "False" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=True, Text=False, Status icon=False, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[20.83%]" />
      </div>
    );
  }
  if (size === "lg" && placeholder && !text && statusIcon === "False" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=True, Text=False, Status icon=False, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[20.83%]" />
      </div>
    );
  }
  if (size === "lg" && placeholder && !text && statusIcon === "False" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=True, Text=False, Status icon=False, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[20.83%]" />
      </div>
    );
  }
  if (size === "lg" && placeholder && !text && statusIcon === "Company" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=True, Text=False, Status icon=Company, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[20.83%]" />
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[16px]" />
      </div>
    );
  }
  if (size === "lg" && placeholder && !text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=True, Text=False, Status icon=Company, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[20.83%]" />
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[16px]" />
      </div>
    );
  }
  if (size === "lg" && placeholder && !text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=True, Text=False, Status icon=Company, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[20.83%]" />
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[16px]" />
      </div>
    );
  }
  if (size === "lg" && placeholder && !text && statusIcon === "Online indicator" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=True, Text=False, Status icon=Online indicator, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[20.83%]" />
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[6px] size-[12px]" online size="lg" />
      </div>
    );
  }
  if (size === "lg" && placeholder && !text && statusIcon === "Online indicator" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=True, Text=False, Status icon=Online indicator, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[20.83%]" />
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[6px] size-[12px]" online size="lg" />
      </div>
    );
  }
  if (size === "lg" && placeholder && !text && statusIcon === "Online indicator" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=True, Text=False, Status icon=Online indicator, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[20.83%]" />
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[6px] size-[12px]" online size="lg" />
      </div>
    );
  }
  if (size === "md" && placeholder && !text && statusIcon === "False" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=True, Text=False, Status icon=False, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[20%]" />
      </div>
    );
  }
  if (size === "md" && placeholder && !text && statusIcon === "False" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=True, Text=False, Status icon=False, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[20%]" />
      </div>
    );
  }
  if (size === "md" && placeholder && !text && statusIcon === "False" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=True, Text=False, Status icon=False, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[20%]" />
      </div>
    );
  }
  if (size === "md" && placeholder && !text && statusIcon === "Company" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=True, Text=False, Status icon=Company, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[20%]" />
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[14px]" />
      </div>
    );
  }
  if (size === "md" && placeholder && !text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=True, Text=False, Status icon=Company, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[20%]" />
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[14px]" />
      </div>
    );
  }
  if (size === "md" && placeholder && !text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=True, Text=False, Status icon=Company, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[20%]" />
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[14px]" />
      </div>
    );
  }
  if (size === "md" && placeholder && !text && statusIcon === "Online indicator" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=True, Text=False, Status icon=Online indicator, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[20%]" />
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[5px] size-[10px]" online size="md" />
      </div>
    );
  }
  if (size === "md" && placeholder && !text && statusIcon === "Online indicator" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=True, Text=False, Status icon=Online indicator, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[20%]" />
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[5px] size-[10px]" online size="md" />
      </div>
    );
  }
  if (size === "md" && placeholder && !text && statusIcon === "Online indicator" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=True, Text=False, Status icon=Online indicator, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[20%]" />
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[5px] size-[10px]" online size="md" />
      </div>
    );
  }
  if (size === "sm" && placeholder && !text && statusIcon === "False" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=True, Text=False, Status icon=False, State=Default">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[18.75%]" />
      </div>
    );
  }
  if (size === "sm" && placeholder && !text && statusIcon === "False" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=True, Text=False, Status icon=False, State=Hover">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[18.75%]" />
      </div>
    );
  }
  if (size === "sm" && placeholder && !text && statusIcon === "False" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=True, Text=False, Status icon=False, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[18.75%]" />
      </div>
    );
  }
  if (size === "sm" && placeholder && !text && statusIcon === "Company" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=True, Text=False, Status icon=Company, State=Default">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[18.75%]" />
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[12px]" />
      </div>
    );
  }
  if (size === "sm" && placeholder && !text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=True, Text=False, Status icon=Company, State=Hover">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[18.75%]" />
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[12px]" />
      </div>
    );
  }
  if (size === "sm" && placeholder && !text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=True, Text=False, Status icon=Company, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[18.75%]" />
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[12px]" />
      </div>
    );
  }
  if (size === "sm" && placeholder && !text && statusIcon === "Online indicator" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px]"} data-name="Size=sm, Placeholder=True, Text=False, Status icon=Online indicator, State=Default">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[18.75%]" />
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[4px] size-[8px]" online size="sm" />
      </div>
    );
  }
  if (size === "sm" && placeholder && !text && statusIcon === "Online indicator" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=True, Text=False, Status icon=Online indicator, State=Hover">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[18.75%]" />
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[4px] size-[8px]" online size="sm" />
      </div>
    );
  }
  if (size === "sm" && placeholder && !text && statusIcon === "Online indicator" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=True, Text=False, Status icon=Online indicator, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[18.75%]" />
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[4px] size-[8px]" online size="sm" />
      </div>
    );
  }
  if (size === "xs" && placeholder && !text && statusIcon === "False" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=True, Text=False, Status icon=False, State=Default">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[16.67%]" />
      </div>
    );
  }
  if (size === "xs" && placeholder && !text && statusIcon === "False" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=True, Text=False, Status icon=False, State=Hover">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[16.67%]" />
      </div>
    );
  }
  if (size === "xs" && placeholder && !text && statusIcon === "False" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=True, Text=False, Status icon=False, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[16.67%]" />
      </div>
    );
  }
  if (size === "xs" && placeholder && !text && statusIcon === "Company" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=True, Text=False, Status icon=Company, State=Default">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[16.67%]" />
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[10px]" />
      </div>
    );
  }
  if (size === "xs" && placeholder && !text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=True, Text=False, Status icon=Company, State=Hover">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[16.67%]" />
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[10px]" />
      </div>
    );
  }
  if (size === "xs" && placeholder && !text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=True, Text=False, Status icon=Company, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[16.67%]" />
        <AvatarAvatarCompanyIconImage additionalClassNames="size-[10px]" />
      </div>
    );
  }
  if (size === "xs" && placeholder && !text && statusIcon === "Online indicator" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=True, Text=False, Status icon=Online indicator, State=Default">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[16.67%]" />
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[3px] size-[6px]" online />
      </div>
    );
  }
  if (size === "xs" && placeholder && !text && statusIcon === "Online indicator" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=True, Text=False, Status icon=Online indicator, State=Hover">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[16.67%]" />
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[3px] size-[6px]" online />
      </div>
    );
  }
  if (size === "xs" && placeholder && !text && statusIcon === "Online indicator" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=True, Text=False, Status icon=Online indicator, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarUser additionalClassNames="inset-[16.67%]" />
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[3px] size-[6px]" online />
      </div>
    );
  }
  if (size === "xl" && !placeholder && !text && statusIcon === "Online indicator" && state === "Default") {
    return (
      <div className={className || "relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=False, Text=False, Status icon=Online indicator, State=Default">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[7px] size-[14px]" online size="xl" />
      </div>
    );
  }
  if (size === "2xl" && !placeholder && !text && statusIcon === "Online indicator" && state === "Default") {
    return (
      <div className={className || "relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=False, Text=False, Status icon=Online indicator, State=Default">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-[-2px] right-[-2px] rounded-[8px] size-[16px]" online size="2xl" />
      </div>
    );
  }
  if (size === "xl" && !placeholder && !text && statusIcon === "Online indicator" && state === "Hover") {
    return (
      <div className={className || "relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=False, Text=False, Status icon=Online indicator, State=Hover">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[7px] size-[14px]" online size="xl" />
      </div>
    );
  }
  if (size === "2xl" && !placeholder && !text && statusIcon === "Online indicator" && state === "Hover") {
    return (
      <div className={className || "relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=False, Text=False, Status icon=Online indicator, State=Hover">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-[-2px] right-[-2px] rounded-[8px] size-[16px]" online size="2xl" />
      </div>
    );
  }
  if (size === "xl" && !placeholder && !text && statusIcon === "Online indicator" && state === "Focused") {
    return (
      <div className={className || "relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=False, Text=False, Status icon=Online indicator, State=Focused">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[7px] size-[14px]" online size="xl" />
      </div>
    );
  }
  if (size === "2xl" && !placeholder && !text && statusIcon === "Online indicator" && state === "Focused") {
    return (
      <div className={className || "relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=False, Text=False, Status icon=Online indicator, State=Focused">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-[-2px] right-[-2px] rounded-[8px] size-[16px]" online size="2xl" />
      </div>
    );
  }
  if (size === "xl" && !placeholder && !text && statusIcon === "Verified" && state === "Default") {
    return (
      <div className={className || "relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=False, Text=False, Status icon=Verified, State=Default">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarVerifiedTick />
      </div>
    );
  }
  if (size === "xl" && !placeholder && !text && statusIcon === "Company" && state === "Default") {
    return (
      <div className={className || "relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=False, Text=False, Status icon=Company, State=Default">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarCompanyIcon className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[18px]" size="xl" />
      </div>
    );
  }
  if (size === "2xl" && !placeholder && !text && statusIcon === "Verified" && state === "Default") {
    return (
      <div className={className || "relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=False, Text=False, Status icon=Verified, State=Default">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarVerifiedTick1 />
      </div>
    );
  }
  if (size === "2xl" && !placeholder && !text && statusIcon === "Company" && state === "Default") {
    return (
      <div className={className || "relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=False, Text=False, Status icon=Company, State=Default">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarCompanyIcon className="absolute bottom-[-2px] right-[-2px] rounded-[13.333px] size-[20px]" size="2xl" />
      </div>
    );
  }
  if (size === "xl" && !placeholder && !text && statusIcon === "Verified" && state === "Hover") {
    return (
      <div className={className || "relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=False, Text=False, Status icon=Verified, State=Hover">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarVerifiedTick />
      </div>
    );
  }
  if (size === "xl" && !placeholder && !text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=False, Text=False, Status icon=Company, State=Hover">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarCompanyIcon className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[18px]" size="xl" />
      </div>
    );
  }
  if (size === "2xl" && !placeholder && !text && statusIcon === "Verified" && state === "Hover") {
    return (
      <div className={className || "relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=False, Text=False, Status icon=Verified, State=Hover">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarVerifiedTick1 />
      </div>
    );
  }
  if (size === "2xl" && !placeholder && !text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=False, Text=False, Status icon=Company, State=Hover">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarCompanyIcon className="absolute bottom-[-2px] right-[-2px] rounded-[13.333px] size-[20px]" size="2xl" />
      </div>
    );
  }
  if (size === "xl" && !placeholder && !text && statusIcon === "Verified" && state === "Focused") {
    return (
      <div className={className || "relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=False, Text=False, Status icon=Verified, State=Focused">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarVerifiedTick />
      </div>
    );
  }
  if (size === "xl" && !placeholder && !text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=False, Text=False, Status icon=Company, State=Focused">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarCompanyIcon className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[18px]" size="xl" />
      </div>
    );
  }
  if (size === "2xl" && !placeholder && !text && statusIcon === "Verified" && state === "Focused") {
    return (
      <div className={className || "relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=False, Text=False, Status icon=Verified, State=Focused">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarVerifiedTick1 />
      </div>
    );
  }
  if (size === "2xl" && !placeholder && !text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=False, Text=False, Status icon=Company, State=Focused">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarCompanyIcon className="absolute bottom-[-2px] right-[-2px] rounded-[13.333px] size-[20px]" size="2xl" />
      </div>
    );
  }
  if (size === "lg" && !placeholder && !text && statusIcon === "Online indicator" && state === "Default") {
    return (
      <div className={className || "relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=False, Text=False, Status icon=Online indicator, State=Default">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[6px] size-[12px]" online size="lg" />
      </div>
    );
  }
  if (size === "lg" && !placeholder && !text && statusIcon === "Online indicator" && state === "Hover") {
    return (
      <div className={className || "relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=False, Text=False, Status icon=Online indicator, State=Hover">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[6px] size-[12px]" online size="lg" />
      </div>
    );
  }
  if (size === "lg" && !placeholder && !text && statusIcon === "Online indicator" && state === "Focused") {
    return (
      <div className={className || "relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=False, Text=False, Status icon=Online indicator, State=Focused">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[6px] size-[12px]" online size="lg" />
      </div>
    );
  }
  if (size === "lg" && !placeholder && !text && statusIcon === "Verified" && state === "Default") {
    return (
      <div className={className || "relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=False, Text=False, Status icon=Verified, State=Default">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarVerifiedTick2 />
      </div>
    );
  }
  if (size === "lg" && !placeholder && !text && statusIcon === "Company" && state === "Default") {
    return (
      <div className={className || "relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=False, Text=False, Status icon=Company, State=Default">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarCompanyIcon className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[16px]" size="lg" />
      </div>
    );
  }
  if (size === "lg" && !placeholder && !text && statusIcon === "Verified" && state === "Hover") {
    return (
      <div className={className || "relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=False, Text=False, Status icon=Verified, State=Hover">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarVerifiedTick2 />
      </div>
    );
  }
  if (size === "lg" && !placeholder && !text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=False, Text=False, Status icon=Company, State=Hover">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarCompanyIcon className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[16px]" size="lg" />
      </div>
    );
  }
  if (size === "lg" && !placeholder && !text && statusIcon === "Verified" && state === "Focused") {
    return (
      <div className={className || "relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=False, Text=False, Status icon=Verified, State=Focused">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarVerifiedTick2 />
      </div>
    );
  }
  if (size === "lg" && !placeholder && !text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=False, Text=False, Status icon=Company, State=Focused">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarCompanyIcon className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[16px]" size="lg" />
      </div>
    );
  }
  if (size === "md" && !placeholder && !text && statusIcon === "Online indicator" && state === "Default") {
    return (
      <div className={className || "relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=False, Text=False, Status icon=Online indicator, State=Default">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[5px] size-[10px]" online size="md" />
      </div>
    );
  }
  if (size === "md" && !placeholder && !text && statusIcon === "Online indicator" && state === "Hover") {
    return (
      <div className={className || "relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=False, Text=False, Status icon=Online indicator, State=Hover">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[5px] size-[10px]" online size="md" />
      </div>
    );
  }
  if (size === "md" && !placeholder && !text && statusIcon === "Online indicator" && state === "Focused") {
    return (
      <div className={className || "relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=False, Text=False, Status icon=Online indicator, State=Focused">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[5px] size-[10px]" online size="md" />
      </div>
    );
  }
  if (size === "md" && !placeholder && !text && statusIcon === "Verified" && state === "Default") {
    return (
      <div className={className || "relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=False, Text=False, Status icon=Verified, State=Default">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarVerifiedTick3 />
      </div>
    );
  }
  if (size === "md" && !placeholder && !text && statusIcon === "Company" && state === "Default") {
    return (
      <div className={className || "relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=False, Text=False, Status icon=Company, State=Default">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarCompanyIcon className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[14px]" size="md" />
      </div>
    );
  }
  if (size === "md" && !placeholder && !text && statusIcon === "Verified" && state === "Hover") {
    return (
      <div className={className || "relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=False, Text=False, Status icon=Verified, State=Hover">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarVerifiedTick3 />
      </div>
    );
  }
  if (size === "md" && !placeholder && !text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=False, Text=False, Status icon=Company, State=Hover">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarCompanyIcon className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[14px]" size="md" />
      </div>
    );
  }
  if (size === "md" && !placeholder && !text && statusIcon === "Verified" && state === "Focused") {
    return (
      <div className={className || "relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=False, Text=False, Status icon=Verified, State=Focused">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarVerifiedTick3 />
      </div>
    );
  }
  if (size === "md" && !placeholder && !text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=False, Text=False, Status icon=Company, State=Focused">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarCompanyIcon className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[14px]" size="md" />
      </div>
    );
  }
  if (size === "sm" && !placeholder && !text && statusIcon === "Online indicator" && state === "Default") {
    return (
      <div className={className || "relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=False, Text=False, Status icon=Online indicator, State=Default">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[4px] size-[8px]" online size="sm" />
      </div>
    );
  }
  if (size === "sm" && !placeholder && !text && statusIcon === "Online indicator" && state === "Hover") {
    return (
      <div className={className || "relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=False, Text=False, Status icon=Online indicator, State=Hover">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[4px] size-[8px]" online size="sm" />
      </div>
    );
  }
  if (size === "sm" && !placeholder && !text && statusIcon === "Online indicator" && state === "Focused") {
    return (
      <div className={className || "relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=False, Text=False, Status icon=Online indicator, State=Focused">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[4px] size-[8px]" online size="sm" />
      </div>
    );
  }
  if (size === "sm" && !placeholder && !text && statusIcon === "Verified" && state === "Default") {
    return (
      <div className={className || "relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=False, Text=False, Status icon=Verified, State=Default">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarVerifiedTick4 />
      </div>
    );
  }
  if (size === "sm" && !placeholder && !text && statusIcon === "Company" && state === "Default") {
    return (
      <div className={className || "relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=False, Text=False, Status icon=Company, State=Default">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarCompanyIcon className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[12px]" size="sm" />
      </div>
    );
  }
  if (size === "sm" && !placeholder && !text && statusIcon === "Verified" && state === "Hover") {
    return (
      <div className={className || "relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=False, Text=False, Status icon=Verified, State=Hover">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarVerifiedTick4 />
      </div>
    );
  }
  if (size === "sm" && !placeholder && !text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=False, Text=False, Status icon=Company, State=Hover">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarCompanyIcon className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[12px]" size="sm" />
      </div>
    );
  }
  if (size === "sm" && !placeholder && !text && statusIcon === "Verified" && state === "Focused") {
    return (
      <div className={className || "relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=False, Text=False, Status icon=Verified, State=Focused">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarVerifiedTick4 />
      </div>
    );
  }
  if (size === "sm" && !placeholder && !text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=False, Text=False, Status icon=Company, State=Focused">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarCompanyIcon className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[12px]" size="sm" />
      </div>
    );
  }
  if (size === "xs" && !placeholder && !text && statusIcon === "Online indicator" && state === "Default") {
    return (
      <div className={className || "relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=False, Text=False, Status icon=Online indicator, State=Default">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[3px] size-[6px]" online />
      </div>
    );
  }
  if (size === "xs" && !placeholder && !text && statusIcon === "Online indicator" && state === "Hover") {
    return (
      <div className={className || "relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=False, Text=False, Status icon=Online indicator, State=Hover">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[3px] size-[6px]" online />
      </div>
    );
  }
  if (size === "xs" && !placeholder && !text && statusIcon === "Online indicator" && state === "Focused") {
    return (
      <div className={className || "relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=False, Text=False, Status icon=Online indicator, State=Focused">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[3px] size-[6px]" online />
      </div>
    );
  }
  if (size === "xs" && !placeholder && !text && statusIcon === "Verified" && state === "Default") {
    return (
      <div className={className || "relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=False, Text=False, Status icon=Verified, State=Default">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarVerifiedTick5 />
      </div>
    );
  }
  if (size === "xs" && !placeholder && !text && statusIcon === "Company" && state === "Default") {
    return (
      <div className={className || "relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=False, Text=False, Status icon=Company, State=Default">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarCompanyIcon className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[10px]" />
      </div>
    );
  }
  if (size === "xs" && !placeholder && !text && statusIcon === "Verified" && state === "Hover") {
    return (
      <div className={className || "relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=False, Text=False, Status icon=Verified, State=Hover">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarVerifiedTick5 />
      </div>
    );
  }
  if (size === "xs" && !placeholder && !text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=False, Text=False, Status icon=Company, State=Hover">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarCompanyIcon className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[10px]" />
      </div>
    );
  }
  if (size === "xs" && !placeholder && !text && statusIcon === "Verified" && state === "Focused") {
    return (
      <div className={className || "relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=False, Text=False, Status icon=Verified, State=Focused">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarVerifiedTick5 />
      </div>
    );
  }
  if (size === "xs" && !placeholder && !text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=False, Text=False, Status icon=Company, State=Focused">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <AvatarCompanyIcon className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[10px]" />
      </div>
    );
  }
  if (size === "xl" && !placeholder && !text && statusIcon === "False" && state === "Default") {
    return (
      <div className={className || "relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=False, Text=False, Status icon=False, State=Default">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
      </div>
    );
  }
  if (size === "2xl" && !placeholder && !text && statusIcon === "False" && state === "Default") {
    return (
      <div className={className || "relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=False, Text=False, Status icon=False, State=Default">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
      </div>
    );
  }
  if (size === "xl" && !placeholder && !text && statusIcon === "False" && state === "Hover") {
    return (
      <div className={className || "relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=False, Text=False, Status icon=False, State=Hover">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
      </div>
    );
  }
  if (size === "2xl" && !placeholder && !text && statusIcon === "False" && state === "Hover") {
    return (
      <div className={className || "relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=False, Text=False, Status icon=False, State=Hover">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
      </div>
    );
  }
  if (size === "xl" && !placeholder && !text && statusIcon === "False" && state === "Focused") {
    return (
      <div className={className || "relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=False, Text=False, Status icon=False, State=Focused">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        <AvatarHelper contrastBorder={contrastBorder} />
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
      </div>
    );
  }
  if (size === "2xl" && !placeholder && !text && statusIcon === "False" && state === "Focused") {
    return (
      <div className={className || "relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=False, Text=False, Status icon=False, State=Focused">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        <AvatarHelper contrastBorder={contrastBorder} />
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
      </div>
    );
  }
  if (size === "lg" && !placeholder && !text && statusIcon === "False" && state === "Default") {
    return (
      <div className={className || "relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=False, Text=False, Status icon=False, State=Default">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
      </div>
    );
  }
  if (size === "lg" && !placeholder && !text && statusIcon === "False" && state === "Hover") {
    return (
      <div className={className || "relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=False, Text=False, Status icon=False, State=Hover">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
      </div>
    );
  }
  if (size === "lg" && !placeholder && !text && statusIcon === "False" && state === "Focused") {
    return (
      <div className={className || "relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=False, Text=False, Status icon=False, State=Focused">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        <AvatarHelper contrastBorder={contrastBorder} />
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
      </div>
    );
  }
  if (size === "md" && !placeholder && !text && statusIcon === "False" && state === "Default") {
    return (
      <div className={className || "relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=False, Text=False, Status icon=False, State=Default">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
      </div>
    );
  }
  if (size === "md" && !placeholder && !text && statusIcon === "False" && state === "Hover") {
    return (
      <div className={className || "relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=False, Text=False, Status icon=False, State=Hover">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
      </div>
    );
  }
  if (size === "md" && !placeholder && !text && statusIcon === "False" && state === "Focused") {
    return (
      <div className={className || "relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=False, Text=False, Status icon=False, State=Focused">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        <AvatarHelper contrastBorder={contrastBorder} />
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
      </div>
    );
  }
  if (size === "sm" && !placeholder && !text && statusIcon === "False" && state === "Default") {
    return (
      <div className={className || "relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=False, Text=False, Status icon=False, State=Default">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
      </div>
    );
  }
  if (size === "sm" && !placeholder && !text && statusIcon === "False" && state === "Hover") {
    return (
      <div className={className || "relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=False, Text=False, Status icon=False, State=Hover">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
      </div>
    );
  }
  if (size === "sm" && !placeholder && !text && statusIcon === "False" && state === "Focused") {
    return (
      <div className={className || "relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=False, Text=False, Status icon=False, State=Focused">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        <AvatarHelper1 contrastBorder={contrastBorder} />
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
      </div>
    );
  }
  if (size === "xs" && !placeholder && !text && statusIcon === "False" && state === "Hover") {
    return (
      <div className={className || "overflow-clip relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=False, Text=False, Status icon=False, State=Hover">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
      </div>
    );
  }
  if (size === "xs" && !placeholder && !text && statusIcon === "False" && state === "Focused") {
    return (
      <div className={className || "relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=False, Text=False, Status icon=False, State=Focused">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        <AvatarHelper1 contrastBorder={contrastBorder} />
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
      </div>
    );
  }
  return (
    <div className={className || "overflow-clip relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=False, Text=False, Status icon=False, State=Default">
      <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
    </div>
  );
}
type CheckboxBaseProps = {
  className?: string;
  checked?: boolean;
  indeterminate?: boolean;
  size?: "sm" | "md";
  state?: "Default" | "Hover" | "Focused" | "Disabled";
  type?: "Checkbox" | "Radio";
};

function CheckboxBase({ className, checked = false, indeterminate = false, size = "sm", state = "Default", type = "Checkbox" }: CheckboxBaseProps) {
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && state === "Default") {
    return (
      <div className={className || "overflow-clip relative rounded-[8px] size-[16px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, State=Default">
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px]" />
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Checkbox" && state === "Disabled") {
    return (
      <div className={className || "bg-[#f9fafb] overflow-clip relative rounded-[4px] size-[16px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, State=Disabled">
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[4px]" />
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && state === "Disabled") {
    return (
      <div className={className || "bg-[#f9fafb] overflow-clip relative rounded-[8px] size-[16px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, State=Disabled">
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px]" />
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Checkbox" && state === "Focused") {
    return (
      <div className={className || "bg-white overflow-clip relative rounded-[4px] size-[16px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, State=Focused">
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[4px] shadow-[0px_0px_0px_4px_rgba(152,162,179,0.14)]" />
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && state === "Focused") {
    return (
      <div className={className || "bg-white overflow-clip relative rounded-[8px] size-[16px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, State=Focused">
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px] shadow-[0px_0px_0px_4px_rgba(152,162,179,0.14)]" />
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Checkbox" && state === "Hover") {
    return (
      <button className={className || "block cursor-pointer overflow-clip relative rounded-[4px] size-[16px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, State=Hover">
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[4px]" />
      </button>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && state === "Hover") {
    return (
      <button className={className || "block cursor-pointer overflow-clip relative rounded-[8px] size-[16px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, State=Hover">
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px]" />
      </button>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && state === "Default") {
    return (
      <div className={className || "bg-[#7839ee] relative rounded-[4px] size-[16px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, State=Default">
        <Helper />
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[4px]" />
      </div>
    );
  }
  if (checked && indeterminate && size === "sm" && type === "Checkbox" && state === "Default") {
    return (
      <div className={className || "bg-[#7839ee] relative rounded-[4px] size-[16px]"} data-name="Checked=True, Indeterminate=True, Size=sm, Type=Checkbox, State=Default">
        <CheckboxBaseHelper />
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[4px]" />
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && state === "Default") {
    return (
      <div className={className || "bg-[#7839ee] relative rounded-[8px] size-[16px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, State=Default">
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <div className="absolute bg-white inset-[31.25%] rounded-[9999px]" data-name="Check" />
        </div>
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[8px]" />
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && state === "Disabled") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[4px] size-[16px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, State=Disabled">
        <CheckboxBaseHelper1 />
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[4px]" />
      </div>
    );
  }
  if (checked && indeterminate && size === "sm" && type === "Checkbox" && state === "Disabled") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[4px] size-[16px]"} data-name="Checked=True, Indeterminate=True, Size=sm, Type=Checkbox, State=Disabled">
        <CheckboxBaseHelper />
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[4px]" />
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && state === "Disabled") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[8px] size-[16px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, State=Disabled">
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <div className="absolute bg-[#d0d5dd] inset-[31.25%] rounded-[9999px]" data-name="Check" />
        </div>
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px]" />
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && state === "Focused") {
    return (
      <div className={className || "bg-[#7839ee] relative rounded-[4px] size-[16px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, State=Focused">
        <CheckboxBaseHelper1 />
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[4px] shadow-[0px_0px_0px_4px_rgba(158,119,237,0.24)]" />
      </div>
    );
  }
  if (checked && indeterminate && size === "sm" && type === "Checkbox" && state === "Focused") {
    return (
      <div className={className || "bg-[#7839ee] relative rounded-[4px] size-[16px]"} data-name="Checked=True, Indeterminate=True, Size=sm, Type=Checkbox, State=Focused">
        <CheckboxBaseHelper />
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[4px] shadow-[0px_0px_0px_4px_rgba(158,119,237,0.24)]" />
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && state === "Focused") {
    return (
      <div className={className || "bg-[#7839ee] relative rounded-[8px] size-[16px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, State=Focused">
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <div className="absolute bg-white inset-[31.25%] rounded-[9999px]" data-name="Check" />
        </div>
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[8px] shadow-[0px_0px_0px_4px_rgba(158,119,237,0.24)]" />
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && state === "Hover") {
    return (
      <button className={className || "bg-[#7839ee] cursor-pointer relative rounded-[4px] size-[16px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, State=Hover">
        <CheckboxBaseHelper1 />
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[4px]" />
      </button>
    );
  }
  if (checked && indeterminate && size === "sm" && type === "Checkbox" && state === "Hover") {
    return (
      <div className={className || "bg-[#7839ee] relative rounded-[4px] size-[16px]"} data-name="Checked=True, Indeterminate=True, Size=sm, Type=Checkbox, State=Hover">
        <CheckboxBaseHelper />
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[4px]" />
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && state === "Hover") {
    return (
      <button className={className || "bg-[#7839ee] cursor-pointer relative rounded-[8px] size-[16px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, State=Hover">
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <div className="absolute bg-white inset-[31.25%] rounded-[9999px]" data-name="Check" />
        </div>
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[8px]" />
      </button>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && state === "Default") {
    return (
      <div className={className || "overflow-clip relative rounded-[6px] size-[20px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, State=Default">
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[6px]" />
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && state === "Default") {
    return (
      <div className={className || "overflow-clip relative rounded-[10px] size-[20px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, State=Default">
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[10px]" />
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && state === "Disabled") {
    return (
      <div className={className || "bg-[#f9fafb] overflow-clip relative rounded-[6px] size-[20px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, State=Disabled">
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[6px]" />
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && state === "Disabled") {
    return (
      <div className={className || "bg-[#f9fafb] overflow-clip relative rounded-[10px] size-[20px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, State=Disabled">
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[10px]" />
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && state === "Focused") {
    return (
      <div className={className || "bg-white overflow-clip relative rounded-[6px] size-[20px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, State=Focused">
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[6px] shadow-[0px_0px_0px_4px_rgba(152,162,179,0.14)]" />
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && state === "Focused") {
    return (
      <div className={className || "bg-white overflow-clip relative rounded-[10px] size-[20px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, State=Focused">
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[10px] shadow-[0px_0px_0px_4px_rgba(152,162,179,0.14)]" />
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && state === "Hover") {
    return (
      <button className={className || "block cursor-pointer overflow-clip relative rounded-[6px] size-[20px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, State=Hover">
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[6px]" />
      </button>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && state === "Hover") {
    return (
      <button className={className || "block cursor-pointer overflow-clip relative rounded-[10px] size-[20px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, State=Hover">
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[10px]" />
      </button>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && state === "Default") {
    return (
      <div className={className || "bg-[#7839ee] relative rounded-[6px] size-[20px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, State=Default">
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <Check additionalClassNames="inset-[15%]" />
        </div>
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[6px]" />
      </div>
    );
  }
  if (checked && indeterminate && size === "md" && type === "Checkbox" && state === "Default") {
    return (
      <div className={className || "bg-[#7839ee] relative rounded-[6px] size-[20px]"} data-name="Checked=True, Indeterminate=True, Size=md, Type=Checkbox, State=Default">
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <Minus additionalClassNames="inset-[15%]" />
        </div>
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[6px]" />
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && state === "Default") {
    return (
      <div className={className || "bg-[#7839ee] relative rounded-[10px] size-[20px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, State=Default">
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <div className="absolute bg-white inset-[30%] rounded-[9999px]" data-name="Check" />
        </div>
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[10px]" />
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && state === "Disabled") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[6px] size-[20px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, State=Disabled">
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <Check additionalClassNames="inset-[10%]" />
        </div>
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[6px]" />
      </div>
    );
  }
  if (checked && indeterminate && size === "md" && type === "Checkbox" && state === "Disabled") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[6px] size-[20px]"} data-name="Checked=True, Indeterminate=True, Size=md, Type=Checkbox, State=Disabled">
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <Minus additionalClassNames="inset-[10%]" />
        </div>
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[6px]" />
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && state === "Disabled") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[10px] size-[20px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, State=Disabled">
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <div className="absolute bg-[#d0d5dd] inset-[30%] rounded-[9999px]" data-name="Check" />
        </div>
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[10px]" />
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && state === "Focused") {
    return (
      <div className={className || "bg-[#7839ee] relative rounded-[6px] size-[20px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, State=Focused">
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <Check additionalClassNames="inset-[15%]" />
        </div>
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[6px] shadow-[0px_0px_0px_4px_rgba(158,119,237,0.24)]" />
      </div>
    );
  }
  if (checked && indeterminate && size === "md" && type === "Checkbox" && state === "Focused") {
    return (
      <div className={className || "bg-[#7839ee] relative rounded-[6px] size-[20px]"} data-name="Checked=True, Indeterminate=True, Size=md, Type=Checkbox, State=Focused">
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <Minus additionalClassNames="inset-[15%]" />
        </div>
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[6px] shadow-[0px_0px_0px_4px_rgba(158,119,237,0.24)]" />
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && state === "Focused") {
    return (
      <div className={className || "bg-[#7839ee] relative rounded-[10px] size-[20px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, State=Focused">
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <div className="absolute bg-white inset-[30%] rounded-[9999px]" data-name="Check" />
        </div>
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[10px] shadow-[0px_0px_0px_4px_rgba(158,119,237,0.24)]" />
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && state === "Hover") {
    return (
      <button className={className || "bg-[#7839ee] cursor-pointer relative rounded-[6px] size-[20px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, State=Hover">
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <Check additionalClassNames="inset-[15%]" />
        </div>
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[6px]" />
      </button>
    );
  }
  if (checked && indeterminate && size === "md" && type === "Checkbox" && state === "Hover") {
    return (
      <div className={className || "bg-[#7839ee] relative rounded-[6px] size-[20px]"} data-name="Checked=True, Indeterminate=True, Size=md, Type=Checkbox, State=Hover">
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <Minus additionalClassNames="inset-[15%]" />
        </div>
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[6px]" />
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && state === "Hover") {
    return (
      <button className={className || "bg-[#7839ee] cursor-pointer relative rounded-[10px] size-[20px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, State=Hover">
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <div className="absolute bg-white inset-[30%] rounded-[9999px]" data-name="Check" />
        </div>
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[10px]" />
      </button>
    );
  }
  return (
    <div className={className || "overflow-clip relative rounded-[4px] size-[16px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, State=Default">
      <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[4px]" />
    </div>
  );
}

export default function Component() {
  return (
    <div className="bg-white relative size-full" data-name="2">
      <div className="absolute bg-white content-stretch flex flex-col items-end left-[279px] top-0 w-[1161px]">
        <div className="relative shrink-0 w-full" data-name="Page header">
          <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
          <div className="content-stretch flex flex-col gap-[16px] items-start p-[24px] relative w-full">
            <div className="content-start flex flex-wrap gap-[20px_16px] items-start relative shrink-0 w-full" data-name="Content">
              <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-h-px min-w-[320px] relative" data-name="Text and supporting text">
                <div className="content-stretch flex gap-[16px] items-center relative shrink-0" data-name="Header">
                  <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[38px] relative shrink-0 text-[#101828] text-[30px]">Settings</p>
                </div>
                <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[24px] min-w-full relative shrink-0 text-[#475467] text-[16px] w-[min-content] whitespace-pre-wrap">Manage notifications, privacy settings</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute content-stretch flex flex-col gap-[24px] items-start left-[280px] max-w-[1280px] px-[32px] top-[150px] w-[1161px]" data-name="Container">
        <div className="content-start flex flex-wrap gap-[24px_32px] items-start relative shrink-0 w-full" data-name="Content">
          <SectionLabel text="General notifications" text1="Select when you’ll be notified when the following changes occur." />
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px min-w-[480px] pb-[16px] relative" data-name="Rows">
            <RowText text="I’m mentioned in a message" />
            <div className="bg-[#eaecf0] h-px shrink-0 w-full" data-name="Divider" />
            <RowText text="Someone replies to any message" />
            <div className="bg-[#eaecf0] h-px shrink-0 w-full" data-name="Divider" />
            <RowText text="Assigned a task by me" />
            <div className="bg-[#eaecf0] h-px shrink-0 w-full" data-name="Divider" />
            <RowText text="A task is overdue" />
            <div className="bg-[#eaecf0] h-px shrink-0 w-full" data-name="Divider" />
            <RowText1 text="A task status is updated" />
          </div>
        </div>
        <div className="bg-[#eaecf0] h-px shrink-0 w-full" data-name="Divider" />
        <div className="content-start flex flex-wrap gap-[24px_32px] items-start relative shrink-0 w-full" data-name="Content">
          <SectionLabel text="Summary notifications" text1="Select when you’ll be notified when the following summaries or report are ready." />
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px min-w-[480px] pb-[16px] relative" data-name="Rows">
            <RowText1 text="Daily summary" />
            <div className="bg-[#eaecf0] h-px shrink-0 w-full" data-name="Divider" />
            <RowText1 text="Weekly summary" />
            <div className="bg-[#eaecf0] h-px shrink-0 w-full" data-name="Divider" />
            <RowText1 text="Monthly summary" />
            <div className="bg-[#eaecf0] h-px shrink-0 w-full" data-name="Divider" />
            <RowText1 text="Quarterly summary" />
          </div>
        </div>
        <div className="bg-[#eaecf0] h-px shrink-0 w-full" data-name="Divider" />
      </div>
      <div className="absolute content-stretch flex flex-col gap-[20px] items-start left-[311px] top-[884px] w-[987px]" data-name="Content">
        <div className="content-start flex flex-wrap gap-[16px_64px] items-start relative shrink-0 w-full" data-name="Content">
          <SectionLabel text="Notifications from us" text1="Receive the latest news, updates and industry tutorials from us." />
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start max-w-[512px] min-h-px min-w-[320px] relative" data-name="Radio buttons">
            <Checkbox>
              <Input />
              <TextAndSupportingText text="News and updates" text1="News about product and feature updates." additionalClassNames="flex-[1_0_0] min-h-px min-w-px" />
            </Checkbox>
            <Checkbox>
              <Input />
              <TextAndSupportingText text="Tips and tutorials" text1="Tips on getting more out of Untitled." additionalClassNames="shrink-0 w-[320px]" />
            </Checkbox>
          </div>
        </div>
        <div className="bg-[#eaecf0] h-px shrink-0 w-full" data-name="Divider" />
        <div className="content-start flex flex-wrap gap-[16px_64px] items-start relative shrink-0 w-full" data-name="Content">
          <SectionLabel text="Comments" text1="These are notifications for comments on your posts and replies to your comments." />
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start max-w-[512px] min-h-px min-w-[320px] relative" data-name="Radio buttons">
            <Checkbox>
              <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
                <CheckboxBase className="relative rounded-[8px] shrink-0 size-[16px]" type="Radio" />
              </div>
              <TextAndSupportingTextText text="Do not notifiy me" />
            </Checkbox>
            <Checkbox>
              <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
                <CheckboxBase className="relative rounded-[8px] shrink-0 size-[16px]" type="Radio" />
              </div>
              <TextAndSupportingText text="Mentions only" text1="Only notify me if I’m mentioned in a comment." additionalClassNames="flex-[1_0_0] min-h-px min-w-px" />
            </Checkbox>
            <Checkbox>
              <Input1>
                <div className="absolute bg-white inset-[31.25%] rounded-[9999px]" data-name="Check" />
              </Input1>
              <TextAndSupportingText text="All comments" text1="Notify me for all comments on my posts." additionalClassNames="flex-[1_0_0] min-h-px min-w-px" />
            </Checkbox>
          </div>
        </div>
        <div className="bg-[#eaecf0] h-px shrink-0 w-full" data-name="Divider" />
        <div className="content-start flex flex-wrap gap-[16px_64px] items-start relative shrink-0 w-full" data-name="Content">
          <SectionLabel text="Reminders" text1="These are notifications to remind you of updates you might have missed." />
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start max-w-[512px] min-h-px min-w-[320px] relative" data-name="Radio buttons">
            <Checkbox>
              <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
                <CheckboxBase className="relative rounded-[8px] shrink-0 size-[16px]" type="Radio" />
              </div>
              <TextAndSupportingTextText text="Do not notifiy me" />
            </Checkbox>
            <Checkbox>
              <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
                <CheckboxBase className="relative rounded-[8px] shrink-0 size-[16px]" type="Radio" />
              </div>
              <TextAndSupportingText text="Important reminders only" text1="Only notify me if the reminder is tagged as important." additionalClassNames="flex-[1_0_0] min-h-px min-w-px" />
            </Checkbox>
            <Checkbox>
              <Input1>
                <div className="absolute bg-white inset-[31.25%] rounded-[9999px]" data-name="Check" />
              </Input1>
              <TextAndSupportingText text="All reminders" text1="Notify me for all reminders." additionalClassNames="flex-[1_0_0] min-h-px min-w-px" />
            </Checkbox>
          </div>
        </div>
        <div className="bg-[#eaecf0] h-px shrink-0 w-full" data-name="Divider" />
        <div className="content-start flex flex-wrap gap-[16px_64px] items-start relative shrink-0 w-full" data-name="Content">
          <SectionLabel text="More activity about you" text1="These are notifications for posts on your profile, likes and other reactions to your posts, and more." />
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start max-w-[512px] min-h-px min-w-[320px] relative" data-name="Radio buttons">
            <Checkbox>
              <Input1>
                <div className="absolute bg-white inset-[31.25%] rounded-[9999px]" data-name="Check" />
              </Input1>
              <TextAndSupportingTextText text="Do not notifiy me" />
            </Checkbox>
            <Checkbox>
              <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
                <CheckboxBase className="relative rounded-[8px] shrink-0 size-[16px]" type="Radio" />
              </div>
              <TextAndSupportingText text="All reminders" text1="Notify me for all other activity." additionalClassNames="flex-[1_0_0] min-h-px min-w-px" />
            </Checkbox>
          </div>
        </div>
      </div>
      <div className="absolute bg-white h-[960px] left-0 top-0 w-[280px]" data-name="Sidebar navigation">
        <div className="content-stretch flex items-start overflow-auto relative size-full">
          <div className="content-stretch flex flex-[1_0_0] flex-col h-full items-start justify-between min-h-px min-w-px relative" data-name="Content">
            <div className="content-stretch flex flex-col gap-[24px] items-start pt-[32px] relative shrink-0 w-full" data-name="Navigation">
              <div className="relative shrink-0 w-full" data-name="Header">
                <div className="content-stretch flex flex-col items-start pl-[24px] pr-[20px] relative w-full">
                  <div className="content-stretch flex items-start relative shrink-0" data-name="Current variant">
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
                      <p className="absolute font-['Figtree:SemiBold',sans-serif] font-semibold inset-[0_33.1%_12.5%_28.17%] leading-[28px] text-[18px] text-black">Atmos</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="relative shrink-0 w-full" data-name="Navigation">
                <div className="content-stretch flex flex-col gap-[4px] items-start px-[16px] relative w-full">
                  <NavItemBase additionalClassNames="shrink-0 w-full">
                    <div className="content-stretch flex flex-[1_0_0] gap-[12px] items-center min-h-px min-w-px relative" data-name="Content">
                      <Wrapper1>
                        <path d={svgPaths.p1ca0ba00} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                      </Wrapper1>
                      <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[24px] relative shrink-0 text-[#344054] text-[16px]">Atmos AI</p>
                    </div>
                  </NavItemBase>
                  <NavItemBase additionalClassNames="shrink-0 w-full">
                    <div className="content-stretch flex flex-[1_0_0] gap-[12px] items-center min-h-px min-w-px relative" data-name="Content">
                      <Wrapper>
                        <path d={svgPaths.p2d524100} stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                        <path d={svgPaths.p1cc65400} stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                        <path d={svgPaths.p3b085e00} stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                        <path d={svgPaths.p3a846e70} stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                      </Wrapper>
                      <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[24px] relative shrink-0 text-[#344054] text-[16px]">Dashboard</p>
                    </div>
                  </NavItemBase>
                  <NavItemBase additionalClassNames="shrink-0 w-full">
                    <div className="content-stretch flex flex-[1_0_0] gap-[12px] items-center min-h-px min-w-px relative" data-name="Content">
                      <Wrapper4 additionalClassNames="size-[24px]">
                        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20.0002 20.0005">
                          <path d={svgPaths.p153e4480} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                        </svg>
                      </Wrapper4>
                      <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[24px] relative shrink-0 text-[#344054] text-[16px]">Map View</p>
                    </div>
                  </NavItemBase>
                  <button className="cursor-pointer relative shrink-0 w-full" data-name="_Nav item dropdown base">
                    <div className="content-stretch flex items-start relative w-full">
                      <NavItemBase additionalClassNames="flex-[1_0_0] min-h-px min-w-px">
                        <div className="content-stretch flex flex-[1_0_0] gap-[12px] items-center min-h-px min-w-px relative" data-name="Content">
                          <Wrapper1>
                            <path d={svgPaths.p59da100} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                          </Wrapper1>
                          <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[24px] relative shrink-0 text-[#344054] text-[16px] text-left">Missions</p>
                        </div>
                      </NavItemBase>
                    </div>
                  </button>
                  <div className="content-stretch flex items-start relative shrink-0 w-full" data-name="_Nav item dropdown base">
                    <NavItemBase additionalClassNames="flex-[1_0_0] min-h-px min-w-px">
                      <div className="content-stretch flex flex-[1_0_0] gap-[12px] items-center min-h-px min-w-px relative" data-name="Content">
                        <div className="overflow-clip relative shrink-0 size-[24px]" data-name="file-06">
                          <div className="absolute inset-[8.33%_16.67%]" data-name="Icon">
                            <div className="absolute inset-[-5%_-6.25%]">
                              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18 22">
                                <path d={svgPaths.p3a471a00} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                              </svg>
                            </div>
                          </div>
                        </div>
                        <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[24px] relative shrink-0 text-[#344054] text-[16px]">Catalogue</p>
                      </div>
                    </NavItemBase>
                  </div>
                  <NavItemBase additionalClassNames="shrink-0 w-full">
                    <div className="content-stretch flex flex-[1_0_0] gap-[12px] items-center min-h-px min-w-px relative" data-name="Content">
                      <div className="overflow-clip relative shrink-0 size-[24px]" data-name="users-01">
                        <div className="absolute inset-[12.5%_8.33%]" data-name="Icon">
                          <div className="absolute inset-[-5.56%_-5%]">
                            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 22 20">
                              <path d={svgPaths.p364ae300} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                            </svg>
                          </div>
                        </div>
                      </div>
                      <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[24px] relative shrink-0 text-[#344054] text-[16px]">Directory</p>
                    </div>
                  </NavItemBase>
                </div>
              </div>
            </div>
            <div className="relative shrink-0 w-full" data-name="Footer">
              <div className="content-stretch flex flex-col gap-[24px] items-start pb-[32px] px-[16px] relative w-full">
                <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-full" data-name="Navigation">
                  <NavItemBase additionalClassNames="shrink-0 w-full">
                    <div className="content-stretch flex flex-[1_0_0] gap-[12px] items-center min-h-px min-w-px relative" data-name="Content">
                      <div className="overflow-clip relative shrink-0 size-[24px]" data-name="bell-02">
                        <div className="absolute inset-[8.33%_13.59%_12.5%_13.59%]" data-name="Icon">
                          <div className="absolute inset-[-5.26%_-5.72%]">
                            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 19.478 21">
                              <path d={svgPaths.p21593600} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                            </svg>
                          </div>
                        </div>
                      </div>
                      <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[24px] relative shrink-0 text-[#344054] text-[16px]">Notifications</p>
                    </div>
                  </NavItemBase>
                  <NavItemBase additionalClassNames="shrink-0 w-full">
                    <div className="content-stretch flex flex-[1_0_0] gap-[12px] items-center min-h-px min-w-px relative" data-name="Content">
                      <Wrapper1>
                        <path d={svgPaths.pb379100} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                      </Wrapper1>
                      <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[24px] relative shrink-0 text-[#344054] text-[16px]">Support</p>
                    </div>
                  </NavItemBase>
                  <NavItemBase additionalClassNames="shrink-0 w-full">
                    <div className="content-stretch flex flex-[1_0_0] gap-[12px] items-center min-h-px min-w-px relative" data-name="Content">
                      <Wrapper>
                        <path d={svgPaths.p2acf2900} stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                        <path d={svgPaths.p218c3700} stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                      </Wrapper>
                      <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[24px] relative shrink-0 text-[#344054] text-[16px]">Settings</p>
                    </div>
                  </NavItemBase>
                </div>
                <div className="relative shrink-0 w-full" data-name="Account">
                  <div aria-hidden="true" className="absolute border-[#eaecf0] border-solid border-t inset-0 pointer-events-none" />
                  <div className="content-stretch flex gap-[16px] items-start pl-[8px] pr-[32px] pt-[24px] relative w-full">
                    <div className="flex-[1_0_0] min-h-px min-w-px relative" data-name="Avatar label group">
                      <div className="flex flex-row items-center size-full">
                        <div className="content-stretch flex gap-[12px] items-center relative w-full">
                          <Avatar className="relative rounded-[200px] shrink-0 size-[40px]" size="md" />
                          <div className="content-stretch flex flex-col items-start leading-[20px] relative shrink-0 text-[14px]" data-name="Text and supporting text">
                            <p className="font-['Figtree:SemiBold',sans-serif] font-semibold relative shrink-0 text-[#344054]">Amrita Reddy</p>
                            <p className="font-['Inter:Regular',sans-serif] font-normal not-italic relative shrink-0 text-[#475467]">amrita@gmail.com</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="absolute right-[32px] rounded-[8px] top-[24px]" data-name="Buttons/Button">
                      <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                        <div className="content-stretch flex items-center justify-center p-[8px] relative">
                          <Wrapper4 additionalClassNames="size-[20px]">
                            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16.6667 16.6667">
                              <path d={svgPaths.p2629f200} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                            </svg>
                          </Wrapper4>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="absolute border-[#eaecf0] border-r border-solid inset-0 pointer-events-none" />
      </div>
    </div>
  );
}