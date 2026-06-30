import clsx from "clsx";
const imgSizeXs = "";
import svgPaths from "./svg-wd2bvdompn";
const imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault = "";
type NavItemBaseProps = {
  additionalClassNames?: string;
};

function NavItemBase({ children, additionalClassNames = "" }: React.PropsWithChildren<NavItemBaseProps>) {
  return (
    <div className={clsx("relative rounded-[6px] shrink-0 w-full", additionalClassNames)}>
      <div className="flex flex-row items-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex gap-[8px] items-center p-[12px] relative w-full">{children}</div>
      </div>
    </div>
  );
}
type ContentTextProps = {
  text: string;
};

function ContentText({ text }: ContentTextProps) {
  return (
    <div className="content-stretch flex flex-[1_0_0] gap-[12px] items-center min-h-px min-w-px relative">
      <div className="shrink-0 size-[24px]" data-name="missing" />
      <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[24px] relative shrink-0 text-[#344054] text-[16px]">{text}</p>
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

export default function SidebarNavigation() {
  return (
    <div className="bg-white relative size-full" data-name="Sidebar navigation">
      <div className="content-stretch flex items-start relative size-full">
        <div className="content-stretch flex flex-[1_0_0] flex-col h-full items-start justify-between min-h-px min-w-px relative" data-name="Content">
          <div className="content-stretch flex flex-col gap-[24px] items-start pt-[32px] relative shrink-0 w-full" data-name="Navigation">
            <div className="relative shrink-0 w-full" data-name="Header">
              <div className="content-stretch flex flex-col items-start pl-[24px] pr-[20px] relative w-full">
                <div className="content-stretch flex items-center relative shrink-0" data-name="Current variant">
                  <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0">
                    <div className="bg-black col-1 ml-0 mt-0 row-1 size-[31.822px]" />
                    <div className="col-1 ml-[5.53px] mt-[5.53px] relative row-1 size-[20.754px]">
                      <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20.7536 20.7536">
                        <g id="Group 1855">
                          <path d={svgPaths.p382c0a80} fill="var(--fill-0, white)" id="Subtract" />
                          <path d={svgPaths.p3ec50f30} fill="var(--fill-0, white)" id="Subtract_2" />
                          <path d={svgPaths.p252a0780} fill="var(--fill-0, white)" id="Subtract_3" />
                          <path d={svgPaths.p2bbf8300} fill="var(--fill-0, white)" id="Subtract_4" />
                        </g>
                      </svg>
                    </div>
                  </div>
                  <div className="h-[50.502px] overflow-clip relative shrink-0 w-[89.121px]" data-name="Electra_WhiteBG_Stacked wordmark">
                    <div className="absolute h-[32.064px] left-[9.09px] top-[9.09px] w-[57.26px]">
                      <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 57.2604 32.0639">
                        <g id="Group 1171274906">
                          <g id="ATMOS">
                            <path d={svgPaths.p235d5000} fill="var(--fill-0, black)" />
                            <path d={svgPaths.pf52a800} fill="var(--fill-0, black)" />
                            <path d={svgPaths.p32f51300} fill="var(--fill-0, black)" />
                            <path d={svgPaths.p1efbb00} fill="var(--fill-0, black)" />
                            <path d={svgPaths.p3b22ec80} fill="var(--fill-0, black)" />
                          </g>
                          <g id="Vector">
                            <path d={svgPaths.p3270d680} fill="var(--fill-0, black)" />
                            <path d={svgPaths.p1eac9780} fill="var(--fill-0, black)" />
                            <path d={svgPaths.p24cf5700} fill="var(--fill-0, black)" />
                            <path d={svgPaths.p1aebe600} fill="var(--fill-0, black)" />
                          </g>
                        </g>
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative shrink-0 w-full" data-name="Navigation">
              <div className="content-stretch flex flex-col gap-[4px] items-start px-[16px] relative w-full">
                <NavItemBase additionalClassNames="bg-white">
                  <ContentText text="Home" />
                </NavItemBase>
                <NavItemBase additionalClassNames="bg-[#f9fafb]">
                  <div className="content-stretch flex flex-[1_0_0] gap-[12px] items-center min-h-px min-w-px relative" data-name="Content">
                    <div className="shrink-0 size-[24px]" data-name="missing" />
                    <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[24px] relative shrink-0 text-[#182230] text-[16px]">Dashboard</p>
                  </div>
                </NavItemBase>
                <NavItemBase additionalClassNames="bg-white">
                  <ContentText text="Projects" />
                </NavItemBase>
                <NavItemBase additionalClassNames="bg-white">
                  <ContentText text="Tasks" />
                </NavItemBase>
                <NavItemBase additionalClassNames="bg-white">
                  <ContentText text="Reporting" />
                </NavItemBase>
                <NavItemBase additionalClassNames="bg-white">
                  <ContentText text="Users" />
                </NavItemBase>
              </div>
            </div>
          </div>
          <div className="relative shrink-0 w-full" data-name="Footer">
            <div className="content-stretch flex flex-col gap-[24px] items-start pb-[32px] px-[16px] relative w-full">
              <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-full" data-name="Navigation">
                <NavItemBase additionalClassNames="bg-white">
                  <ContentText text="Support" />
                </NavItemBase>
                <NavItemBase additionalClassNames="bg-white">
                  <ContentText text="Settings" />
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
                          <p className="font-['Inter:Regular',sans-serif] font-normal not-italic relative shrink-0 text-[#475467]">olivia@untitledui.com</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="absolute right-0 rounded-[8px] top-[16px]" data-name="Buttons/Button">
                    <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                      <div className="content-stretch flex items-center justify-center p-[8px] relative">
                        <div className="shrink-0 size-[20px]" data-name="missing" />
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
  );
}