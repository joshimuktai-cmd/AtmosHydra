import clsx from "clsx";
import svgPaths from "./svg-a042ekican";
const imgSizeXs = "";
const imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault = "";
const imgFileUpload = "";
const imgImage = "";

function Helper() {
  return (
    <svg fill="none" preserveAspectRatio="none" viewBox="0 0 16 16" className="block size-full">
      <path d="M1 8H15M15 8L8 1M15 8L8 15" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
    </svg>
  );
}

function ButtonsButton() {
  return (
    <div className="bg-white relative rounded-[8px] shrink-0">
      <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex items-center justify-center p-[8px] relative">
          <ArrowLeft />
        </div>
      </div>
      <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px]" />
    </div>
  );
}
type WrapperProps = {
  text: string;
  text1: string;
};

function Wrapper({ text, text1, children }: React.PropsWithChildren<WrapperProps>) {
  return (
    <div className="flex flex-row items-center size-full">
      <div className="content-stretch flex items-center justify-between pt-[16px] relative w-full">
        <ButtonsButton />
        <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[0] relative shrink-0 text-[#344054] text-[0px] text-[14px]">
          <span className="leading-[20px]">{`Page `}</span>
          <span className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px]">{text}</span>
          <span className="leading-[20px]">{` of `}</span>
          <span className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px]">{text1}</span>
        </p>
        <div className="bg-white relative rounded-[8px] shrink-0" data-name="Buttons/Button">
          <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
            <div className="content-stretch flex items-center justify-center p-[8px] relative">
              <div className="overflow-clip relative shrink-0 size-[20px]" data-name="arrow-right">
                <div className="absolute inset-[20.83%]" data-name="Icon">
                  <div className="absolute inset-[-7.14%]">
                    <svg fill="none" preserveAspectRatio="none" viewBox="0 0 16 16" className="block size-full">
                      <path d="M1 8H15M15 8L8 1M15 8L8 15" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px]" />
        </div>
      </div>
    </div>
  );
}
type PaginationButtonWrapTextProps = {
  text: string;
};

function PaginationButtonWrapText({ text, children }: React.PropsWithChildren<PaginationButtonWrapTextProps>) {
  return (
    <div className="content-stretch flex flex-[1_0_0] items-center justify-end min-h-px min-w-px relative">
      <div className="relative shrink-0" data-name="Buttons/Button">
        <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
          <div className="content-stretch flex gap-[6px] items-center justify-center relative">
            <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#475467] text-[14px]">{text}</p>
            <div className="overflow-clip relative shrink-0 size-[20px]" data-name="arrow-right">
              <div className="absolute inset-[20.83%]" data-name="Icon">
                <div className="absolute inset-[-7.14%]">
                  <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
                    {children}
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
type ButtonWrapTextProps = {
  text: string;
};

function ButtonWrapText({ text }: ButtonWrapTextProps) {
  return (
    <div className="content-stretch flex flex-[1_0_0] items-center min-h-px min-w-px relative">
      <div className="relative shrink-0" data-name="Buttons/Button">
        <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
          <div className="content-stretch flex gap-[6px] items-center justify-center relative">
            <ArrowLeft />
            <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#475467] text-[14px]">{text}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
type PaginationNumbersProps = {
  additionalClassNames?: string;
};

function PaginationNumbers({ additionalClassNames = "" }: PaginationNumbersProps) {
  return (
    <div className="content-stretch flex gap-[2px] items-start relative shrink-0">
      <PaginationNumberBase className="bg-[#f9fafb] overflow-clip relative rounded-[20px] shrink-0 size-[40px]" shape="Circle" state="Hover/active" />
      <div className="overflow-clip relative rounded-[20px] shrink-0 size-[40px]" data-name="_Pagination number base">
        <ContentText text="1" additionalClassNames="rounded-[20px]" />
      </div>
      <div className="overflow-clip relative rounded-[20px] shrink-0 size-[40px]" data-name="_Pagination number base">
        <ContentText text="1" additionalClassNames="rounded-[20px]" />
      </div>
      <div className="overflow-clip relative rounded-[20px] shrink-0 size-[40px]" data-name="_Pagination number base">
        <ContentText text="1" additionalClassNames="rounded-[20px]" />
      </div>
      <div className="overflow-clip relative rounded-[20px] shrink-0 size-[40px]" data-name="_Pagination number base">
        <ContentText text="1" additionalClassNames="rounded-[20px]" />
      </div>
      <div className="overflow-clip relative rounded-[20px] shrink-0 size-[40px]" data-name="_Pagination number base">
        <ContentText text="1" additionalClassNames="rounded-[20px]" />
      </div>
      <div className="overflow-clip relative rounded-[20px] shrink-0 size-[40px]" data-name="_Pagination number base">
        <ContentText text="1" additionalClassNames="rounded-[20px]" />
      </div>
    </div>
  );
}

function ButtonWrap1() {
  return (
    <div className="content-stretch flex flex-[1_0_0] items-center min-h-px min-w-px relative">
      <div className="bg-white relative rounded-[8px] shrink-0" data-name="Buttons/Button">
        <PaginationText text="Button CTA" />
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)]" />
      </div>
    </div>
  );
}
type ButtonWrapProps = {
  additionalClassNames?: string;
};

function ButtonWrap({ children, additionalClassNames = "" }: React.PropsWithChildren<ButtonWrapProps>) {
  return (
    <div className="content-stretch flex flex-[1_0_0] items-center justify-end min-h-px min-w-px relative">
      <div className="bg-white relative rounded-[8px] shrink-0" data-name="Buttons/Button">
        <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
          <div className="content-stretch flex gap-[4px] items-center justify-center px-[12px] py-[8px] relative">
            <Text text="Button CTA" additionalClassNames="px-[2px] shrink-0" />
            <div className="overflow-clip relative shrink-0 size-[20px]" data-name="arrow-right">
              <div className="absolute inset-[20.83%]" data-name="Icon">
                <div className="absolute inset-[-7.14%]">
                  <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
                    {children}
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px]" />
      </div>
    </div>
  );
}
type ContentTextProps = {
  text: string;
  additionalClassNames?: string;
};

function ContentText({ text, additionalClassNames = "" }: ContentTextProps) {
  return (
    <div className={clsx("absolute content-stretch flex items-center justify-center left-0 p-[8px] size-[40px] top-0", additionalClassNames)}>
      <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#475467] text-[14px] text-center">{text}</p>
    </div>
  );
}
type PaginationNumberBaseTextProps = {
  text: string;
};

function PaginationNumberBaseText({ text }: PaginationNumberBaseTextProps) {
  return (
    <div className="overflow-clip relative rounded-[8px] shrink-0 size-[40px]">
      <ContentText text={text} additionalClassNames="rounded-[8px]" />
    </div>
  );
}
type PaginationPaginationNumbersProps = {
  text: string;
  text1: string;
  text2: string;
  text3: string;
  text4: string;
  text5: string;
};

function PaginationPaginationNumbers({ text, text1, text2, text3, text4, text5 }: PaginationPaginationNumbersProps) {
  return (
    <div className="content-stretch flex gap-[2px] items-start relative shrink-0">
      <PaginationNumberBase className="bg-[#f9fafb] overflow-clip relative rounded-[8px] shrink-0 size-[40px]" state="Hover/active" />
      <PaginationNumberBaseText text={text} />
      <PaginationNumberBaseText text={text1} />
      <PaginationNumberBaseText text={text2} />
      <PaginationNumberBaseText text={text3} />
      <PaginationNumberBaseText text={text4} />
      <PaginationNumberBaseText text={text5} />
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
      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#344054] text-[14px]">{text}</p>
    </div>
  );
}

function ArrowLeft() {
  return (
    <div className="overflow-clip relative shrink-0 size-[20px]">
      <div className="absolute inset-[20.83%]" data-name="Icon">
        <div className="absolute inset-[-7.14%]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
            <path d="M15 8H1M1 8L8 15M1 8L8 1" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          </svg>
        </div>
      </div>
    </div>
  );
}
type PaginationTextProps = {
  text: string;
};

function PaginationText({ text }: PaginationTextProps) {
  return (
    <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
      <div className="content-stretch flex gap-[4px] items-center justify-center px-[12px] py-[8px] relative">
        <ArrowLeft />
        <Text text={text} additionalClassNames="px-[2px] shrink-0" />
      </div>
    </div>
  );
}
type PaginationNumberBaseProps = {
  className?: string;
  shape?: "Circle" | "Square";
  state?: "Default" | "Hover/active" | "Focused";
};

function PaginationNumberBase({ className, shape = "Square", state = "Default" }: PaginationNumberBaseProps) {
  return (
    <div className={className || `overflow-clip relative size-[40px] ${shape === "Circle" && state === "Focused" ? "bg-[#f9fafb] rounded-[20px] shadow-[0px_0px_0px_4px_rgba(152,162,179,0.14)]" : shape === "Square" && state === "Focused" ? "bg-[#f9fafb] rounded-[8px] shadow-[0px_0px_0px_4px_rgba(152,162,179,0.14)]" : shape === "Circle" && state === "Hover/active" ? "bg-[#f9fafb] rounded-[20px]" : shape === "Square" && state === "Hover/active" ? "bg-[#f9fafb] rounded-[8px]" : shape === "Circle" && state === "Default" ? "rounded-[20px]" : "rounded-[8px]"}`}>
      <div className={`absolute content-stretch flex items-center justify-center left-0 p-[8px] size-[40px] top-0 ${shape === "Circle" && ["Default", "Hover/active", "Focused"].includes(state) ? "rounded-[20px]" : "rounded-[8px]"}`} data-name="Content">
        <p className={`font-["Figtree:Medium",sans-serif] font-medium leading-[20px] relative shrink-0 text-[14px] text-center ${state === "Hover/active" && ["Square", "Circle"].includes(shape) ? "text-[#182230]" : "text-[#475467]"}`}>1</p>
      </div>
    </div>
  );
}
type PaginationProps = {
  className?: string;
  breakpoint?: "Desktop" | "Mobile";
  shape?: "Square" | "Circle";
  type?: "Page default" | "Page minimal center aligned" | "Card default" | "Card minimal right aligned" | "Card minimal left aligned" | "Card button group right aligned" | "Card button group left aligned" | "Card button group center aligned" | "Card minimal center aligned";
};

function Pagination({ className, breakpoint = "Desktop", shape = "Square", type = "Page default" }: PaginationProps) {
  if (type === "Page minimal center aligned" && shape === "Square" && breakpoint === "Desktop") {
    return (
      <div className={className || "relative w-[1216px]"} data-name="Type=Page minimal center aligned, Shape=Square, Breakpoint=Desktop">
        <div aria-hidden="true" className="absolute border-[#eaecf0] border-solid border-t inset-[-1px_0_0_0] pointer-events-none" />
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex gap-[12px] items-center justify-center pt-[20px] relative w-full">
            <div className="content-stretch flex flex-[1_0_0] items-center min-h-px min-w-px relative" data-name="Button wrap">
              <div className="bg-white relative rounded-[8px] shrink-0" data-name="Buttons/Button">
                <PaginationText text="Button CTA" />
                <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px]" />
              </div>
            </div>
            <PaginationPaginationNumbers text="1" text1="1" text2="1" text3="1" text4="1" text5="1" />
            <ButtonWrap>
              <path d="M1 8H15M15 8L8 1M15 8L8 15" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </ButtonWrap>
          </div>
        </div>
      </div>
    );
  }
  if (type === "Page minimal center aligned" && shape === "Circle" && breakpoint === "Desktop") {
    return (
      <div className={className || "relative w-[1216px]"} data-name="Type=Page minimal center aligned, Shape=Circle, Breakpoint=Desktop">
        <div aria-hidden="true" className="absolute border-[#eaecf0] border-solid border-t inset-[-1px_0_0_0] pointer-events-none" />
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex gap-[12px] items-center justify-center pt-[20px] relative w-full">
            <ButtonWrap1 />
            <PaginationNumbers />
            <ButtonWrap>
              <path d="M1 8H15M15 8L8 1M15 8L8 15" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </ButtonWrap>
          </div>
        </div>
      </div>
    );
  }
  if (type === "Page default" && shape === "Circle" && breakpoint === "Desktop") {
    return (
      <div className={className || "relative w-[1216px]"} data-name="Type=Page default, Shape=Circle, Breakpoint=Desktop">
        <div aria-hidden="true" className="absolute border-[#eaecf0] border-solid border-t inset-[-1px_0_0_0] pointer-events-none" />
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex gap-[12px] items-center justify-center pt-[20px] relative w-full">
            <ButtonWrapText text="Button CTA" />
            <PaginationNumbers />
            <PaginationButtonWrapText text="Button CTA">
              <path d="M1 8H15M15 8L8 1M15 8L8 15" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </PaginationButtonWrapText>
          </div>
        </div>
      </div>
    );
  }
  if (type === "Page default" && shape === "Square" && breakpoint === "Mobile") {
    return (
      <div className={className || "relative w-[343px]"} data-name="Type=Page default, Shape=Square, Breakpoint=Mobile">
        <div aria-hidden="true" className="absolute border-[#eaecf0] border-solid border-t inset-[-1px_0_0_0] pointer-events-none" />
        <Wrapper text="1" text1="10" />
      </div>
    );
  }
  if (type === "Page minimal center aligned" && shape === "Square" && breakpoint === "Mobile") {
    return (
      <div className={className || "relative w-[343px]"} data-name="Type=Page minimal center aligned, Shape=Square, Breakpoint=Mobile">
        <div aria-hidden="true" className="absolute border-[#eaecf0] border-solid border-t inset-[-1px_0_0_0] pointer-events-none" />
        <Wrapper text="1" text1="10" />
      </div>
    );
  }
  if (type === "Page minimal center aligned" && shape === "Circle" && breakpoint === "Mobile") {
    return (
      <div className={className || "relative w-[343px]"} data-name="Type=Page minimal center aligned, Shape=Circle, Breakpoint=Mobile">
        <div aria-hidden="true" className="absolute border-[#eaecf0] border-solid border-t inset-[-1px_0_0_0] pointer-events-none" />
        <Wrapper text="1" text1="10" />
      </div>
    );
  }
  if (type === "Page default" && shape === "Circle" && breakpoint === "Mobile") {
    return (
      <div className={className || "relative w-[343px]"} data-name="Type=Page default, Shape=Circle, Breakpoint=Mobile">
        <div aria-hidden="true" className="absolute border-[#eaecf0] border-solid border-t inset-[-1px_0_0_0] pointer-events-none" />
        <Wrapper text="1" text1="10" />
      </div>
    );
  }
  if (type === "Card minimal right aligned" && shape === "Square" && breakpoint === "Desktop") {
    return (
      <div className={className || "relative w-[1216px]"} data-name="Type=Card minimal right aligned, Shape=Square, Breakpoint=Desktop">
        <div aria-hidden="true" className="absolute border-[#eaecf0] border-solid border-t inset-[-1px_0_0_0] pointer-events-none" />
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex gap-[12px] items-center justify-center pb-[16px] pt-[12px] px-[24px] relative w-full">
            <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#344054] text-[14px]">Page 1 of 10</p>
            <div className="content-stretch flex flex-[1_0_0] gap-[12px] items-center justify-end min-h-px min-w-px relative" data-name="Actions">
              <div className="bg-white relative rounded-[8px] shrink-0" data-name="Buttons/Button">
                <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                  <div className="content-stretch flex gap-[4px] items-center justify-center px-[12px] py-[8px] relative">
                    <Text text="Button CTA" additionalClassNames="px-[2px] shrink-0" />
                  </div>
                </div>
                <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)]" />
              </div>
              <div className="bg-white relative rounded-[8px] shrink-0" data-name="Buttons/Button">
                <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                  <div className="content-stretch flex gap-[4px] items-center justify-center px-[12px] py-[8px] relative">
                    <Text text="Button CTA" additionalClassNames="px-[2px] shrink-0" />
                  </div>
                </div>
                <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (type === "Card minimal left aligned" && shape === "Square" && breakpoint === "Desktop") {
    return (
      <div className={className || "relative w-[1216px]"} data-name="Type=Card minimal left aligned, Shape=Square, Breakpoint=Desktop">
        <div aria-hidden="true" className="absolute border-[#eaecf0] border-solid border-t inset-[-1px_0_0_0] pointer-events-none" />
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex gap-[12px] items-center justify-center pb-[16px] pt-[12px] px-[24px] relative w-full">
            <div className="content-stretch flex flex-[1_0_0] gap-[12px] items-center min-h-px min-w-px relative" data-name="Actions">
              <div className="bg-white relative rounded-[8px] shrink-0" data-name="Buttons/Button">
                <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                  <div className="content-stretch flex gap-[4px] items-center justify-center px-[12px] py-[8px] relative">
                    <Text text="Button CTA" additionalClassNames="px-[2px] shrink-0" />
                  </div>
                </div>
                <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px]" />
              </div>
              <div className="bg-white relative rounded-[8px] shrink-0" data-name="Buttons/Button">
                <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                  <div className="content-stretch flex gap-[4px] items-center justify-center px-[12px] py-[8px] relative">
                    <Text text="Button CTA" additionalClassNames="px-[2px] shrink-0" />
                  </div>
                </div>
                <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px]" />
              </div>
            </div>
            <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#344054] text-[14px]">Page 1 of 10</p>
          </div>
        </div>
      </div>
    );
  }
  if (type === "Card minimal center aligned" && shape === "Square" && breakpoint === "Desktop") {
    return (
      <div className={className || "relative w-[1216px]"} data-name="Type=Card minimal center aligned, Shape=Square, Breakpoint=Desktop">
        <div aria-hidden="true" className="absolute border-[#eaecf0] border-solid border-t inset-[-1px_0_0_0] pointer-events-none" />
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex gap-[12px] items-center justify-center pb-[16px] pt-[12px] px-[24px] relative w-full">
            <div className="content-stretch flex flex-[1_0_0] items-center min-h-px min-w-px relative" data-name="Button wrap">
              <div className="bg-white relative rounded-[8px] shrink-0" data-name="Buttons/Button">
                <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                  <div className="content-stretch flex gap-[4px] items-center justify-center px-[12px] py-[8px] relative">
                    <Text text="Button CTA" additionalClassNames="px-[2px] shrink-0" />
                  </div>
                </div>
                <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px]" />
              </div>
            </div>
            <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#344054] text-[14px]">Page 1 of 10</p>
            <div className="content-stretch flex flex-[1_0_0] items-center justify-end min-h-px min-w-px relative" data-name="Button wrap">
              <div className="bg-white relative rounded-[8px] shrink-0" data-name="Buttons/Button">
                <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                  <div className="content-stretch flex gap-[4px] items-center justify-center px-[12px] py-[8px] relative">
                    <Text text="Button CTA" additionalClassNames="px-[2px] shrink-0" />
                  </div>
                </div>
                <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (type === "Card minimal right aligned" && shape === "Square" && breakpoint === "Mobile") {
    return (
      <div className={className || "relative w-[375px]"} data-name="Type=Card minimal right aligned, Shape=Square, Breakpoint=Mobile">
        <div aria-hidden="true" className="absolute border-[#eaecf0] border-solid border-t inset-[-1px_0_0_0] pointer-events-none" />
        <div className="flex flex-row items-center size-full">
          <div className="content-stretch flex items-center justify-between px-[16px] py-[12px] relative w-full">
            <ButtonsButton />
            <p className="font-['Inter:Regular',sans-serif] font-normal leading-[0] not-italic relative shrink-0 text-[#344054] text-[0px] text-[14px]">
              <span className="leading-[20px]">{`Page `}</span>
              <span className="font-['Inter:Medium',sans-serif] font-medium leading-[20px]">1</span>
              <span className="leading-[20px]">{` of `}</span>
              <span className="font-['Inter:Medium',sans-serif] font-medium leading-[20px]">10</span>
            </p>
            <div className="bg-white relative rounded-[8px] shrink-0" data-name="Buttons/Button">
              <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                <div className="content-stretch flex items-center justify-center p-[8px] relative">
                  <div className="overflow-clip relative shrink-0 size-[20px]" data-name="arrow-right">
                    <div className="absolute inset-[20.83%]" data-name="Icon">
                      <div className="absolute inset-[-7.14%]">
                        <Helper />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px]" />
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (type === "Card minimal left aligned" && shape === "Square" && breakpoint === "Mobile") {
    return (
      <div className={className || "relative w-[375px]"} data-name="Type=Card minimal left aligned, Shape=Square, Breakpoint=Mobile">
        <div aria-hidden="true" className="absolute border-[#eaecf0] border-solid border-t inset-[-1px_0_0_0] pointer-events-none" />
        <div className="flex flex-row items-center size-full">
          <div className="content-stretch flex items-center justify-between px-[16px] py-[12px] relative w-full">
            <ButtonsButton />
            <p className="font-['Inter:Regular',sans-serif] font-normal leading-[0] not-italic relative shrink-0 text-[#344054] text-[0px] text-[14px]">
              <span className="leading-[20px]">{`Page `}</span>
              <span className="font-['Inter:Medium',sans-serif] font-medium leading-[20px]">1</span>
              <span className="leading-[20px]">{` of `}</span>
              <span className="font-['Inter:Medium',sans-serif] font-medium leading-[20px]">10</span>
            </p>
            <div className="bg-white relative rounded-[8px] shrink-0" data-name="Buttons/Button">
              <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                <div className="content-stretch flex items-center justify-center p-[8px] relative">
                  <div className="overflow-clip relative shrink-0 size-[20px]" data-name="arrow-right">
                    <div className="absolute inset-[20.83%]" data-name="Icon">
                      <div className="absolute inset-[-7.14%]">
                        <Helper />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px]" />
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (type === "Card minimal center aligned" && shape === "Square" && breakpoint === "Mobile") {
    return (
      <div className={className || "relative w-[375px]"} data-name="Type=Card minimal center aligned, Shape=Square, Breakpoint=Mobile">
        <div aria-hidden="true" className="absolute border-[#eaecf0] border-solid border-t inset-[-1px_0_0_0] pointer-events-none" />
        <div className="flex flex-row items-center size-full">
          <div className="content-stretch flex items-center justify-between px-[16px] py-[12px] relative w-full">
            <ButtonsButton />
            <p className="font-['Inter:Regular',sans-serif] font-normal leading-[0] not-italic relative shrink-0 text-[#344054] text-[0px] text-[14px]">
              <span className="leading-[20px]">{`Page `}</span>
              <span className="font-['Inter:Medium',sans-serif] font-medium leading-[20px]">1</span>
              <span className="leading-[20px]">{` of `}</span>
              <span className="font-['Inter:Medium',sans-serif] font-medium leading-[20px]">10</span>
            </p>
            <div className="bg-white relative rounded-[8px] shrink-0" data-name="Buttons/Button">
              <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                <div className="content-stretch flex items-center justify-center p-[8px] relative">
                  <div className="overflow-clip relative shrink-0 size-[20px]" data-name="arrow-right">
                    <div className="absolute inset-[20.83%]" data-name="Icon">
                      <div className="absolute inset-[-7.14%]">
                        <Helper />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px]" />
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (type === "Card default" && shape === "Square" && breakpoint === "Desktop") {
    return (
      <div className={className || "relative w-[1216px]"} data-name="Type=Card default, Shape=Square, Breakpoint=Desktop">
        <div aria-hidden="true" className="absolute border-[#eaecf0] border-solid border-t inset-[-1px_0_0_0] pointer-events-none" />
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex gap-[12px] items-center justify-center pb-[16px] pt-[12px] px-[24px] relative w-full">
            <ButtonWrap1 />
            <div className="content-stretch flex gap-[2px] items-start relative shrink-0" data-name="Pagination numbers">
              <div className="bg-[#f9fafb] overflow-clip relative rounded-[8px] shrink-0 size-[40px]" data-name="_Pagination number base">
                <div className="absolute content-stretch flex items-center justify-center left-0 p-[8px] rounded-[8px] size-[40px] top-0" data-name="Content">
                  <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#182230] text-[14px] text-center">1</p>
                </div>
              </div>
              <PaginationNumberBaseText text="1" />
              <PaginationNumberBaseText text="1" />
              <PaginationNumberBaseText text="1" />
              <PaginationNumberBaseText text="1" />
              <PaginationNumberBaseText text="1" />
              <PaginationNumberBaseText text="1" />
            </div>
            <div className="content-stretch flex flex-[1_0_0] items-center justify-end min-h-px min-w-px relative" data-name="Button wrap">
              <div className="bg-white relative rounded-[8px] shrink-0" data-name="Buttons/Button">
                <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                  <div className="content-stretch flex gap-[4px] items-center justify-center px-[12px] py-[8px] relative">
                    <Text text="Button CTA" additionalClassNames="px-[2px] shrink-0" />
                    <div className="overflow-clip relative shrink-0 size-[20px]" data-name="arrow-right">
                      <div className="absolute inset-[20.83%]" data-name="Icon">
                        <div className="absolute inset-[-7.14%]">
                          <Helper />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (type === "Card default" && shape === "Circle" && breakpoint === "Desktop") {
    return (
      <div className={className || "relative w-[1216px]"} data-name="Type=Card default, Shape=Circle, Breakpoint=Desktop">
        <div aria-hidden="true" className="absolute border-[#eaecf0] border-solid border-t inset-[-1px_0_0_0] pointer-events-none" />
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex gap-[12px] items-center justify-center pb-[16px] pt-[12px] px-[24px] relative w-full">
            <div className="content-stretch flex flex-[1_0_0] items-center min-h-px min-w-px relative" data-name="Button wrap">
              <div className="bg-white relative rounded-[8px] shrink-0" data-name="Buttons/Button">
                <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                  <div className="content-stretch flex gap-[4px] items-center justify-center px-[12px] py-[8px] relative">
                    <div className="overflow-clip relative shrink-0 size-[20px]" data-name="arrow-left">
                      <div className="absolute inset-[20.83%]" data-name="Icon">
                        <div className="absolute inset-[-7.14%]">
                          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 13.3333 13.3333">
                            <path d={svgPaths.p3ba8b580} id="Icon" stroke="var(--stroke-0, #344054)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                          </svg>
                        </div>
                      </div>
                    </div>
                    <Text text="Previous" additionalClassNames="px-[2px] shrink-0" />
                  </div>
                </div>
                <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px]" />
              </div>
            </div>
            <div className="content-stretch flex gap-[2px] items-start relative shrink-0" data-name="Pagination numbers">
              <div className="bg-[#f9fafb] overflow-clip relative rounded-[20px] shrink-0 size-[40px]" data-name="_Pagination number base">
                <div className="absolute content-stretch flex items-center justify-center left-0 p-[8px] rounded-[20px] size-[40px] top-0" data-name="Content">
                  <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#182230] text-[14px] text-center">1</p>
                </div>
              </div>
              <div className="overflow-clip relative rounded-[20px] shrink-0 size-[40px]" data-name="_Pagination number base">
                <ContentText text="2" additionalClassNames="rounded-[20px]" />
              </div>
              <div className="overflow-clip relative rounded-[20px] shrink-0 size-[40px]" data-name="_Pagination number base">
                <ContentText text="3" additionalClassNames="rounded-[20px]" />
              </div>
              <div className="overflow-clip relative rounded-[20px] shrink-0 size-[40px]" data-name="_Pagination number base">
                <ContentText text="..." additionalClassNames="rounded-[20px]" />
              </div>
              <div className="overflow-clip relative rounded-[20px] shrink-0 size-[40px]" data-name="_Pagination number base">
                <ContentText text="8" additionalClassNames="rounded-[20px]" />
              </div>
              <div className="overflow-clip relative rounded-[20px] shrink-0 size-[40px]" data-name="_Pagination number base">
                <ContentText text="9" additionalClassNames="rounded-[20px]" />
              </div>
              <div className="overflow-clip relative rounded-[20px] shrink-0 size-[40px]" data-name="_Pagination number base">
                <ContentText text="10" additionalClassNames="rounded-[20px]" />
              </div>
            </div>
            <div className="content-stretch flex flex-[1_0_0] items-center justify-end min-h-px min-w-px relative" data-name="Button wrap">
              <div className="bg-white relative rounded-[8px] shrink-0" data-name="Buttons/Button">
                <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                  <div className="content-stretch flex gap-[4px] items-center justify-center px-[12px] py-[8px] relative">
                    <Text text="Next" additionalClassNames="px-[2px] shrink-0" />
                    <div className="overflow-clip relative shrink-0 size-[20px]" data-name="arrow-right">
                      <div className="absolute inset-[20.83%]" data-name="Icon">
                        <div className="absolute inset-[-7.14%]">
                          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 13.3333 13.3333">
                            <path d={svgPaths.p19aed710} id="Icon" stroke="var(--stroke-0, #344054)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (type === "Card button group right aligned" && shape === "Square" && breakpoint === "Desktop") {
    return (
      <div className={className || "relative w-[1216px]"} data-name="Type=Card button group right aligned, Shape=Square, Breakpoint=Desktop">
        <div aria-hidden="true" className="absolute border-[#eaecf0] border-solid border-t inset-[-1px_0_0_0] pointer-events-none" />
        <div className="flex flex-col items-end justify-center size-full">
          <div className="content-stretch flex flex-col items-end justify-center pb-[16px] pt-[12px] px-[24px] relative w-full">
            <div className="relative rounded-[8px] shrink-0" data-name="Pagination button group">
              <div className="content-stretch flex isolate items-start overflow-clip relative rounded-[inherit]">
                <div className="bg-white min-h-[40px] relative shrink-0 z-[9]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] size-full">
                    <div className="content-stretch flex gap-[8px] items-center justify-center min-h-[inherit] px-[16px] py-[8px] relative">
                      <ArrowLeft />
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#344054] text-[14px]">Previous</p>
                    </div>
                  </div>
                </div>
                <div className="bg-[#f9fafb] min-h-[40px] min-w-[40px] relative shrink-0 z-[8]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <div className="content-stretch flex items-center justify-center min-h-[inherit] min-w-[inherit] p-[8px] relative">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#182230] text-[14px]">1</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[7]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[6]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[5]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[4]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[3]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[2]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] relative shrink-0 z-[1]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] size-full">
                    <div className="content-stretch flex gap-[8px] items-center justify-center min-h-[inherit] px-[16px] py-[8px] relative">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#344054] text-[14px]">Next</p>
                      <div className="overflow-clip relative shrink-0 size-[20px]" data-name="arrow-right">
                        <div className="absolute inset-[20.83%]" data-name="Icon">
                          <div className="absolute inset-[-7.14%]">
                            <Helper />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px] shadow-[0px_2px_4px_0px_rgba(112,120,143,0.16)]" />
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (type === "Card button group left aligned" && shape === "Square" && breakpoint === "Desktop") {
    return (
      <div className={className || "relative w-[1216px]"} data-name="Type=Card button group left aligned, Shape=Square, Breakpoint=Desktop">
        <div aria-hidden="true" className="absolute border-[#eaecf0] border-solid border-t inset-[-1px_0_0_0] pointer-events-none" />
        <div className="flex flex-col justify-center size-full">
          <div className="content-stretch flex flex-col items-start justify-center pb-[16px] pt-[12px] px-[24px] relative w-full">
            <div className="relative rounded-[8px] shrink-0" data-name="Pagination button group">
              <div className="content-stretch flex isolate items-start overflow-clip relative rounded-[inherit]">
                <div className="bg-white min-h-[40px] relative shrink-0 z-[9]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] size-full">
                    <div className="content-stretch flex gap-[8px] items-center justify-center min-h-[inherit] px-[16px] py-[8px] relative">
                      <ArrowLeft />
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#344054] text-[14px]">Previous</p>
                    </div>
                  </div>
                </div>
                <div className="bg-[#f9fafb] min-h-[40px] min-w-[40px] relative shrink-0 z-[8]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <div className="content-stretch flex items-center justify-center min-h-[inherit] min-w-[inherit] p-[8px] relative">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#182230] text-[14px]">1</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[7]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[6]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[5]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[4]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[3]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[2]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] relative shrink-0 z-[1]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] size-full">
                    <div className="content-stretch flex gap-[8px] items-center justify-center min-h-[inherit] px-[16px] py-[8px] relative">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#344054] text-[14px]">Next</p>
                      <div className="overflow-clip relative shrink-0 size-[20px]" data-name="arrow-right">
                        <div className="absolute inset-[20.83%]" data-name="Icon">
                          <div className="absolute inset-[-7.14%]">
                            <Helper />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px] shadow-[0px_2px_4px_0px_rgba(112,120,143,0.16)]" />
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (type === "Card button group center aligned" && shape === "Square" && breakpoint === "Desktop") {
    return (
      <div className={className || "relative w-[1216px]"} data-name="Type=Card button group center aligned, Shape=Square, Breakpoint=Desktop">
        <div aria-hidden="true" className="absolute border-[#eaecf0] border-solid border-t inset-[-1px_0_0_0] pointer-events-none" />
        <div className="flex flex-col items-center justify-center size-full">
          <div className="content-stretch flex flex-col items-center justify-center pb-[16px] pt-[12px] px-[24px] relative w-full">
            <div className="relative rounded-[8px] shrink-0" data-name="Pagination button group">
              <div className="content-stretch flex isolate items-start overflow-clip relative rounded-[inherit]">
                <div className="bg-white min-h-[40px] relative shrink-0 z-[9]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] size-full">
                    <div className="content-stretch flex gap-[8px] items-center justify-center min-h-[inherit] px-[16px] py-[8px] relative">
                      <ArrowLeft />
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#344054] text-[14px]">Previous</p>
                    </div>
                  </div>
                </div>
                <div className="bg-[#f9fafb] min-h-[40px] min-w-[40px] relative shrink-0 z-[8]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <div className="content-stretch flex items-center justify-center min-h-[inherit] min-w-[inherit] p-[8px] relative">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#182230] text-[14px]">1</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[7]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[6]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[5]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[4]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[3]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[2]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] relative shrink-0 z-[1]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] size-full">
                    <div className="content-stretch flex gap-[8px] items-center justify-center min-h-[inherit] px-[16px] py-[8px] relative">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#344054] text-[14px]">Next</p>
                      <div className="overflow-clip relative shrink-0 size-[20px]" data-name="arrow-right">
                        <div className="absolute inset-[20.83%]" data-name="Icon">
                          <div className="absolute inset-[-7.14%]">
                            <Helper />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px] shadow-[0px_2px_4px_0px_rgba(112,120,143,0.16)]" />
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (type === "Card default" && shape === "Square" && breakpoint === "Mobile") {
    return (
      <div className={className || "relative w-[375px]"} data-name="Type=Card default, Shape=Square, Breakpoint=Mobile">
        <div aria-hidden="true" className="absolute border-[#eaecf0] border-solid border-t inset-[-1px_0_0_0] pointer-events-none" />
        <div className="flex flex-row items-center size-full">
          <div className="content-stretch flex items-center justify-between px-[16px] py-[12px] relative w-full">
            <ButtonsButton />
            <p className="font-['Inter:Regular',sans-serif] font-normal leading-[0] not-italic relative shrink-0 text-[#344054] text-[0px] text-[14px]">
              <span className="leading-[20px]">{`Page `}</span>
              <span className="font-['Inter:Medium',sans-serif] font-medium leading-[20px]">1</span>
              <span className="leading-[20px]">{` of `}</span>
              <span className="font-['Inter:Medium',sans-serif] font-medium leading-[20px]">10</span>
            </p>
            <div className="bg-white relative rounded-[8px] shrink-0" data-name="Buttons/Button">
              <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                <div className="content-stretch flex items-center justify-center p-[8px] relative">
                  <div className="overflow-clip relative shrink-0 size-[20px]" data-name="arrow-right">
                    <div className="absolute inset-[20.83%]" data-name="Icon">
                      <div className="absolute inset-[-7.14%]">
                        <Helper />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px]" />
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (type === "Card default" && shape === "Circle" && breakpoint === "Mobile") {
    return (
      <div className={className || "relative w-[375px]"} data-name="Type=Card default, Shape=Circle, Breakpoint=Mobile">
        <div aria-hidden="true" className="absolute border-[#eaecf0] border-solid border-t inset-[-1px_0_0_0] pointer-events-none" />
        <div className="flex flex-row items-center size-full">
          <div className="content-stretch flex items-center justify-between px-[16px] py-[12px] relative w-full">
            <ButtonsButton />
            <p className="font-['Inter:Regular',sans-serif] font-normal leading-[0] not-italic relative shrink-0 text-[#344054] text-[0px] text-[14px]">
              <span className="leading-[20px]">{`Page `}</span>
              <span className="font-['Inter:Medium',sans-serif] font-medium leading-[20px]">1</span>
              <span className="leading-[20px]">{` of `}</span>
              <span className="font-['Inter:Medium',sans-serif] font-medium leading-[20px]">10</span>
            </p>
            <div className="bg-white relative rounded-[8px] shrink-0" data-name="Buttons/Button">
              <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                <div className="content-stretch flex items-center justify-center p-[8px] relative">
                  <div className="overflow-clip relative shrink-0 size-[20px]" data-name="arrow-right">
                    <div className="absolute inset-[20.83%]" data-name="Icon">
                      <div className="absolute inset-[-7.14%]">
                        <Helper />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px]" />
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (type === "Card button group right aligned" && shape === "Square" && breakpoint === "Mobile") {
    return (
      <div className={className || "relative w-[375px]"} data-name="Type=Card button group right aligned, Shape=Square, Breakpoint=Mobile">
        <div aria-hidden="true" className="absolute border-[#eaecf0] border-solid border-t inset-[-1px_0_0_0] pointer-events-none" />
        <div className="flex flex-col items-end justify-center size-full">
          <div className="content-stretch flex flex-col items-end justify-center px-[16px] py-[12px] relative w-full">
            <div className="relative rounded-[8px] shrink-0" data-name="Pagination button group">
              <div className="content-stretch flex isolate items-start overflow-clip relative rounded-[inherit]">
                <div className="bg-white min-h-[40px] relative shrink-0 w-[40px] z-[7]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] size-full">
                    <div className="content-stretch flex items-center justify-center min-h-[inherit] px-[10px] py-[8px] relative w-full">
                      <ArrowLeft />
                    </div>
                  </div>
                </div>
                <div className="bg-[#f9fafb] min-h-[40px] min-w-[40px] relative shrink-0 z-[6]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <div className="content-stretch flex items-center justify-center min-h-[inherit] min-w-[inherit] p-[8px] relative">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#182230] text-[14px]">1</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[5]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[4]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[3]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[2]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] relative shrink-0 w-[40px] z-[1]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] size-full">
                    <div className="content-stretch flex items-center justify-center min-h-[inherit] px-[10px] py-[8px] relative w-full">
                      <div className="overflow-clip relative shrink-0 size-[20px]" data-name="arrow-right">
                        <div className="absolute inset-[20.83%]" data-name="Icon">
                          <div className="absolute inset-[-7.14%]">
                            <Helper />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px] shadow-[0px_2px_4px_0px_rgba(112,120,143,0.16)]" />
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (type === "Card button group left aligned" && shape === "Square" && breakpoint === "Mobile") {
    return (
      <div className={className || "relative w-[375px]"} data-name="Type=Card button group left aligned, Shape=Square, Breakpoint=Mobile">
        <div aria-hidden="true" className="absolute border-[#eaecf0] border-solid border-t inset-[-1px_0_0_0] pointer-events-none" />
        <div className="flex flex-col justify-center size-full">
          <div className="content-stretch flex flex-col items-start justify-center px-[16px] py-[12px] relative w-full">
            <div className="relative rounded-[8px] shrink-0" data-name="Pagination button group">
              <div className="content-stretch flex isolate items-start overflow-clip relative rounded-[inherit]">
                <div className="bg-white min-h-[40px] relative shrink-0 w-[40px] z-[7]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] size-full">
                    <div className="content-stretch flex items-center justify-center min-h-[inherit] px-[10px] py-[8px] relative w-full">
                      <ArrowLeft />
                    </div>
                  </div>
                </div>
                <div className="bg-[#f9fafb] min-h-[40px] min-w-[40px] relative shrink-0 z-[6]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <div className="content-stretch flex items-center justify-center min-h-[inherit] min-w-[inherit] p-[8px] relative">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#182230] text-[14px]">1</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[5]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[4]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[3]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[2]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] relative shrink-0 w-[40px] z-[1]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] size-full">
                    <div className="content-stretch flex items-center justify-center min-h-[inherit] px-[10px] py-[8px] relative w-full">
                      <div className="overflow-clip relative shrink-0 size-[20px]" data-name="arrow-right">
                        <div className="absolute inset-[20.83%]" data-name="Icon">
                          <div className="absolute inset-[-7.14%]">
                            <Helper />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px] shadow-[0px_2px_4px_0px_rgba(112,120,143,0.16)]" />
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (type === "Card button group center aligned" && shape === "Square" && breakpoint === "Mobile") {
    return (
      <div className={className || "relative w-[375px]"} data-name="Type=Card button group center aligned, Shape=Square, Breakpoint=Mobile">
        <div aria-hidden="true" className="absolute border-[#eaecf0] border-solid border-t inset-[-1px_0_0_0] pointer-events-none" />
        <div className="flex flex-col items-center justify-center size-full">
          <div className="content-stretch flex flex-col items-center justify-center px-[16px] py-[12px] relative w-full">
            <div className="relative rounded-[8px] shrink-0" data-name="Pagination button group">
              <div className="content-stretch flex isolate items-start overflow-clip relative rounded-[inherit]">
                <div className="bg-white min-h-[40px] relative shrink-0 w-[40px] z-[7]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] size-full">
                    <div className="content-stretch flex items-center justify-center min-h-[inherit] px-[10px] py-[8px] relative w-full">
                      <ArrowLeft />
                    </div>
                  </div>
                </div>
                <div className="bg-[#f9fafb] min-h-[40px] min-w-[40px] relative shrink-0 z-[6]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <div className="content-stretch flex items-center justify-center min-h-[inherit] min-w-[inherit] p-[8px] relative">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#182230] text-[14px]">1</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[5]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[4]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[3]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] min-w-[40px] relative shrink-0 z-[2]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] min-w-[inherit] size-full">
                    <Text text="1" additionalClassNames="min-h-[inherit] min-w-[inherit] p-[8px]" />
                  </div>
                </div>
                <div className="bg-white min-h-[40px] relative shrink-0 w-[40px] z-[1]" data-name="_Pagination button group base">
                  <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                  <div className="flex flex-row items-center justify-center min-h-[inherit] size-full">
                    <div className="content-stretch flex items-center justify-center min-h-[inherit] px-[10px] py-[8px] relative w-full">
                      <div className="overflow-clip relative shrink-0 size-[20px]" data-name="arrow-right">
                        <div className="absolute inset-[20.83%]" data-name="Icon">
                          <div className="absolute inset-[-7.14%]">
                            <Helper />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px] shadow-[0px_2px_4px_0px_rgba(112,120,143,0.16)]" />
            </div>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className={className || "relative w-[1216px]"} data-name="Type=Page default, Shape=Square, Breakpoint=Desktop">
      <div aria-hidden="true" className="absolute border-[#eaecf0] border-solid border-t inset-[-1px_0_0_0] pointer-events-none" />
      <div className="flex flex-row items-center justify-center size-full">
        <div className="content-stretch flex gap-[12px] items-center justify-center pt-[20px] relative w-full">
          <ButtonWrapText text="Button CTA" />
          <PaginationPaginationNumbers text="1" text1="1" text2="1" text3="1" text4="1" text5="1" />
          <PaginationButtonWrapText text="Button CTA">
            <path d="M1 8H15M15 8L8 1M15 8L8 15" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          </PaginationButtonWrapText>
        </div>
      </div>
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
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <div className="absolute inset-[12.5%] overflow-clip" data-name="check">
            <div className="absolute bottom-[29.17%] left-[16.67%] right-[16.67%] top-1/4" data-name="Icon">
              <div className="absolute inset-[-9.09%_-6.25%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18 13">
                  <path d="M17 1L6 12L1 7" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[4px]" />
      </div>
    );
  }
  if (checked && indeterminate && size === "sm" && type === "Checkbox" && state === "Default") {
    return (
      <div className={className || "bg-[#7839ee] relative rounded-[4px] size-[16px]"} data-name="Checked=True, Indeterminate=True, Size=sm, Type=Checkbox, State=Default">
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <div className="absolute inset-[12.5%] overflow-clip" data-name="minus">
            <div className="absolute bottom-1/2 left-[20.83%] right-[20.83%] top-1/2" data-name="Icon">
              <div className="absolute inset-[-1px_-7.14%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 2">
                  <path d="M1 1H15" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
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
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <div className="absolute inset-[12.5%] overflow-clip" data-name="check">
            <div className="absolute bottom-[29.17%] left-[16.67%] right-[16.67%] top-1/4" data-name="Icon">
              <div className="absolute inset-[-9.09%_-6.25%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18 13">
                  <path d="M17 1L6 12L1 7" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[4px]" />
      </div>
    );
  }
  if (checked && indeterminate && size === "sm" && type === "Checkbox" && state === "Disabled") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[4px] size-[16px]"} data-name="Checked=True, Indeterminate=True, Size=sm, Type=Checkbox, State=Disabled">
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <div className="absolute inset-[12.5%] overflow-clip" data-name="minus">
            <div className="absolute bottom-1/2 left-[20.83%] right-[20.83%] top-1/2" data-name="Icon">
              <div className="absolute inset-[-1px_-7.14%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 2">
                  <path d="M1 1H15" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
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
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <div className="absolute inset-[12.5%] overflow-clip" data-name="check">
            <div className="absolute bottom-[29.17%] left-[16.67%] right-[16.67%] top-1/4" data-name="Icon">
              <div className="absolute inset-[-9.09%_-6.25%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18 13">
                  <path d="M17 1L6 12L1 7" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[4px] shadow-[0px_0px_0px_4px_rgba(158,119,237,0.24)]" />
      </div>
    );
  }
  if (checked && indeterminate && size === "sm" && type === "Checkbox" && state === "Focused") {
    return (
      <div className={className || "bg-[#7839ee] relative rounded-[4px] size-[16px]"} data-name="Checked=True, Indeterminate=True, Size=sm, Type=Checkbox, State=Focused">
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <div className="absolute inset-[12.5%] overflow-clip" data-name="minus">
            <div className="absolute bottom-1/2 left-[20.83%] right-[20.83%] top-1/2" data-name="Icon">
              <div className="absolute inset-[-1px_-7.14%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 2">
                  <path d="M1 1H15" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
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
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <div className="absolute inset-[12.5%] overflow-clip" data-name="check">
            <div className="absolute bottom-[29.17%] left-[16.67%] right-[16.67%] top-1/4" data-name="Icon">
              <div className="absolute inset-[-9.09%_-6.25%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18 13">
                  <path d="M17 1L6 12L1 7" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[4px]" />
      </button>
    );
  }
  if (checked && indeterminate && size === "sm" && type === "Checkbox" && state === "Hover") {
    return (
      <div className={className || "bg-[#7839ee] relative rounded-[4px] size-[16px]"} data-name="Checked=True, Indeterminate=True, Size=sm, Type=Checkbox, State=Hover">
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <div className="absolute inset-[12.5%] overflow-clip" data-name="minus">
            <div className="absolute bottom-1/2 left-[20.83%] right-[20.83%] top-1/2" data-name="Icon">
              <div className="absolute inset-[-1px_-7.14%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 2">
                  <path d="M1 1H15" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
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
          <div className="absolute inset-[15%] overflow-clip" data-name="check">
            <div className="absolute bottom-[29.17%] left-[16.67%] right-[16.67%] top-1/4" data-name="Icon">
              <div className="absolute inset-[-9.09%_-6.25%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18 13">
                  <path d="M17 1L6 12L1 7" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[6px]" />
      </div>
    );
  }
  if (checked && indeterminate && size === "md" && type === "Checkbox" && state === "Default") {
    return (
      <div className={className || "bg-[#7839ee] relative rounded-[6px] size-[20px]"} data-name="Checked=True, Indeterminate=True, Size=md, Type=Checkbox, State=Default">
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <div className="absolute inset-[15%] overflow-clip" data-name="minus">
            <div className="absolute bottom-1/2 left-[20.83%] right-[20.83%] top-1/2" data-name="Icon">
              <div className="absolute inset-[-1px_-7.14%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 2">
                  <path d="M1 1H15" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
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
          <div className="absolute inset-[10%] overflow-clip" data-name="check">
            <div className="absolute bottom-[29.17%] left-[16.67%] right-[16.67%] top-1/4" data-name="Icon">
              <div className="absolute inset-[-9.09%_-6.25%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18 13">
                  <path d="M17 1L6 12L1 7" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[6px]" />
      </div>
    );
  }
  if (checked && indeterminate && size === "md" && type === "Checkbox" && state === "Disabled") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[6px] size-[20px]"} data-name="Checked=True, Indeterminate=True, Size=md, Type=Checkbox, State=Disabled">
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <div className="absolute inset-[10%] overflow-clip" data-name="minus">
            <div className="absolute bottom-1/2 left-[20.83%] right-[20.83%] top-1/2" data-name="Icon">
              <div className="absolute inset-[-1px_-7.14%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 2">
                  <path d="M1 1H15" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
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
          <div className="absolute inset-[15%] overflow-clip" data-name="check">
            <div className="absolute bottom-[29.17%] left-[16.67%] right-[16.67%] top-1/4" data-name="Icon">
              <div className="absolute inset-[-9.09%_-6.25%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18 13">
                  <path d="M17 1L6 12L1 7" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[6px] shadow-[0px_0px_0px_4px_rgba(158,119,237,0.24)]" />
      </div>
    );
  }
  if (checked && indeterminate && size === "md" && type === "Checkbox" && state === "Focused") {
    return (
      <div className={className || "bg-[#7839ee] relative rounded-[6px] size-[20px]"} data-name="Checked=True, Indeterminate=True, Size=md, Type=Checkbox, State=Focused">
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <div className="absolute inset-[15%] overflow-clip" data-name="minus">
            <div className="absolute bottom-1/2 left-[20.83%] right-[20.83%] top-1/2" data-name="Icon">
              <div className="absolute inset-[-1px_-7.14%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 2">
                  <path d="M1 1H15" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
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
          <div className="absolute inset-[15%] overflow-clip" data-name="check">
            <div className="absolute bottom-[29.17%] left-[16.67%] right-[16.67%] top-1/4" data-name="Icon">
              <div className="absolute inset-[-9.09%_-6.25%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18 13">
                  <path d="M17 1L6 12L1 7" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[6px]" />
      </button>
    );
  }
  if (checked && indeterminate && size === "md" && type === "Checkbox" && state === "Hover") {
    return (
      <div className={className || "bg-[#7839ee] relative rounded-[6px] size-[20px]"} data-name="Checked=True, Indeterminate=True, Size=md, Type=Checkbox, State=Hover">
        <div className="overflow-clip relative rounded-[inherit] size-full">
          <div className="absolute inset-[15%] overflow-clip" data-name="minus">
            <div className="absolute bottom-1/2 left-[20.83%] right-[20.83%] top-1/2" data-name="Icon">
              <div className="absolute inset-[-1px_-7.14%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 2">
                  <path d="M1 1H15" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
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
type CheckboxProps = {
  className?: string;
  checked?: boolean;
  indeterminate?: boolean;
  size?: "sm" | "md";
  state?: "Default" | "Hover" | "Focused" | "Disabled";
  supportingText?: boolean;
  text?: boolean;
  type?: "Checkbox" | "Radio";
};

function Checkbox({ className, checked = false, indeterminate = false, size = "sm", state = "Default", supportingText = true, text = false, type = "Checkbox" }: CheckboxProps) {
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && text && state === "Focused") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, Text=True, State=Focused">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase checked className="bg-[#7839ee] relative rounded-[4px] shrink-0 size-[16px]" state="Focused" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col items-start leading-[20px] min-h-px min-w-px relative text-[14px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && text && state === "Focused") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, Text=True, State=Focused">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase checked className="bg-[#7839ee] relative rounded-[8px] shrink-0 size-[16px]" state="Focused" type="Radio" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col items-start leading-[20px] min-h-px min-w-px relative text-[14px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && text && state === "Focused") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, Text=True, State=Focused">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase checked className="bg-[#7839ee] relative rounded-[6px] shrink-0 size-[20px]" size="md" state="Focused" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start leading-[24px] min-h-px min-w-px relative text-[16px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && text && state === "Focused") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, Text=True, State=Focused">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase checked className="bg-[#7839ee] relative rounded-[10px] shrink-0 size-[20px]" size="md" state="Focused" type="Radio" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start leading-[24px] min-h-px min-w-px relative text-[16px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && text && state === "Disabled") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, Text=True, State=Disabled">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase checked className="bg-[#f9fafb] relative rounded-[4px] shrink-0 size-[16px]" state="Disabled" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col items-start leading-[20px] min-h-px min-w-px relative text-[14px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && text && state === "Disabled") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, Text=True, State=Disabled">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase checked className="bg-[#f9fafb] relative rounded-[8px] shrink-0 size-[16px]" state="Disabled" type="Radio" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col items-start leading-[20px] min-h-px min-w-px relative text-[14px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && text && state === "Disabled") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, Text=True, State=Disabled">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase checked className="bg-[#f9fafb] relative rounded-[6px] shrink-0 size-[20px]" size="md" state="Disabled" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start leading-[24px] min-h-px min-w-px relative text-[16px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && text && state === "Disabled") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, Text=True, State=Disabled">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase checked className="bg-[#f9fafb] relative rounded-[10px] shrink-0 size-[20px]" size="md" state="Disabled" type="Radio" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start leading-[24px] min-h-px min-w-px relative text-[16px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && text && state === "Hover") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, Text=True, State=Hover">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase checked className="bg-[#7839ee] cursor-pointer relative rounded-[4px] shrink-0 size-[16px]" state="Hover" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col items-start leading-[20px] min-h-px min-w-px relative text-[14px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && text && state === "Hover") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, Text=True, State=Hover">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase checked className="bg-[#7839ee] cursor-pointer relative rounded-[8px] shrink-0 size-[16px]" state="Hover" type="Radio" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col items-start leading-[20px] min-h-px min-w-px relative text-[14px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && text && state === "Hover") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, Text=True, State=Hover">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase checked className="bg-[#7839ee] cursor-pointer relative rounded-[6px] shrink-0 size-[20px]" size="md" state="Hover" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start leading-[24px] min-h-px min-w-px relative text-[16px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && text && state === "Hover") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, Text=True, State=Hover">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase checked className="bg-[#7839ee] cursor-pointer relative rounded-[10px] shrink-0 size-[20px]" size="md" state="Hover" type="Radio" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start leading-[24px] min-h-px min-w-px relative text-[16px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && text && state === "Default") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, Text=True, State=Default">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase checked className="bg-[#7839ee] relative rounded-[4px] shrink-0 size-[16px]" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col items-start leading-[20px] min-h-px min-w-px relative text-[14px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && text && state === "Default") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, Text=True, State=Default">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase checked className="bg-[#7839ee] relative rounded-[8px] shrink-0 size-[16px]" type="Radio" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col items-start leading-[20px] min-h-px min-w-px relative text-[14px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && text && state === "Default") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, Text=True, State=Default">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase checked className="bg-[#7839ee] relative rounded-[6px] shrink-0 size-[20px]" size="md" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start leading-[24px] min-h-px min-w-px relative text-[16px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && text && state === "Default") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, Text=True, State=Default">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase checked className="bg-[#7839ee] relative rounded-[10px] shrink-0 size-[20px]" size="md" type="Radio" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start leading-[24px] min-h-px min-w-px relative text-[16px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Checkbox" && text && state === "Focused") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, Text=True, State=Focused">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase className="bg-white relative rounded-[4px] shrink-0 size-[16px]" state="Focused" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col items-start leading-[20px] min-h-px min-w-px relative text-[14px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && text && state === "Focused") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, Text=True, State=Focused">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase className="bg-white relative rounded-[8px] shrink-0 size-[16px]" state="Focused" type="Radio" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col items-start leading-[20px] min-h-px min-w-px relative text-[14px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && text && state === "Focused") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, Text=True, State=Focused">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase className="bg-white relative rounded-[6px] shrink-0 size-[20px]" size="md" state="Focused" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start leading-[24px] min-h-px min-w-px relative text-[16px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && text && state === "Focused") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, Text=True, State=Focused">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase className="bg-white relative rounded-[10px] shrink-0 size-[20px]" size="md" state="Focused" type="Radio" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start leading-[24px] min-h-px min-w-px relative text-[16px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Checkbox" && text && state === "Disabled") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, Text=True, State=Disabled">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase className="bg-[#f9fafb] relative rounded-[4px] shrink-0 size-[16px]" state="Disabled" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col items-start leading-[20px] min-h-px min-w-px relative text-[14px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && text && state === "Disabled") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, Text=True, State=Disabled">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase className="bg-[#f9fafb] relative rounded-[8px] shrink-0 size-[16px]" state="Disabled" type="Radio" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col items-start leading-[20px] min-h-px min-w-px relative text-[14px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && text && state === "Disabled") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, Text=True, State=Disabled">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase className="bg-[#f9fafb] relative rounded-[6px] shrink-0 size-[20px]" size="md" state="Disabled" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start leading-[24px] min-h-px min-w-px relative text-[16px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && text && state === "Disabled") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, Text=True, State=Disabled">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase className="bg-[#f9fafb] relative rounded-[10px] shrink-0 size-[20px]" size="md" state="Disabled" type="Radio" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start leading-[24px] min-h-px min-w-px relative text-[16px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Checkbox" && text && state === "Hover") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, Text=True, State=Hover">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase className="block cursor-pointer relative rounded-[4px] shrink-0 size-[16px]" state="Hover" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col items-start leading-[20px] min-h-px min-w-px relative text-[14px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && text && state === "Hover") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, Text=True, State=Hover">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase className="block cursor-pointer relative rounded-[8px] shrink-0 size-[16px]" state="Hover" type="Radio" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col items-start leading-[20px] min-h-px min-w-px relative text-[14px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && text && state === "Hover") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, Text=True, State=Hover">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase className="block cursor-pointer relative rounded-[6px] shrink-0 size-[20px]" size="md" state="Hover" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start leading-[24px] min-h-px min-w-px relative text-[16px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && text && state === "Hover") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, Text=True, State=Hover">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase className="block cursor-pointer relative rounded-[10px] shrink-0 size-[20px]" size="md" state="Hover" type="Radio" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start leading-[24px] min-h-px min-w-px relative text-[16px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Checkbox" && text && state === "Default") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, Text=True, State=Default">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase className="relative rounded-[4px] shrink-0 size-[16px]" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col items-start leading-[20px] min-h-px min-w-px relative text-[14px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && text && state === "Default") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, Text=True, State=Default">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase className="relative rounded-[8px] shrink-0 size-[16px]" type="Radio" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col items-start leading-[20px] min-h-px min-w-px relative text-[14px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && text && state === "Default") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, Text=True, State=Default">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase className="relative rounded-[6px] shrink-0 size-[20px]" size="md" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start leading-[24px] min-h-px min-w-px relative text-[16px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && text && state === "Default") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, Text=True, State=Default">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
            <CheckboxBase className="relative rounded-[10px] shrink-0 size-[20px]" size="md" type="Radio" />
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start leading-[24px] min-h-px min-w-px relative text-[16px] whitespace-pre-wrap" data-name="Text and supporting text">
            <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">Remember me</p>
            {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase checked className="bg-[#7839ee] relative rounded-[4px] shrink-0 size-[16px]" state="Focused" />
          </div>
        </div>
      </div>
    );
  }
  if (checked && indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=True, Size=sm, Type=Checkbox, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase checked className="bg-[#7839ee] relative rounded-[4px] shrink-0 size-[16px]" indeterminate state="Focused" />
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase checked className="bg-[#7839ee] relative rounded-[8px] shrink-0 size-[16px]" state="Focused" type="Radio" />
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase checked className="bg-[#7839ee] relative rounded-[6px] shrink-0 size-[20px]" size="md" state="Focused" />
          </div>
        </div>
      </div>
    );
  }
  if (checked && indeterminate && size === "md" && type === "Checkbox" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=True, Size=md, Type=Checkbox, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase checked className="bg-[#7839ee] relative rounded-[6px] shrink-0 size-[20px]" indeterminate size="md" state="Focused" />
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase checked className="bg-[#7839ee] relative rounded-[10px] shrink-0 size-[20px]" size="md" state="Focused" type="Radio" />
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase checked className="bg-[#f9fafb] relative rounded-[4px] shrink-0 size-[16px]" state="Disabled" />
          </div>
        </div>
      </div>
    );
  }
  if (checked && indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=True, Size=sm, Type=Checkbox, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase checked className="bg-[#f9fafb] relative rounded-[4px] shrink-0 size-[16px]" indeterminate state="Disabled" />
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase checked className="bg-[#f9fafb] relative rounded-[8px] shrink-0 size-[16px]" state="Disabled" type="Radio" />
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase checked className="bg-[#f9fafb] relative rounded-[6px] shrink-0 size-[20px]" size="md" state="Disabled" />
          </div>
        </div>
      </div>
    );
  }
  if (checked && indeterminate && size === "md" && type === "Checkbox" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=True, Size=md, Type=Checkbox, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase checked className="bg-[#f9fafb] relative rounded-[6px] shrink-0 size-[20px]" indeterminate size="md" state="Disabled" />
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase checked className="bg-[#f9fafb] relative rounded-[10px] shrink-0 size-[20px]" size="md" state="Disabled" type="Radio" />
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase checked className="bg-[#7839ee] cursor-pointer relative rounded-[4px] shrink-0 size-[16px]" state="Hover" />
          </div>
        </div>
      </div>
    );
  }
  if (checked && indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=True, Size=sm, Type=Checkbox, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase checked className="bg-[#7839ee] relative rounded-[4px] shrink-0 size-[16px]" indeterminate state="Hover" />
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase checked className="bg-[#7839ee] cursor-pointer relative rounded-[8px] shrink-0 size-[16px]" state="Hover" type="Radio" />
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase checked className="bg-[#7839ee] cursor-pointer relative rounded-[6px] shrink-0 size-[20px]" size="md" state="Hover" />
          </div>
        </div>
      </div>
    );
  }
  if (checked && indeterminate && size === "md" && type === "Checkbox" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=True, Size=md, Type=Checkbox, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase checked className="bg-[#7839ee] relative rounded-[6px] shrink-0 size-[20px]" indeterminate size="md" state="Hover" />
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase checked className="bg-[#7839ee] cursor-pointer relative rounded-[10px] shrink-0 size-[20px]" size="md" state="Hover" type="Radio" />
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, Text=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase checked className="bg-[#7839ee] relative rounded-[4px] shrink-0 size-[16px]" />
          </div>
        </div>
      </div>
    );
  }
  if (checked && indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=True, Size=sm, Type=Checkbox, Text=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase checked className="bg-[#7839ee] relative rounded-[4px] shrink-0 size-[16px]" indeterminate />
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, Text=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase checked className="bg-[#7839ee] relative rounded-[8px] shrink-0 size-[16px]" type="Radio" />
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, Text=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase checked className="bg-[#7839ee] relative rounded-[6px] shrink-0 size-[20px]" size="md" />
          </div>
        </div>
      </div>
    );
  }
  if (checked && indeterminate && size === "md" && type === "Checkbox" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=True, Size=md, Type=Checkbox, Text=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase checked className="bg-[#7839ee] relative rounded-[6px] shrink-0 size-[20px]" indeterminate size="md" />
          </div>
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, Text=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase checked className="bg-[#7839ee] relative rounded-[10px] shrink-0 size-[20px]" size="md" type="Radio" />
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase className="block cursor-pointer relative rounded-[4px] shrink-0 size-[16px]" state="Hover" />
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase className="block cursor-pointer relative rounded-[8px] shrink-0 size-[16px]" state="Hover" type="Radio" />
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase className="block cursor-pointer relative rounded-[6px] shrink-0 size-[20px]" size="md" state="Hover" />
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase className="block cursor-pointer relative rounded-[10px] shrink-0 size-[20px]" size="md" state="Hover" type="Radio" />
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase className="bg-white relative rounded-[4px] shrink-0 size-[16px]" state="Focused" />
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase className="bg-white relative rounded-[8px] shrink-0 size-[16px]" state="Focused" type="Radio" />
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase className="bg-white relative rounded-[6px] shrink-0 size-[20px]" size="md" state="Focused" />
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase className="bg-white relative rounded-[10px] shrink-0 size-[20px]" size="md" state="Focused" type="Radio" />
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase className="bg-[#f9fafb] relative rounded-[4px] shrink-0 size-[16px]" state="Disabled" />
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase className="bg-[#f9fafb] relative rounded-[8px] shrink-0 size-[16px]" state="Disabled" type="Radio" />
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase className="bg-[#f9fafb] relative rounded-[6px] shrink-0 size-[20px]" size="md" state="Disabled" />
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase className="bg-[#f9fafb] relative rounded-[10px] shrink-0 size-[20px]" size="md" state="Disabled" type="Radio" />
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, Text=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase className="relative rounded-[8px] shrink-0 size-[16px]" type="Radio" />
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, Text=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase className="relative rounded-[6px] shrink-0 size-[20px]" size="md" />
          </div>
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, Text=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <CheckboxBase className="relative rounded-[10px] shrink-0 size-[20px]" size="md" type="Radio" />
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, Text=False, State=Default">
      <div className="flex flex-row items-center justify-center size-full">
        <div className="content-stretch flex items-center justify-center relative">
          <CheckboxBase className="relative rounded-[4px] shrink-0 size-[16px]" />
        </div>
      </div>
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
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Projects</p>
          </div>
        </div>
      </div>
    );
  }
  if (current && type === "Text" && !icon && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Current=True, Type=Text, Icon=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#6927da] text-[14px]">Projects</p>
          </div>
        </div>
      </div>
    );
  }
  if (!current && type === "Button brand" && !icon && state === "Focused") {
    return (
      <div className={className || "relative rounded-[6px]"} data-name="Current=False, Type=Button brand, Icon=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center px-[8px] py-[4px] relative">
            <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Projects</p>
          </div>
        </div>
      </div>
    );
  }
  if (!current && type === "Button gray" && !icon && state === "Focused") {
    return (
      <div className={className || "relative rounded-[6px]"} data-name="Current=False, Type=Button gray, Icon=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center px-[8px] py-[4px] relative">
            <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Projects</p>
          </div>
        </div>
      </div>
    );
  }
  if (current && type === "Button brand" && !icon && state === "Focused") {
    return (
      <div className={className || "bg-[#f5f3ff] relative rounded-[6px]"} data-name="Current=True, Type=Button brand, Icon=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center px-[8px] py-[4px] relative">
            <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#6927da] text-[14px]">Projects</p>
          </div>
        </div>
      </div>
    );
  }
  if (current && type === "Button gray" && !icon && state === "Focused") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[6px]"} data-name="Current=True, Type=Button gray, Icon=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <Text text="Projects" additionalClassNames="px-[8px] py-[4px]" />
        </div>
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
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#6927da] text-[14px]">Projects</p>
          </div>
        </div>
      </div>
    );
  }
  if (!current && type === "Button brand" && !icon && state === "Hover") {
    return (
      <div className={className || "bg-[#f5f3ff] relative rounded-[6px]"} data-name="Current=False, Type=Button brand, Icon=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center px-[8px] py-[4px] relative">
            <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#6927da] text-[14px]">Projects</p>
          </div>
        </div>
      </div>
    );
  }
  if (!current && type === "Button gray" && !icon && state === "Hover") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[6px]"} data-name="Current=False, Type=Button gray, Icon=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center px-[8px] py-[4px] relative">
            <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#344054] text-[14px]">Projects</p>
          </div>
        </div>
      </div>
    );
  }
  if (current && type === "Button brand" && !icon && state === "Hover") {
    return (
      <div className={className || "bg-[#f5f3ff] relative rounded-[6px]"} data-name="Current=True, Type=Button brand, Icon=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center px-[8px] py-[4px] relative">
            <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#6927da] text-[14px]">Projects</p>
          </div>
        </div>
      </div>
    );
  }
  if (current && type === "Button gray" && !icon && state === "Hover") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[6px]"} data-name="Current=True, Type=Button gray, Icon=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <Text text="Projects" additionalClassNames="px-[8px] py-[4px]" />
        </div>
      </div>
    );
  }
  if (!current && type === "Text" && !icon && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Current=False, Type=Text, Icon=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Projects</p>
          </div>
        </div>
      </div>
    );
  }
  if (current && type === "Text" && !icon && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Current=True, Type=Text, Icon=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center relative">
            <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#6927da] text-[14px]">Projects</p>
          </div>
        </div>
      </div>
    );
  }
  if (!current && type === "Button brand" && !icon && state === "Default") {
    return (
      <div className={className || "relative rounded-[6px]"} data-name="Current=False, Type=Button brand, Icon=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center px-[8px] py-[4px] relative">
            <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Projects</p>
          </div>
        </div>
      </div>
    );
  }
  if (!current && type === "Button gray" && !icon && state === "Default") {
    return (
      <div className={className || "relative rounded-[6px]"} data-name="Current=False, Type=Button gray, Icon=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center px-[8px] py-[4px] relative">
            <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Projects</p>
          </div>
        </div>
      </div>
    );
  }
  if (current && type === "Button brand" && !icon && state === "Default") {
    return (
      <div className={className || "bg-[#f5f3ff] relative rounded-[6px]"} data-name="Current=True, Type=Button brand, Icon=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <div className="content-stretch flex items-center justify-center px-[8px] py-[4px] relative">
            <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#6927da] text-[14px]">Projects</p>
          </div>
        </div>
      </div>
    );
  }
  if (current && type === "Button gray" && !icon && state === "Default") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[6px]"} data-name="Current=True, Type=Button gray, Icon=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <Text text="Projects" additionalClassNames="px-[8px] py-[4px]" />
        </div>
      </div>
    );
  }
  if (!current && type === "Text" && icon && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Current=False, Type=Text, Icon=True, State=Focused">
        <div className="content-stretch flex items-start relative">
          <div className="overflow-clip relative shrink-0 size-[20px]" data-name="home-line">
            <div className="absolute inset-[9.45%_12.5%_12.5%_12.5%]" data-name="Icon">
              <div className="absolute inset-[-5.34%_-5.56%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20.0003 20.7331">
                  <path d={svgPaths.p1b0ddd00} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (current && type === "Text" && icon && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Current=True, Type=Text, Icon=True, State=Focused">
        <div className="content-stretch flex items-start relative">
          <div className="overflow-clip relative shrink-0 size-[20px]" data-name="home-line">
            <div className="absolute inset-[9.45%_12.5%_12.5%_12.5%]" data-name="Icon">
              <div className="absolute inset-[-5.34%_-5.56%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20.0003 20.7331">
                  <path d={svgPaths.p1b0ddd00} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (!current && type === "Button brand" && icon && state === "Focused") {
    return (
      <div className={className || "relative rounded-[6px]"} data-name="Current=False, Type=Button brand, Icon=True, State=Focused">
        <div className="content-stretch flex items-start p-[4px] relative">
          <div className="overflow-clip relative shrink-0 size-[20px]" data-name="home-line">
            <div className="absolute inset-[9.45%_12.5%_12.5%_12.5%]" data-name="Icon">
              <div className="absolute inset-[-5.34%_-5.56%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20.0003 20.7331">
                  <path d={svgPaths.p1b0ddd00} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (!current && type === "Button gray" && icon && state === "Focused") {
    return (
      <div className={className || "relative rounded-[6px]"} data-name="Current=False, Type=Button gray, Icon=True, State=Focused">
        <div className="content-stretch flex items-start p-[4px] relative">
          <div className="overflow-clip relative shrink-0 size-[20px]" data-name="home-line">
            <div className="absolute inset-[9.45%_12.5%_12.5%_12.5%]" data-name="Icon">
              <div className="absolute inset-[-5.34%_-5.56%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20.0003 20.7331">
                  <path d={svgPaths.p1b0ddd00} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (current && type === "Button brand" && icon && state === "Focused") {
    return (
      <div className={className || "bg-[#f5f3ff] relative rounded-[6px]"} data-name="Current=True, Type=Button brand, Icon=True, State=Focused">
        <div className="content-stretch flex items-start p-[4px] relative">
          <div className="overflow-clip relative shrink-0 size-[20px]" data-name="home-line">
            <div className="absolute inset-[9.45%_12.5%_12.5%_12.5%]" data-name="Icon">
              <div className="absolute inset-[-5.34%_-5.56%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20.0003 20.7331">
                  <path d={svgPaths.p1b0ddd00} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (current && type === "Button gray" && icon && state === "Focused") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[6px]"} data-name="Current=True, Type=Button gray, Icon=True, State=Focused">
        <div className="content-stretch flex items-start p-[4px] relative">
          <div className="overflow-clip relative shrink-0 size-[20px]" data-name="home-line">
            <div className="absolute inset-[9.45%_12.5%_12.5%_12.5%]" data-name="Icon">
              <div className="absolute inset-[-5.34%_-5.56%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20.0003 20.7331">
                  <path d={svgPaths.p1b0ddd00} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (!current && type === "Text" && icon && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Current=False, Type=Text, Icon=True, State=Hover">
        <div className="content-stretch flex items-start relative">
          <div className="overflow-clip relative shrink-0 size-[20px]" data-name="home-line">
            <div className="absolute inset-[9.45%_12.5%_12.5%_12.5%]" data-name="Icon">
              <div className="absolute inset-[-5.34%_-5.56%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20.0003 20.7331">
                  <path d={svgPaths.p1b0ddd00} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (current && type === "Text" && icon && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Current=True, Type=Text, Icon=True, State=Hover">
        <div className="content-stretch flex items-start relative">
          <div className="overflow-clip relative shrink-0 size-[20px]" data-name="home-line">
            <div className="absolute inset-[9.45%_12.5%_12.5%_12.5%]" data-name="Icon">
              <div className="absolute inset-[-5.34%_-5.56%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20.0003 20.7331">
                  <path d={svgPaths.p1b0ddd00} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (!current && type === "Button brand" && icon && state === "Hover") {
    return (
      <div className={className || "bg-[#f5f3ff] relative rounded-[6px]"} data-name="Current=False, Type=Button brand, Icon=True, State=Hover">
        <div className="content-stretch flex items-start p-[4px] relative">
          <div className="overflow-clip relative shrink-0 size-[20px]" data-name="home-line">
            <div className="absolute inset-[9.45%_12.5%_12.5%_12.5%]" data-name="Icon">
              <div className="absolute inset-[-5.34%_-5.56%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20.0003 20.7331">
                  <path d={svgPaths.p1b0ddd00} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (!current && type === "Button gray" && icon && state === "Hover") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[6px]"} data-name="Current=False, Type=Button gray, Icon=True, State=Hover">
        <div className="content-stretch flex items-start p-[4px] relative">
          <div className="overflow-clip relative shrink-0 size-[20px]" data-name="home-line">
            <div className="absolute inset-[9.45%_12.5%_12.5%_12.5%]" data-name="Icon">
              <div className="absolute inset-[-5.34%_-5.56%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20.0003 20.7331">
                  <path d={svgPaths.p1b0ddd00} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (current && type === "Button brand" && icon && state === "Hover") {
    return (
      <div className={className || "bg-[#f5f3ff] relative rounded-[6px]"} data-name="Current=True, Type=Button brand, Icon=True, State=Hover">
        <div className="content-stretch flex items-start p-[4px] relative">
          <div className="overflow-clip relative shrink-0 size-[20px]" data-name="home-line">
            <div className="absolute inset-[9.45%_12.5%_12.5%_12.5%]" data-name="Icon">
              <div className="absolute inset-[-5.34%_-5.56%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20.0003 20.7331">
                  <path d={svgPaths.p1b0ddd00} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (current && type === "Button gray" && icon && state === "Hover") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[6px]"} data-name="Current=True, Type=Button gray, Icon=True, State=Hover">
        <div className="content-stretch flex items-start p-[4px] relative">
          <div className="overflow-clip relative shrink-0 size-[20px]" data-name="home-line">
            <div className="absolute inset-[9.45%_12.5%_12.5%_12.5%]" data-name="Icon">
              <div className="absolute inset-[-5.34%_-5.56%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20.0003 20.7331">
                  <path d={svgPaths.p1b0ddd00} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (current && type === "Text" && icon && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Current=True, Type=Text, Icon=True, State=Default">
        <div className="content-stretch flex items-start relative">
          <div className="overflow-clip relative shrink-0 size-[20px]" data-name="home-line">
            <div className="absolute inset-[9.45%_12.5%_12.5%_12.5%]" data-name="Icon">
              <div className="absolute inset-[-5.34%_-5.56%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20.0003 20.7331">
                  <path d={svgPaths.p1b0ddd00} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (!current && type === "Button brand" && icon && state === "Default") {
    return (
      <div className={className || "relative rounded-[6px]"} data-name="Current=False, Type=Button brand, Icon=True, State=Default">
        <div className="content-stretch flex items-start p-[4px] relative">
          <div className="overflow-clip relative shrink-0 size-[20px]" data-name="home-line">
            <div className="absolute inset-[9.45%_12.5%_12.5%_12.5%]" data-name="Icon">
              <div className="absolute inset-[-5.34%_-5.56%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20.0003 20.7331">
                  <path d={svgPaths.p1b0ddd00} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (!current && type === "Button gray" && icon && state === "Default") {
    return (
      <div className={className || "relative rounded-[6px]"} data-name="Current=False, Type=Button gray, Icon=True, State=Default">
        <div className="content-stretch flex items-start p-[4px] relative">
          <div className="overflow-clip relative shrink-0 size-[20px]" data-name="home-line">
            <div className="absolute inset-[9.45%_12.5%_12.5%_12.5%]" data-name="Icon">
              <div className="absolute inset-[-5.34%_-5.56%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16.6669 17.2776">
                  <path d={svgPaths.p355a1380} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (current && type === "Button brand" && icon && state === "Default") {
    return (
      <div className={className || "bg-[#f5f3ff] relative rounded-[6px]"} data-name="Current=True, Type=Button brand, Icon=True, State=Default">
        <div className="content-stretch flex items-start p-[4px] relative">
          <div className="overflow-clip relative shrink-0 size-[20px]" data-name="home-line">
            <div className="absolute inset-[9.45%_12.5%_12.5%_12.5%]" data-name="Icon">
              <div className="absolute inset-[-5.34%_-5.56%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20.0003 20.7331">
                  <path d={svgPaths.p1b0ddd00} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (current && type === "Button gray" && icon && state === "Default") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[6px]"} data-name="Current=True, Type=Button gray, Icon=True, State=Default">
        <div className="content-stretch flex items-start p-[4px] relative">
          <div className="overflow-clip relative shrink-0 size-[20px]" data-name="home-line">
            <div className="absolute inset-[9.45%_12.5%_12.5%_12.5%]" data-name="Icon">
              <div className="absolute inset-[-5.34%_-5.56%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20.0003 20.7331">
                  <path d={svgPaths.p1b0ddd00} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className={className || "relative"} data-name="Current=False, Type=Text, Icon=True, State=Default">
      <div className="content-stretch flex items-start relative">
        <div className="overflow-clip relative shrink-0 size-[20px]" data-name="home-line">
          <div className="absolute inset-[9.45%_12.5%_12.5%_12.5%]" data-name="Icon">
            <div className="absolute inset-[-5.34%_-5.56%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20.0003 20.7331">
                <path d={svgPaths.p1b0ddd00} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
      </div>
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
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[18px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "2xl" && !placeholder && text && statusIcon === "Company" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=False, Text=True, Status icon=Company, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[32px] left-1/2 text-[#475467] text-[24px] text-center top-[calc(50%-16px)] w-[64px] whitespace-pre-wrap">OR</p>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[13.333px] size-[20px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[13.333px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.667px] border-solid border-white inset-[-1.667px] pointer-events-none rounded-[15px]" />
        </div>
      </div>
    );
  }
  if (size === "xl" && !placeholder && text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=False, Text=True, Status icon=Company, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[30px] left-1/2 text-[#475467] text-[20px] text-center top-[calc(50%-15px)] w-[56px] whitespace-pre-wrap">OR</p>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[18px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "2xl" && !placeholder && text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=False, Text=True, Status icon=Company, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[32px] left-1/2 text-[#475467] text-[24px] text-center top-[calc(50%-16px)] w-[64px] whitespace-pre-wrap">OR</p>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[13.333px] size-[20px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[13.333px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.667px] border-solid border-white inset-[-1.667px] pointer-events-none rounded-[15px]" />
        </div>
      </div>
    );
  }
  if (size === "xl" && !placeholder && text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=False, Text=True, Status icon=Company, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[30px] left-1/2 text-[#475467] text-[20px] text-center top-[calc(50%-15px)] w-[56px] whitespace-pre-wrap">OR</p>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[18px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "2xl" && !placeholder && text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=False, Text=True, Status icon=Company, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[32px] left-1/2 text-[#475467] text-[24px] text-center top-[calc(50%-16px)] w-[64px] whitespace-pre-wrap">OR</p>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[13.333px] size-[20px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[13.333px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.667px] border-solid border-white inset-[-1.667px] pointer-events-none rounded-[15px]" />
        </div>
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
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[16px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "lg" && !placeholder && text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=False, Text=True, Status icon=Company, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] left-1/2 text-[#475467] text-[18px] text-center top-[calc(50%-14px)] w-[48px] whitespace-pre-wrap">OR</p>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[16px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "lg" && !placeholder && text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=False, Text=True, Status icon=Company, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] left-1/2 text-[#475467] text-[18px] text-center top-[calc(50%-14px)] w-[48px] whitespace-pre-wrap">OR</p>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[16px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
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
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[14px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "md" && !placeholder && text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=False, Text=True, Status icon=Company, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] left-1/2 text-[#475467] text-[16px] text-center top-[calc(50%-12px)] w-[40px] whitespace-pre-wrap">OR</p>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[14px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "md" && !placeholder && text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=False, Text=True, Status icon=Company, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] left-1/2 text-[#475467] text-[16px] text-center top-[calc(50%-12px)] w-[40px] whitespace-pre-wrap">OR</p>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[14px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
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
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[12px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "sm" && !placeholder && text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=False, Text=True, Status icon=Company, State=Hover">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] left-1/2 text-[#475467] text-[14px] text-center top-[calc(50%-10px)] w-[32px] whitespace-pre-wrap">OR</p>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[12px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "sm" && !placeholder && text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=False, Text=True, Status icon=Company, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] left-1/2 text-[#475467] text-[14px] text-center top-[calc(50%-10px)] w-[32px] whitespace-pre-wrap">OR</p>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[12px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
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
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[10px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "xs" && !placeholder && text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=False, Text=True, Status icon=Company, State=Hover">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[18px] left-1/2 text-[#475467] text-[12px] text-center top-[calc(50%-9px)] w-[24px] whitespace-pre-wrap">OR</p>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[10px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "xs" && !placeholder && text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=False, Text=True, Status icon=Company, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <p className="-translate-x-1/2 absolute font-['Figtree:SemiBold',sans-serif] font-semibold leading-[18px] left-1/2 text-[#475467] text-[12px] text-center top-[calc(50%-9px)] w-[24px] whitespace-pre-wrap">OR</p>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[10px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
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
        <div className="absolute inset-[21.43%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (size === "2xl" && placeholder && !text && statusIcon === "False" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=True, Text=False, Status icon=False, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-1/4 overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (size === "xl" && placeholder && !text && statusIcon === "False" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=True, Text=False, Status icon=False, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[21.43%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (size === "2xl" && placeholder && !text && statusIcon === "False" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=True, Text=False, Status icon=False, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-1/4 overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (size === "xl" && placeholder && !text && statusIcon === "False" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=True, Text=False, Status icon=False, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[21.43%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (size === "2xl" && placeholder && !text && statusIcon === "False" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=True, Text=False, Status icon=False, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-1/4 overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (size === "xl" && placeholder && !text && statusIcon === "Company" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=True, Text=False, Status icon=Company, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[21.43%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[18px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "2xl" && placeholder && !text && statusIcon === "Company" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=True, Text=False, Status icon=Company, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-1/4 overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[13.333px] size-[20px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[13.333px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.667px] border-solid border-white inset-[-1.667px] pointer-events-none rounded-[15px]" />
        </div>
      </div>
    );
  }
  if (size === "xl" && placeholder && !text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=True, Text=False, Status icon=Company, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[21.43%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[18px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "2xl" && placeholder && !text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=True, Text=False, Status icon=Company, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-1/4 overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[13.333px] size-[20px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[13.333px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.667px] border-solid border-white inset-[-1.667px] pointer-events-none rounded-[15px]" />
        </div>
      </div>
    );
  }
  if (size === "xl" && placeholder && !text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=True, Text=False, Status icon=Company, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[21.43%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[18px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "2xl" && placeholder && !text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=True, Text=False, Status icon=Company, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-1/4 overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[13.333px] size-[20px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[13.333px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.667px] border-solid border-white inset-[-1.667px] pointer-events-none rounded-[15px]" />
        </div>
      </div>
    );
  }
  if (size === "xl" && placeholder && !text && statusIcon === "Online indicator" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=True, Text=False, Status icon=Online indicator, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[21.43%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[7px] size-[14px]" online size="xl" />
      </div>
    );
  }
  if (size === "2xl" && placeholder && !text && statusIcon === "Online indicator" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=True, Text=False, Status icon=Online indicator, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-1/4 overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[8px] size-[16px]" online size="2xl" />
      </div>
    );
  }
  if (size === "xl" && placeholder && !text && statusIcon === "Online indicator" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=True, Text=False, Status icon=Online indicator, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[21.43%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[7px] size-[14px]" online size="xl" />
      </div>
    );
  }
  if (size === "2xl" && placeholder && !text && statusIcon === "Online indicator" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=True, Text=False, Status icon=Online indicator, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-1/4 overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[8px] size-[16px]" online size="2xl" />
      </div>
    );
  }
  if (size === "xl" && placeholder && !text && statusIcon === "Online indicator" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[56px]"} data-name="Size=xl, Placeholder=True, Text=False, Status icon=Online indicator, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[21.43%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[7px] size-[14px]" online size="xl" />
      </div>
    );
  }
  if (size === "2xl" && placeholder && !text && statusIcon === "Online indicator" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=True, Text=False, Status icon=Online indicator, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-1/4 overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[8px] size-[16px]" online size="2xl" />
      </div>
    );
  }
  if (size === "lg" && placeholder && !text && statusIcon === "False" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=True, Text=False, Status icon=False, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[20.83%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (size === "lg" && placeholder && !text && statusIcon === "False" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=True, Text=False, Status icon=False, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[20.83%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (size === "lg" && placeholder && !text && statusIcon === "False" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=True, Text=False, Status icon=False, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[20.83%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (size === "lg" && placeholder && !text && statusIcon === "Company" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=True, Text=False, Status icon=Company, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[20.83%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[16px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "lg" && placeholder && !text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=True, Text=False, Status icon=Company, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[20.83%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[16px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "lg" && placeholder && !text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=True, Text=False, Status icon=Company, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[20.83%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[16px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "lg" && placeholder && !text && statusIcon === "Online indicator" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=True, Text=False, Status icon=Online indicator, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[20.83%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[6px] size-[12px]" online size="lg" />
      </div>
    );
  }
  if (size === "lg" && placeholder && !text && statusIcon === "Online indicator" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=True, Text=False, Status icon=Online indicator, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[20.83%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[6px] size-[12px]" online size="lg" />
      </div>
    );
  }
  if (size === "lg" && placeholder && !text && statusIcon === "Online indicator" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[48px]"} data-name="Size=lg, Placeholder=True, Text=False, Status icon=Online indicator, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[20.83%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[6px] size-[12px]" online size="lg" />
      </div>
    );
  }
  if (size === "md" && placeholder && !text && statusIcon === "False" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=True, Text=False, Status icon=False, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[20%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (size === "md" && placeholder && !text && statusIcon === "False" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=True, Text=False, Status icon=False, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[20%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (size === "md" && placeholder && !text && statusIcon === "False" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=True, Text=False, Status icon=False, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[20%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (size === "md" && placeholder && !text && statusIcon === "Company" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=True, Text=False, Status icon=Company, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[20%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[14px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "md" && placeholder && !text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=True, Text=False, Status icon=Company, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[20%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[14px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "md" && placeholder && !text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=True, Text=False, Status icon=Company, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[20%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[14px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "md" && placeholder && !text && statusIcon === "Online indicator" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=True, Text=False, Status icon=Online indicator, State=Default">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[20%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[5px] size-[10px]" online size="md" />
      </div>
    );
  }
  if (size === "md" && placeholder && !text && statusIcon === "Online indicator" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=True, Text=False, Status icon=Online indicator, State=Hover">
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[20%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[5px] size-[10px]" online size="md" />
      </div>
    );
  }
  if (size === "md" && placeholder && !text && statusIcon === "Online indicator" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[40px]"} data-name="Size=md, Placeholder=True, Text=False, Status icon=Online indicator, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[20%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[5px] size-[10px]" online size="md" />
      </div>
    );
  }
  if (size === "sm" && placeholder && !text && statusIcon === "False" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=True, Text=False, Status icon=False, State=Default">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[18.75%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (size === "sm" && placeholder && !text && statusIcon === "False" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=True, Text=False, Status icon=False, State=Hover">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[18.75%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (size === "sm" && placeholder && !text && statusIcon === "False" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=True, Text=False, Status icon=False, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[18.75%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (size === "sm" && placeholder && !text && statusIcon === "Company" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=True, Text=False, Status icon=Company, State=Default">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[18.75%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[12px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "sm" && placeholder && !text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=True, Text=False, Status icon=Company, State=Hover">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[18.75%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[12px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "sm" && placeholder && !text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=True, Text=False, Status icon=Company, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[18.75%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[12px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "sm" && placeholder && !text && statusIcon === "Online indicator" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px]"} data-name="Size=sm, Placeholder=True, Text=False, Status icon=Online indicator, State=Default">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[18.75%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[4px] size-[8px]" online size="sm" />
      </div>
    );
  }
  if (size === "sm" && placeholder && !text && statusIcon === "Online indicator" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=True, Text=False, Status icon=Online indicator, State=Hover">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[18.75%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[4px] size-[8px]" online size="sm" />
      </div>
    );
  }
  if (size === "sm" && placeholder && !text && statusIcon === "Online indicator" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[32px]"} data-name="Size=sm, Placeholder=True, Text=False, Status icon=Online indicator, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[18.75%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[4px] size-[8px]" online size="sm" />
      </div>
    );
  }
  if (size === "xs" && placeholder && !text && statusIcon === "False" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=True, Text=False, Status icon=False, State=Default">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[16.67%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (size === "xs" && placeholder && !text && statusIcon === "False" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=True, Text=False, Status icon=False, State=Hover">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[16.67%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (size === "xs" && placeholder && !text && statusIcon === "False" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=True, Text=False, Status icon=False, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[16.67%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (size === "xs" && placeholder && !text && statusIcon === "Company" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=True, Text=False, Status icon=Company, State=Default">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[16.67%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[10px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "xs" && placeholder && !text && statusIcon === "Company" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=True, Text=False, Status icon=Company, State=Hover">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[16.67%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[10px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "xs" && placeholder && !text && statusIcon === "Company" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=True, Text=False, Status icon=Company, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[16.67%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <div className="absolute bottom-[-2px] right-[-2px] rounded-[12px] size-[10px]" data-name="_Avatar company icon">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full" src={imgSizeXs} />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="size-full" />
          </div>
          <div aria-hidden="true" className="absolute border-[1.5px] border-solid border-white inset-[-1.5px] pointer-events-none rounded-[13.5px]" />
        </div>
      </div>
    );
  }
  if (size === "xs" && placeholder && !text && statusIcon === "Online indicator" && state === "Default") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=True, Text=False, Status icon=Online indicator, State=Default">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[16.67%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[3px] size-[6px]" online />
      </div>
    );
  }
  if (size === "xs" && placeholder && !text && statusIcon === "Online indicator" && state === "Hover") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=True, Text=False, Status icon=Online indicator, State=Hover">
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[16.67%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
        <AvatarOnlineIndicator className="absolute bg-[#17b26a] bottom-0 right-0 rounded-[3px] size-[6px]" online />
      </div>
    );
  }
  if (size === "xs" && placeholder && !text && statusIcon === "Online indicator" && state === "Focused") {
    return (
      <div className={className || "bg-[#f2f4f7] relative rounded-[200px] size-[24px]"} data-name="Size=xs, Placeholder=True, Text=False, Status icon=Online indicator, State=Focused">
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
        {contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}
        <div className="absolute inset-[16.67%] overflow-clip" data-name="user-01">
          <div className="absolute inset-[12.5%_16.67%]" data-name="Icon">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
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
        <div className="absolute bottom-0 overflow-clip right-0 size-[18px]" data-name="Verified tick">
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
        <div className="absolute bottom-0 overflow-clip right-0 size-[20px]" data-name="Verified tick">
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
        <div className="absolute bottom-0 overflow-clip right-0 size-[18px]" data-name="Verified tick">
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
        <div className="absolute bottom-0 overflow-clip right-0 size-[20px]" data-name="Verified tick">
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
        <div className="absolute bottom-0 overflow-clip right-0 size-[18px]" data-name="Verified tick">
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
        <div className="absolute bottom-0 overflow-clip right-0 size-[20px]" data-name="Verified tick">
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
        <div className="absolute bottom-0 overflow-clip right-0 size-[16px]" data-name="Verified tick">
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
        <div className="absolute bottom-0 overflow-clip right-0 size-[16px]" data-name="Verified tick">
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
        <div className="absolute bottom-0 overflow-clip right-0 size-[16px]" data-name="Verified tick">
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
        <div className="absolute bottom-0 overflow-clip right-0 size-[14px]" data-name="Verified tick">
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
        <div className="absolute bottom-0 overflow-clip right-0 size-[14px]" data-name="Verified tick">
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
        <div className="absolute bottom-0 overflow-clip right-0 size-[14px]" data-name="Verified tick">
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
        <div className="absolute bottom-0 overflow-clip right-0 size-[12px]" data-name="Verified tick">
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
        <div className="absolute bottom-0 overflow-clip right-0 size-[12px]" data-name="Verified tick">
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
        <div className="absolute bottom-0 overflow-clip right-0 size-[12px]" data-name="Verified tick">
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
        <div className="absolute bottom-[-1px] overflow-clip right-[-1px] size-[10px]" data-name="Verified tick">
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
        <div className="absolute bottom-[-1px] overflow-clip right-[-1px] size-[10px]" data-name="Verified tick">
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
        <div className="absolute bottom-[-1px] overflow-clip right-[-1px] size-[10px]" data-name="Verified tick">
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
        <div className="overflow-clip relative rounded-[inherit] size-full">{contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}</div>
        <div aria-hidden="true" className="absolute border-4 border-[rgba(152,162,179,0.14)] border-solid inset-[-4px] pointer-events-none rounded-[204px]" />
      </div>
    );
  }
  if (size === "2xl" && !placeholder && !text && statusIcon === "False" && state === "Focused") {
    return (
      <div className={className || "relative rounded-[200px] size-[64px]"} data-name="Size=2xl, Placeholder=False, Text=False, Status icon=False, State=Focused">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[200px] size-full" src={imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault} />
        <div className="overflow-clip relative rounded-[inherit] size-full">{contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}</div>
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
        <div className="overflow-clip relative rounded-[inherit] size-full">{contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}</div>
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
        <div className="overflow-clip relative rounded-[inherit] size-full">{contrastBorder && <div className="absolute border-[0.75px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}</div>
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
        <div className="overflow-clip relative rounded-[inherit] size-full">{contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}</div>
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
        <div className="overflow-clip relative rounded-[inherit] size-full">{contrastBorder && <div className="absolute border-[0.5px] border-black border-solid inset-0 opacity-8 rounded-[200px]" data-name="Contrast border" />}</div>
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

export default function Desktop() {
  return (
    <div className="bg-white relative size-full" data-name="Desktop">
      <div className="absolute bg-white h-[960px] left-0 top-0 w-[80px]" data-name="Sidebar navigation">
        <div className="overflow-clip rounded-[inherit] size-full">
          <div className="content-stretch flex items-start relative size-full">
            <div className="content-stretch flex flex-col h-full items-start justify-between relative shrink-0 w-[80px]" data-name="Content">
              <div className="content-stretch flex flex-col gap-[24px] items-start pt-[32px] relative shrink-0 w-full" data-name="Navigation">
                <div className="relative shrink-0 w-full" data-name="Header">
                  <div className="content-stretch flex flex-col items-start pl-[24px] pr-[20px] relative w-full">
                    <div className="relative shadow-[0px_1px_3px_0px_rgba(16,24,40,0.1),0px_1px_2px_0px_rgba(16,24,40,0.06)] shrink-0" data-name="Logomark">
                      <div className="content-stretch flex items-start relative">
                        <div className="overflow-clip relative shrink-0 size-[32.154px]" data-name="Electra_WhiteBG_Symbol">
                          <div className="absolute contents left-0 top-0">
                            <div className="absolute contents left-0 top-0">
                              <div className="absolute bg-black left-0 size-[32.154px] top-0" />
                              <div className="absolute flex h-[23.067px] items-center justify-center left-[8.21px] top-[4.55px] w-[15.728px]">
                                <div className="-scale-y-100 flex-none">
                                  <div className="h-[23.067px] relative w-[15.728px]">
                                    <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 15.7275 23.0674">
                                      <g id="Group 1794">
                                        <path d={svgPaths.p3ac83700} fill="var(--fill-0, white)" id="Union" />
                                      </g>
                                    </svg>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="relative shrink-0 w-full" data-name="Navigation">
                  <div className="content-stretch flex flex-col gap-[8px] items-start px-[16px] relative w-full">
                    <div className="bg-white relative rounded-[6px] shrink-0 size-[48px]" data-name="_Nav item button">
                      <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                        <div className="content-stretch flex items-center justify-center p-[8px] relative size-full">
                          <div className="overflow-clip relative shrink-0 size-[24px]" data-name="home-line">
                            <div className="absolute inset-[9.45%_12.5%_12.5%_12.5%]" data-name="Icon">
                              <div className="absolute inset-[-5.34%_-5.56%]">
                                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20.0003 20.7331">
                                  <path d={svgPaths.p1b0ddd00} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                                </svg>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-[#f5f8ff] relative rounded-[6px] shrink-0 size-[48px]" data-name="_Nav item button">
                      <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                        <div className="content-stretch flex items-center justify-center p-[8px] relative size-full">
                          <div className="overflow-clip relative shrink-0 size-[24px]" data-name="bar-chart-square-02">
                            <div className="absolute inset-[12.5%]" data-name="Icon">
                              <div className="absolute inset-[-5.56%]">
                                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20 20">
                                  <path d={svgPaths.p29f5fab0} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                                </svg>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-white relative rounded-[6px] shrink-0 size-[48px]" data-name="_Nav item button">
                      <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                        <div className="content-stretch flex items-center justify-center p-[8px] relative size-full">
                          <div className="overflow-clip relative shrink-0 size-[24px]" data-name="layers-three-01">
                            <div className="absolute inset-[8.58%_8.33%]" data-name="Icon">
                              <div className="absolute inset-[-5.03%_-5%]">
                                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 22.0004 21.882">
                                  <path d={svgPaths.p2b36ad00} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                                </svg>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-white relative rounded-[6px] shrink-0 size-[48px]" data-name="_Nav item button">
                      <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                        <div className="content-stretch flex items-center justify-center p-[8px] relative size-full">
                          <div className="overflow-clip relative shrink-0 size-[24px]" data-name="check-done-01">
                            <div className="absolute inset-[8.33%]" data-name="Icon">
                              <div className="absolute inset-[-5%]">
                                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 22 22">
                                  <path d={svgPaths.p3acb9480} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                                </svg>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-white relative rounded-[6px] shrink-0 size-[48px]" data-name="_Nav item button">
                      <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                        <div className="content-stretch flex items-center justify-center p-[8px] relative size-full">
                          <div className="overflow-clip relative shrink-0 size-[24px]" data-name="pie-chart-03">
                            <div className="absolute inset-[8.33%]" data-name="Icon">
                              <div className="absolute inset-[-5%]">
                                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 22 22">
                                  <path d={svgPaths.p1143b600} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                                </svg>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-white relative rounded-[6px] shrink-0 size-[48px]" data-name="_Nav item button">
                      <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                        <div className="content-stretch flex items-center justify-center p-[8px] relative size-full">
                          <div className="overflow-clip relative shrink-0 size-[24px]" data-name="users-01">
                            <div className="absolute inset-[12.5%_8.33%]" data-name="Icon">
                              <div className="absolute inset-[-5.56%_-5%]">
                                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 22 20">
                                  <path d={svgPaths.p364ae300} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                                </svg>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="relative shrink-0 w-full" data-name="Footer">
                <div className="content-stretch flex flex-col gap-[24px] items-start pb-[24px] px-[16px] relative w-full">
                  <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" data-name="Navigation">
                    <div className="bg-white relative rounded-[6px] shrink-0 size-[48px]" data-name="_Nav item button">
                      <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                        <div className="content-stretch flex items-center justify-center p-[8px] relative size-full">
                          <div className="overflow-clip relative shrink-0 size-[24px]" data-name="life-buoy-01">
                            <div className="absolute inset-[8.33%]" data-name="Icon">
                              <div className="absolute inset-[-5%]">
                                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 22 22">
                                  <path d={svgPaths.pb379100} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                                </svg>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-white relative rounded-[6px] shrink-0 size-[48px]" data-name="_Nav item button">
                      <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                        <div className="content-stretch flex items-center justify-center p-[8px] relative size-full">
                          <div className="overflow-clip relative shrink-0 size-[24px]" data-name="settings-01">
                            <div className="absolute inset-[8.33%]" data-name="Icon">
                              <div className="absolute inset-[-5%]">
                                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 22 22">
                                  <g id="Icon">
                                    <path d={svgPaths.p2acf2900} stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                                    <path d={svgPaths.p218c3700} stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                                  </g>
                                </svg>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <Avatar className="relative rounded-[200px] shrink-0 size-[48px]" size="lg" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-0 pointer-events-none" />
      </div>
      <div className="absolute h-[1049px] left-[80px] top-0 w-[1360px]" data-name="Main">
        <div className="absolute content-stretch flex flex-col items-start left-0 top-[144px] w-[1360px]" data-name="Header section">
          <div className="content-stretch flex flex-col items-start relative shrink-0 w-[1360px]" data-name="Header section">
            <div className="h-[328px] relative shrink-0 w-full" data-name="Container">
              <div className="absolute content-stretch flex flex-col gap-[16px] items-start left-[32px] top-[-108px] w-[1296px]" data-name="Page header">
                <div className="relative shrink-0" data-name="Breadcrumbs">
                  <div className="flex flex-row items-center size-full">
                    <div className="content-stretch flex items-center relative">
                      <div className="content-stretch flex gap-[8px] items-center relative shrink-0" data-name="Tabs">
                        <BreadcrumbButtonBase className="relative rounded-[6px] shrink-0" type="Button gray" />
                        <div className="overflow-clip relative shrink-0 size-[16px]" data-name="chevron-right">
                          <div className="absolute bottom-1/4 left-[37.5%] right-[37.5%] top-1/4" data-name="Icon">
                            <div className="absolute inset-[-8.33%_-16.67%]">
                              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 5.33333 9.33333">
                                <path d={svgPaths.p3ec8f700} id="Icon" stroke="var(--stroke-0, #D0D5DD)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33333" />
                              </svg>
                            </div>
                          </div>
                        </div>
                        <div className="relative rounded-[6px] shrink-0" data-name="_Breadcrumb button base">
                          <div className="flex flex-row items-center justify-center size-full">
                            <div className="content-stretch flex items-center justify-center px-[8px] py-[4px] relative">
                              <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Catalogue</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="content-start flex flex-wrap gap-[20px_16px] items-start relative shrink-0 w-full" data-name="Content">
                  <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-h-px min-w-[320px] relative" data-name="Text and supporting text">
                    <div className="content-stretch flex items-center relative shrink-0" data-name="Header">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[38px] relative shrink-0 text-[#101828] text-[30px]">JVVNL</p>
                    </div>
                    <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[24px] min-w-full relative shrink-0 text-[#475467] text-[16px] w-[min-content] whitespace-pre-wrap">Unified view of all network assets, from Zone to Feeder, with live counts at every level.</p>
                  </div>
                  <div className="content-stretch flex gap-[12px] items-center relative shrink-0" data-name="Actions">
                    <div className="bg-white relative rounded-[8px] shrink-0" data-name="Button">
                      <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                        <div className="content-stretch flex items-center justify-center p-[10px] relative">
                          <div className="overflow-clip relative shrink-0 size-[20px]" data-name="search-sm">
                            <div className="absolute inset-[12.5%]" data-name="Icon">
                              <div className="absolute inset-[-5.56%]">
                                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16.6667 16.6667">
                                  <path d={svgPaths.p39729100} id="Icon" stroke="var(--stroke-0, #344054)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                                </svg>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px]" />
                    </div>
                    <div className="bg-white relative rounded-[8px] shrink-0" data-name="Button">
                      <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                        <div className="content-stretch flex items-center justify-center p-[10px] relative">
                          <div className="overflow-clip relative shrink-0 size-[20px]" data-name="marker-pin-01">
                            <div className="absolute inset-[8.33%_16.67%]" data-name="Icon">
                              <div className="absolute inset-[-5%_-6.25%]">
                                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 15 18.3333">
                                  <g id="Icon">
                                    <path d={svgPaths.p2e4bfe80} stroke="var(--stroke-0, #344054)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                                    <path d={svgPaths.p262ef680} stroke="var(--stroke-0, #344054)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                                  </g>
                                </svg>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px]" />
                    </div>
                    <div className="bg-black relative rounded-[8px] shrink-0" data-name="Button">
                      <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                        <div className="content-stretch flex gap-[4px] items-center justify-center px-[14px] py-[10px] relative">
                          <div className="content-stretch flex items-center justify-center px-[2px] relative shrink-0" data-name="Text padding">
                            <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[14px] text-white">View Details</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute h-[138px] left-[32px] top-[26px] w-[1296px]" data-name="Container">
                <div className="absolute content-start flex flex-wrap gap-[24px] items-start left-0 top-0 w-[1287px]" data-name="Metric group">
                  <div className="bg-white relative rounded-[4px] shrink-0 w-[302px]" data-name="Metric item">
                    <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[4px] shadow-[0px_8px_20px_0px_rgba(112,121,143,0.12)]" />
                    <div className="content-stretch flex flex-col gap-[24px] items-start p-[24px] relative w-full">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] min-w-full relative shrink-0 text-[#344054] text-[18px] w-[min-content] whitespace-pre-wrap">Total Zones</p>
                      <div className="content-stretch flex gap-[16px] items-end relative shrink-0 w-full" data-name="Number and chart">
                        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px min-w-px relative" data-name="Number and badge">
                          <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[38px] relative shrink-0 text-[#101828] text-[30px] w-full whitespace-pre-wrap">3</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white relative rounded-[4px] shrink-0 w-[302px]" data-name="Metric item">
                    <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[4px] shadow-[0px_8px_20px_0px_rgba(112,121,143,0.12)]" />
                    <div className="content-stretch flex flex-col gap-[24px] items-start p-[24px] relative w-full">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] min-w-full relative shrink-0 text-[#344054] text-[18px] w-[min-content] whitespace-pre-wrap">Total Circles</p>
                      <div className="content-stretch flex gap-[16px] items-end relative shrink-0 w-full" data-name="Number and chart">
                        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px min-w-px relative" data-name="Number and badge">
                          <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[38px] relative shrink-0 text-[#101828] text-[30px] w-full whitespace-pre-wrap">40</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white relative rounded-[4px] shrink-0 w-[302px]" data-name="Metric item">
                    <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[4px] shadow-[0px_8px_20px_0px_rgba(112,121,143,0.12)]" />
                    <div className="content-stretch flex flex-col gap-[24px] items-start p-[24px] relative w-full">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] min-w-full relative shrink-0 text-[#344054] text-[18px] w-[min-content] whitespace-pre-wrap">Total Divisions</p>
                      <div className="content-stretch flex gap-[16px] items-end relative shrink-0 w-full" data-name="Number and chart">
                        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px min-w-px relative" data-name="Number and badge">
                          <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[38px] relative shrink-0 text-[#101828] text-[30px] w-full whitespace-pre-wrap">80</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white relative rounded-[4px] shrink-0 w-[302px]" data-name="Metric item">
                    <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[4px] shadow-[0px_8px_20px_0px_rgba(112,121,143,0.12)]" />
                    <div className="content-stretch flex flex-col gap-[24px] items-start p-[24px] relative w-full">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] min-w-full relative shrink-0 text-[#344054] text-[18px] w-[min-content] whitespace-pre-wrap">Total Subdivisions</p>
                      <div className="content-stretch flex gap-[16px] items-end relative shrink-0 w-full" data-name="Number and chart">
                        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px min-w-px relative" data-name="Number and badge">
                          <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[38px] relative shrink-0 text-[#101828] text-[30px] w-full whitespace-pre-wrap">120</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute bg-white left-[32px] rounded-[4px] top-[180px] w-[302px]" data-name="Metric item">
                <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[4px] shadow-[0px_8px_20px_0px_rgba(112,121,143,0.12)]" />
                <div className="content-stretch flex flex-col gap-[24px] items-start p-[24px] relative w-full">
                  <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] min-w-full relative shrink-0 text-[#344054] text-[18px] w-[min-content] whitespace-pre-wrap">Total TRANSCO Substations</p>
                  <div className="content-stretch flex gap-[16px] items-end relative shrink-0 w-full" data-name="Number and chart">
                    <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px min-w-px relative" data-name="Number and badge">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[38px] relative shrink-0 text-[#101828] text-[30px] w-full whitespace-pre-wrap">300</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute bg-white left-[358px] rounded-[4px] top-[180px] w-[302px]" data-name="Metric item">
                <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[4px] shadow-[0px_8px_20px_0px_rgba(112,121,143,0.12)]" />
                <div className="content-stretch flex flex-col gap-[24px] items-start p-[24px] relative w-full">
                  <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] min-w-full relative shrink-0 text-[#344054] text-[18px] w-[min-content] whitespace-pre-wrap">Total DISCOM Substations</p>
                  <div className="content-stretch flex gap-[16px] items-end relative shrink-0 w-full" data-name="Number and chart">
                    <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px min-w-px relative" data-name="Number and badge">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[38px] relative shrink-0 text-[#101828] text-[30px] w-full whitespace-pre-wrap">600</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute bg-white left-[684px] rounded-[4px] top-[180px] w-[302px]" data-name="Metric item">
                <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[4px] shadow-[0px_8px_20px_0px_rgba(112,121,143,0.12)]" />
                <div className="content-stretch flex flex-col gap-[24px] items-start p-[24px] relative w-full">
                  <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] min-w-full relative shrink-0 text-[#344054] text-[18px] w-[min-content] whitespace-pre-wrap">Total DRE</p>
                  <div className="content-stretch flex gap-[16px] items-end relative shrink-0 w-full" data-name="Number and chart">
                    <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px min-w-px relative" data-name="Number and badge">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[38px] relative shrink-0 text-[#101828] text-[30px] w-full whitespace-pre-wrap">200</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute bg-white left-[1010px] rounded-[4px] top-[180px] w-[302px]" data-name="Metric item">
                <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[4px] shadow-[0px_8px_20px_0px_rgba(112,121,143,0.12)]" />
                <div className="content-stretch flex flex-col gap-[24px] items-start p-[24px] relative w-full">
                  <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] min-w-full relative shrink-0 text-[#344054] text-[18px] w-[min-content] whitespace-pre-wrap">Total Assets</p>
                  <div className="content-stretch flex gap-[16px] items-end relative shrink-0 w-full" data-name="Number and chart">
                    <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px min-w-px relative" data-name="Number and badge">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[38px] relative shrink-0 text-[#101828] text-[30px] w-full whitespace-pre-wrap">30,00,00</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute content-stretch flex flex-col items-start left-[32px] top-[404px] w-[1280px]" data-name="Horizontal tabs">
                <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                <div className="content-stretch flex gap-[12px] items-start relative shrink-0" data-name="Tabs">
                  <div className="h-[48px] relative shrink-0" data-name="_Tab button base">
                    <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                      <div className="content-stretch flex h-full items-center justify-center p-[12px] relative">
                        <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] relative shrink-0 text-[#667085] text-[16px]">Zones</p>
                      </div>
                    </div>
                  </div>
                  <div className="h-[48px] relative shrink-0" data-name="_Tab button base">
                    <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                      <div className="content-stretch flex h-full items-center justify-center p-[12px] relative">
                        <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] relative shrink-0 text-[#667085] text-[16px]">Circles</p>
                      </div>
                    </div>
                  </div>
                  <div className="h-[48px] relative shrink-0" data-name="_Tab button base">
                    <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                      <div className="content-stretch flex h-full items-center justify-center p-[12px] relative">
                        <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] relative shrink-0 text-[#667085] text-[16px]">Divisions</p>
                      </div>
                    </div>
                  </div>
                  <div className="h-[48px] relative shrink-0" data-name="_Tab button base">
                    <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                      <div className="content-stretch flex h-full items-center justify-center p-[12px] relative">
                        <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] relative shrink-0 text-[#667085] text-[16px]">Subdivisions</p>
                      </div>
                    </div>
                  </div>
                  <div className="h-[48px] relative shrink-0" data-name="_Tab button base">
                    <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                      <div className="content-stretch flex h-full items-center justify-center p-[12px] relative">
                        <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] relative shrink-0 text-[#667085] text-[16px]">TRANCO Substations</p>
                      </div>
                    </div>
                  </div>
                  <div className="h-[48px] relative shrink-0" data-name="_Tab button base">
                    <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                      <div className="content-stretch flex h-full items-center justify-center p-[12px] relative">
                        <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] relative shrink-0 text-[#667085] text-[16px]">DISCOM Substations</p>
                      </div>
                    </div>
                  </div>
                  <div className="h-[48px] relative shrink-0" data-name="_Tab button base">
                    <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                      <div className="content-stretch flex h-full items-center justify-center p-[12px] relative">
                        <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] relative shrink-0 text-[#667085] text-[16px]">DRE</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-[#eef4ff] h-[48px] relative shrink-0" data-name="_Tab button base">
                    <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                      <div className="content-stretch flex h-full items-center justify-center p-[12px] relative">
                        <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] relative shrink-0 text-[#6172f3] text-[16px]">Assets</p>
                      </div>
                    </div>
                    <div aria-hidden="true" className="absolute border-[#6172f3] border-b-2 border-solid inset-0 pointer-events-none" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute h-[392px] left-0 top-[616px] w-[1360px]" data-name="Section">
          <div className="absolute content-stretch flex flex-col gap-[24px] items-start left-0 px-[32px] top-0 w-[1360px]" data-name="Container">
            <div className="content-stretch flex items-start justify-between relative shrink-0 w-full" data-name="Content">
              <button className="cursor-pointer flex-[1_0_0] max-w-[400px] min-h-px min-w-px relative" data-name="Input dropdown">
                <div className="content-stretch flex flex-col gap-[8px] items-start max-w-[inherit] relative w-full">
                  <div className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full" data-name="Input with label">
                    <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#344054] text-[14px] text-left">Search</p>
                    <div className="bg-white relative rounded-[8px] shrink-0 w-full" data-name="Input">
                      <div className="flex flex-row items-center overflow-clip rounded-[inherit] size-full">
                        <div className="content-stretch flex items-center px-[14px] py-[10px] relative w-full">
                          <div className="content-stretch flex flex-[1_0_0] gap-[8px] items-center min-h-px min-w-px relative" data-name="Content">
                            <div className="overflow-clip relative shrink-0 size-[20px]" data-name="search-lg">
                              <div className="absolute inset-[12.5%]" data-name="Icon">
                                <div className="absolute inset-[-5.56%]">
                                  <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16.6667 16.6667">
                                    <path d={svgPaths.p3190da80} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                                  </svg>
                                </div>
                              </div>
                            </div>
                            <p className="flex-[1_0_0] font-['Figtree:Regular',sans-serif] font-normal leading-[24px] min-h-px min-w-px overflow-hidden relative text-[#667085] text-[16px] text-ellipsis text-left whitespace-nowrap">Search for assets</p>
                          </div>
                        </div>
                      </div>
                      <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px]" />
                    </div>
                  </div>
                  <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px] text-left w-full whitespace-pre-wrap">This is a hint text to help user.</p>
                </div>
              </button>
              <div className="content-stretch flex items-center relative shrink-0" data-name="Actions">
                <div className="content-stretch flex items-center relative shrink-0" data-name="Actions">
                  <div className="bg-white relative rounded-[8px] shrink-0" data-name="Buttons/Button">
                    <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                      <div className="content-stretch flex gap-[4px] items-center justify-center px-[14px] py-[10px] relative">
                        <div className="overflow-clip relative shrink-0 size-[20px]" data-name="share-01">
                          <div className="absolute inset-[12.5%]" data-name="Icon">
                            <div className="absolute inset-[-5.56%]">
                              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16.6667 16.6667">
                                <path d={svgPaths.p3c612c00} id="Icon" stroke="var(--stroke-0, #344054)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                              </svg>
                            </div>
                          </div>
                        </div>
                        <Text text="Export" additionalClassNames="px-[2px] shrink-0" />
                      </div>
                    </div>
                    <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[8px]" />
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white relative rounded-[12px] shrink-0 w-[1349px]" data-name="Table">
              <div className="content-stretch flex flex-col items-start overflow-clip relative rounded-[inherit] w-full">
                <div className="bg-white content-stretch flex items-start relative shrink-0 w-full" data-name="Content">
                  <div className="content-stretch flex flex-col items-start relative shrink-0 w-[124px]" data-name="Column">
                    <div className="bg-[#f9fafb] h-[44px] relative shrink-0 w-full" data-name="Table header cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center size-full">
                        <div className="content-stretch flex items-center px-[24px] py-[12px] relative size-full">
                          <div className="relative shrink-0" data-name="Table header">
                            <div className="flex flex-row items-center size-full">
                              <div className="content-stretch flex items-center relative">
                                <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[18px] relative shrink-0 text-[#475467] text-[12px]">Name</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center size-full">
                        <div className="content-stretch flex items-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#101828] text-[14px]">Kota</p>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center size-full">
                        <div className="content-stretch flex items-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#101828] text-[14px]">Jaipur</p>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center size-full">
                        <div className="content-stretch flex items-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#101828] text-[14px]">Bharatpur</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-col items-center relative shrink-0 w-[124px]" data-name="Column">
                    <div className="bg-[#f9fafb] h-[44px] relative shrink-0 w-full" data-name="Table header cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row justify-center size-full">
                        <div className="content-stretch flex items-start justify-center px-[24px] py-[12px] relative size-full">
                          <div className="relative shrink-0" data-name="Table header">
                            <div className="flex flex-row items-center size-full">
                              <div className="content-stretch flex items-center relative">
                                <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[18px] relative shrink-0 text-[#475467] text-[12px]">Asset ID</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">AL1234</p>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">JP1234</p>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">JD1234</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-col items-center relative shrink-0 w-[113px]" data-name="Column">
                    <div className="bg-[#f9fafb] h-[44px] relative shrink-0 w-full" data-name="Table header cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row justify-center size-full">
                        <div className="content-stretch flex items-start justify-center px-[24px] py-[12px] relative size-full">
                          <div className="relative shrink-0" data-name="Table header">
                            <div className="flex flex-row items-center size-full">
                              <div className="content-stretch flex gap-[4px] items-center relative">
                                <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[18px] relative shrink-0 text-[#475467] text-[12px]">Asset Type</p>
                                <div className="overflow-clip relative shrink-0 size-[16px]" data-name="filter-lines">
                                  <div className="absolute bottom-1/4 left-[12.5%] right-[12.5%] top-1/4" data-name="Icon">
                                    <div className="absolute inset-[-6.25%_-4.17%]">
                                      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 13 9">
                                        <path d={svgPaths.pf480500} id="Icon" stroke="var(--stroke-0, #475467)" strokeLinecap="round" strokeLinejoin="round" />
                                      </svg>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Pole</p>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Pole</p>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Pole</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-col items-center relative shrink-0 w-[124px]" data-name="Column">
                    <div className="bg-[#f9fafb] h-[44px] relative shrink-0 w-full" data-name="Table header cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row justify-center size-full">
                        <div className="content-stretch flex items-start justify-center px-[24px] py-[12px] relative size-full">
                          <div className="relative shrink-0" data-name="Table header">
                            <div className="flex flex-row items-center size-full">
                              <div className="content-stretch flex gap-[4px] items-center relative">
                                <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[18px] relative shrink-0 text-[#475467] text-[12px]">Zone</p>
                                <div className="overflow-clip relative shrink-0 size-[16px]" data-name="filter-lines">
                                  <div className="absolute bottom-1/4 left-[12.5%] right-[12.5%] top-1/4" data-name="Icon">
                                    <div className="absolute inset-[-6.25%_-4.17%]">
                                      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 13 9">
                                        <path d={svgPaths.pf480500} id="Icon" stroke="var(--stroke-0, #475467)" strokeLinecap="round" strokeLinejoin="round" />
                                      </svg>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Kota</p>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Kota</p>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Kota</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-col items-center relative shrink-0 w-[124px]" data-name="Column">
                    <div className="bg-[#f9fafb] h-[44px] relative shrink-0 w-full" data-name="Table header cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row justify-center size-full">
                        <div className="content-stretch flex items-start justify-center px-[24px] py-[12px] relative size-full">
                          <div className="relative shrink-0" data-name="Table header">
                            <div className="flex flex-row items-center size-full">
                              <div className="content-stretch flex gap-[4px] items-center relative">
                                <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[18px] relative shrink-0 text-[#475467] text-[12px]">Circle</p>
                                <div className="overflow-clip relative shrink-0 size-[16px]" data-name="filter-lines">
                                  <div className="absolute bottom-1/4 left-[12.5%] right-[12.5%] top-1/4" data-name="Icon">
                                    <div className="absolute inset-[-6.25%_-4.17%]">
                                      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 13 9">
                                        <path d={svgPaths.pf480500} id="Icon" stroke="var(--stroke-0, #475467)" strokeLinecap="round" strokeLinejoin="round" />
                                      </svg>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Kota</p>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Kota</p>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Kota</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-col items-center relative shrink-0 w-[124px]" data-name="Column">
                    <div className="bg-[#f9fafb] h-[44px] relative shrink-0 w-full" data-name="Table header cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row justify-center size-full">
                        <div className="content-stretch flex items-start justify-center px-[24px] py-[12px] relative size-full">
                          <div className="relative shrink-0" data-name="Table header">
                            <div className="flex flex-row items-center size-full">
                              <div className="content-stretch flex gap-[4px] items-center relative">
                                <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[18px] relative shrink-0 text-[#475467] text-[12px]">Division</p>
                                <div className="overflow-clip relative shrink-0 size-[16px]" data-name="filter-lines">
                                  <div className="absolute bottom-1/4 left-[12.5%] right-[12.5%] top-1/4" data-name="Icon">
                                    <div className="absolute inset-[-6.25%_-4.17%]">
                                      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 13 9">
                                        <path d={svgPaths.pf480500} id="Icon" stroke="var(--stroke-0, #475467)" strokeLinecap="round" strokeLinejoin="round" />
                                      </svg>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Gunta Shahpur</p>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Gunta Shahpur</p>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Gunta Shahpur</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-col items-center relative shrink-0 w-[124px]" data-name="Column">
                    <div className="bg-[#f9fafb] h-[44px] relative shrink-0 w-full" data-name="Table header cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row justify-center size-full">
                        <div className="content-stretch flex items-start justify-center px-[24px] py-[12px] relative size-full">
                          <div className="relative shrink-0" data-name="Table header">
                            <div className="flex flex-row items-center size-full">
                              <div className="content-stretch flex gap-[4px] items-center relative">
                                <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[18px] relative shrink-0 text-[#475467] text-[12px]">Subdivision</p>
                                <div className="overflow-clip relative shrink-0 size-[16px]" data-name="filter-lines">
                                  <div className="absolute bottom-1/4 left-[12.5%] right-[12.5%] top-1/4" data-name="Icon">
                                    <div className="absolute inset-[-6.25%_-4.17%]">
                                      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 13 9">
                                        <path d={svgPaths.pf480500} id="Icon" stroke="var(--stroke-0, #475467)" strokeLinecap="round" strokeLinejoin="round" />
                                      </svg>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Gunta Shahpur</p>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Gunta Shahpur</p>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Gunta Shahpur</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-col items-center relative shrink-0 w-[124px]" data-name="Column">
                    <div className="bg-[#f9fafb] h-[44px] relative shrink-0 w-full" data-name="Table header cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row justify-center size-full">
                        <div className="content-stretch flex items-start justify-center px-[24px] py-[12px] relative size-full">
                          <div className="relative shrink-0" data-name="Table header">
                            <div className="flex flex-row items-center size-full">
                              <div className="content-stretch flex gap-[4px] items-center relative">
                                <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[18px] relative shrink-0 text-[#475467] text-[12px]">TRANCO Substation</p>
                                <div className="overflow-clip relative shrink-0 size-[16px]" data-name="filter-lines">
                                  <div className="absolute bottom-1/4 left-[12.5%] right-[12.5%] top-1/4" data-name="Icon">
                                    <div className="absolute inset-[-6.25%_-4.17%]">
                                      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 13 9">
                                        <path d={svgPaths.pf480500} id="Icon" stroke="var(--stroke-0, #475467)" strokeLinecap="round" strokeLinejoin="round" />
                                      </svg>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Gunta Shahpur</p>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Gunta Shahpur</p>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Gunta Shahpur</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-col items-center relative shrink-0 w-[136px]" data-name="Column">
                    <div className="bg-[#f9fafb] h-[44px] relative shrink-0 w-full" data-name="Table header cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row justify-center size-full">
                        <div className="content-stretch flex items-start justify-center px-[24px] py-[12px] relative size-full">
                          <div className="relative shrink-0" data-name="Table header">
                            <div className="flex flex-row items-center size-full">
                              <div className="content-stretch flex gap-[4px] items-center relative">
                                <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[18px] relative shrink-0 text-[#475467] text-[12px]">DISCOM Substation</p>
                                <div className="overflow-clip relative shrink-0 size-[16px]" data-name="filter-lines">
                                  <div className="absolute bottom-1/4 left-[12.5%] right-[12.5%] top-1/4" data-name="Icon">
                                    <div className="absolute inset-[-6.25%_-4.17%]">
                                      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 13 9">
                                        <path d={svgPaths.pf480500} id="Icon" stroke="var(--stroke-0, #475467)" strokeLinecap="round" strokeLinejoin="round" />
                                      </svg>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Gunta Shahpur</p>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Gunta Shahpur</p>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Gunta Shahpur</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-col items-center relative shrink-0 w-[160px]" data-name="Column">
                    <div className="bg-[#f9fafb] h-[44px] relative shrink-0 w-full" data-name="Table header cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row justify-center size-full">
                        <div className="content-stretch flex items-start justify-center px-[24px] py-[12px] relative size-full">
                          <div className="relative shrink-0" data-name="Table header">
                            <div className="flex flex-row items-center size-full">
                              <div className="content-stretch flex gap-[4px] items-center relative">
                                <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[18px] relative shrink-0 text-[#475467] text-[12px]">Feeder</p>
                                <div className="overflow-clip relative shrink-0 size-[16px]" data-name="filter-lines">
                                  <div className="absolute bottom-1/4 left-[12.5%] right-[12.5%] top-1/4" data-name="Icon">
                                    <div className="absolute inset-[-6.25%_-4.17%]">
                                      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 13 9">
                                        <path d={svgPaths.pf480500} id="Icon" stroke="var(--stroke-0, #475467)" strokeLinecap="round" strokeLinejoin="round" />
                                      </svg>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Gunta Feeder</p>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Gunta Feeder</p>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">Gunta Feeder</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-col items-start relative shrink-0 w-[72px]" data-name="Column">
                    <div className="bg-[#f9fafb] h-[44px] relative shrink-0 w-full">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center size-full">
                        <div className={!false && !false && ["White", "Gray"].includes("Gray") ? "size-full" : (false && !false && "Gray" === "White") || (!false && false && "Gray" === "White") || (false && !false && "Gray" === "Gray") || (!false && false && "Gray" === "Gray") ? "content-stretch flex h-full items-center px-[24px] py-[12px] relative" : "content-stretch flex gap-[12px] h-full items-center px-[24px] py-[12px] relative"}>
                          {false && ((false && "Gray" === "White") || (!false && "Gray" === "White") || (false && "Gray" === "Gray") || (!false && "Gray" === "Gray")) && <Checkbox className="relative shrink-0" size="md" />}
                          {false && ((false && "Gray" === "White") || (!false && "Gray" === "White") || (false && "Gray" === "Gray") || (!false && "Gray" === "Gray")) && (
                            <div className="relative shrink-0" data-name="Table header">
                              <div className="flex flex-row items-center size-full">
                                <div className={`content-stretch flex items-center relative ${false && !false && ["White", "Gray"].includes("Gray") ? "" : "gap-[4px]"}`}>
                                  <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[18px] relative shrink-0 text-[#475467] text-[12px]">Company</p>
                                  {false && false && ["White", "Gray"].includes("Gray") && (
                                    <div className="overflow-clip relative shrink-0 size-[16px]" data-name="arrow-down">
                                      <div className="absolute inset-[20.83%]" data-name="Icon">
                                        <div className="absolute inset-[-7.14%]">
                                          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
                                            <path d="M8 1V15M8 15L15 8M8 15L1 8" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                                          </svg>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex gap-[4px] items-center justify-center p-[16px] relative size-full">
                          <div className="relative rounded-[8px] shrink-0" data-name="Buttons/Button">
                            <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                              <div className="content-stretch flex items-center justify-center p-[10px] relative">
                                <div className="overflow-clip relative shrink-0 size-[20px]" data-name="marker-pin-01">
                                  <div className="absolute inset-[8.33%_16.67%]" data-name="Icon">
                                    <div className="absolute inset-[-5%_-6.25%]">
                                      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 15 18.3333">
                                        <g id="Icon">
                                          <path d={svgPaths.p2e4bfe80} stroke="var(--stroke-0, #475467)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                                          <path d={svgPaths.p262ef680} stroke="var(--stroke-0, #475467)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                                        </g>
                                      </svg>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex gap-[4px] items-center justify-center p-[16px] relative size-full">
                          <div className="relative rounded-[8px] shrink-0" data-name="Buttons/Button">
                            <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                              <div className="content-stretch flex items-center justify-center p-[10px] relative">
                                <div className="overflow-clip relative shrink-0 size-[20px]" data-name="marker-pin-01">
                                  <div className="absolute inset-[8.33%_16.67%]" data-name="Icon">
                                    <div className="absolute inset-[-5%_-6.25%]">
                                      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 15 18.3333">
                                        <g id="Icon">
                                          <path d={svgPaths.p2e4bfe80} stroke="var(--stroke-0, #475467)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                                          <path d={svgPaths.p262ef680} stroke="var(--stroke-0, #475467)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                                        </g>
                                      </svg>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="flex flex-row items-center justify-center size-full">
                        <div className="content-stretch flex gap-[4px] items-center justify-center p-[16px] relative size-full">
                          <div className="relative rounded-[8px] shrink-0" data-name="Buttons/Button">
                            <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                              <div className="content-stretch flex items-center justify-center p-[10px] relative">
                                <div className="overflow-clip relative shrink-0 size-[20px]" data-name="marker-pin-01">
                                  <div className="absolute inset-[8.33%_16.67%]" data-name="Icon">
                                    <div className="absolute inset-[-5%_-6.25%]">
                                      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 15 18.3333">
                                        <g id="Icon">
                                          <path d={svgPaths.p2e4bfe80} stroke="var(--stroke-0, #475467)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                                          <path d={svgPaths.p262ef680} stroke="var(--stroke-0, #475467)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                                        </g>
                                      </svg>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <Pagination className="relative shrink-0 w-full" shape="Circle" type="Card default" />
              </div>
              <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[12px] shadow-[0px_2px_4px_0px_rgba(112,120,143,0.16)]" />
            </div>
          </div>
        </div>
        <div className="absolute left-[36px] top-[500px] w-[1292px]" data-name="Section header">
          <div className="content-stretch flex flex-col gap-[20px] isolate items-start relative w-full">
            <div className="content-stretch flex gap-[16px] items-start relative shrink-0 w-full z-[2]" data-name="Content">
              <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start justify-center min-h-px min-w-px relative self-stretch" data-name="Text and supporting text">
                <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] relative shrink-0 text-[#101828] text-[18px] w-full whitespace-pre-wrap">Network Details</p>
              </div>
            </div>
            <div className="h-px relative shrink-0 w-full z-[1]" data-name="Divider">
              <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 1292 1">
                <path clipRule="evenodd" d="M1292 1H0V0H1292V1Z" fill="var(--fill-0, #EAECF0)" fillRule="evenodd" id="Divider" />
              </svg>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute inset-[0_0_-6px_0]" data-name="Command bar">
        <div className="flex flex-col items-center justify-center size-full">
          <div className="content-stretch flex flex-col items-center justify-center pb-[96px] pt-[32px] px-[32px] relative size-full">
            <div className="absolute backdrop-blur-[8px] inset-0" data-name="Background overlay">
              <div className="absolute bg-black inset-0 opacity-70" data-name="Background overlay" />
            </div>
          </div>
        </div>
      </div>
      <div className="absolute bg-white content-stretch flex flex-col gap-[24px] h-[3196px] items-start right-0 top-0 w-[1080px]">
        <div className="bg-white relative shrink-0 w-full" data-name="_Slide out menu header">
          <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
          <div className="content-stretch flex flex-col items-start pb-[16px] relative w-full">
            <div className="relative shrink-0 w-full" data-name="Content">
              <div className="content-stretch flex flex-col gap-[20px] items-start px-[16px] relative w-full">
                <div className="content-stretch flex gap-[16px] items-start pt-[24px] relative shrink-0 w-full" data-name="Heading">
                  <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-h-px min-w-px relative whitespace-pre-wrap" data-name="Text and supporting text">
                    <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[30px] relative shrink-0 text-[#101828] text-[20px] w-full">Pratipura Substation</p>
                    <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px] w-full">Substation</p>
                  </div>
                </div>
                <div className="bg-[#f9fafb] relative rounded-[10px] shrink-0 w-full" data-name="Horizontal tabs">
                  <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[10px]" />
                  <div className="flex flex-row items-center justify-center size-full">
                    <div className="content-stretch flex gap-[4px] items-center justify-center p-[4px] relative w-full">
                      <div className="bg-white flex-[1_0_0] h-[36px] min-h-px min-w-px relative rounded-[6px] shadow-[0px_4px_12px_0px_rgba(112,121,143,0.12)]" data-name="_Tab button base">
                        <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                          <Text text="General" additionalClassNames="px-[12px] py-[8px] size-full" />
                        </div>
                      </div>
                      <div className="flex-[1_0_0] h-[36px] min-h-px min-w-px relative rounded-[6px]" data-name="_Tab button base">
                        <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                          <div className="content-stretch flex items-center justify-center px-[12px] py-[8px] relative size-full">
                            <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#667085] text-[14px]">Tech</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex-[1_0_0] h-[36px] min-h-px min-w-px relative rounded-[6px]" data-name="_Tab button base">
                        <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                          <div className="content-stretch flex items-center justify-center px-[12px] py-[8px] relative size-full">
                            <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#667085] text-[14px]">Connections</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="absolute right-[16px] rounded-[8px] size-[40px] top-[12px]" data-name="Button close X">
                  <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                    <div className="content-stretch flex items-center justify-center p-[8px] relative size-full">
                      <div className="overflow-clip relative shrink-0 size-[20px]" data-name="x-close">
                        <div className="absolute inset-1/4" data-name="Icon">
                          <div className="absolute inset-[-8.33%]">
                            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 11.6667 11.6667">
                              <path d={svgPaths.p3f40eb80} id="Icon" stroke="var(--stroke-0, #98A2B3)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white content-stretch flex gap-[16px] h-[3014px] items-start pl-[24px] relative shrink-0 w-[1080px]">
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[24px] items-start min-h-px min-w-px relative">
            <div className="content-stretch flex flex-col gap-[24px] items-start pb-[24px] relative shrink-0 w-full">
              <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
              <div className="content-stretch flex gap-[12px] items-center relative shrink-0 w-full">
                <div className="bg-[#eef4ff] relative rounded-[6px] shrink-0 size-[32px]" data-name="Featured icon">
                  <div className="absolute left-[8px] overflow-clip size-[16px] top-[8px]" data-name="info-square">
                    <div className="absolute inset-[12.5%]" data-name="Icon">
                      <div className="absolute inset-[-5.56%]">
                        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 13.3333 13.3333">
                          <path d={svgPaths.p1a7e2800} id="Icon" stroke="var(--stroke-0, #6172F3)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33333" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
                <p className="flex-[1_0_0] font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] min-h-px min-w-px relative text-[#101828] text-[16px] whitespace-pre-wrap">General</p>
              </div>
              <div className="bg-white relative rounded-[12px] shrink-0 w-full">
                <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[12px]" />
                <div className="content-stretch flex flex-col gap-[32px] items-start px-[24px] py-[32px] relative w-full">
                  <div className="content-stretch flex items-center pb-[8px] relative shrink-0 w-full">
                    <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                    <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[18px] relative shrink-0 text-[#475467] text-[12px] w-[350px] whitespace-pre-wrap">General</p>
                  </div>
                  <div className="content-stretch flex gap-[32px] items-start pb-[16px] relative shrink-0 w-full">
                    <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                    <div className="content-stretch flex flex-[1_0_0] items-start min-h-px min-w-px relative">
                      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                        <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#182230] text-[14px] w-[104px] whitespace-pre-wrap">Geo</p>
                        <div className="content-stretch flex gap-[8px] items-center relative shrink-0">
                          <div className="relative shrink-0" data-name="Buttons/Button">
                            <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                              <div className="content-stretch flex gap-[8px] items-center justify-center relative">
                                <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[14px] text-black">27.167943, 75.730096</p>
                              </div>
                            </div>
                          </div>
                          <div className="bg-[#f9fafb] content-stretch flex items-center p-[4px] relative rounded-[4px] shrink-0">
                            <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[4px]" />
                            <div className="overflow-clip relative shrink-0 size-[16px]" data-name="copy-06">
                              <div className="absolute inset-[12.5%]" data-name="Icon">
                                <div className="absolute inset-[-5.42%]">
                                  <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 13.3 13.3">
                                    <path d={svgPaths.p136bc180} id="Icon" stroke="var(--stroke-0, #182230)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.3" />
                                  </svg>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="content-stretch flex flex-[1_0_0] items-start min-h-px min-w-px relative">
                      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                        <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#182230] text-[14px] w-[104px] whitespace-pre-wrap">Asset ID</p>
                        <div className="content-stretch flex items-center relative shrink-0" data-name="Text and icon">
                          <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[14px] text-black">SS/3311/01</p>
                        </div>
                      </div>
                    </div>
                    <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] h-[48px] items-start min-h-px min-w-px relative" data-name="Label and text">
                      <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#182230] text-[14px] w-[140px] whitespace-pre-wrap">Substation Code</p>
                      <div className="content-stretch flex items-center relative shrink-0" data-name="Text and icon">
                        <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[14px] text-black">123</p>
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex items-start pb-[16px] relative shrink-0 w-full">
                    <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                    <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                      <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#182230] text-[14px] w-[104px] whitespace-pre-wrap">Incoming asset</p>
                      <div className="content-stretch flex gap-[8px] items-center relative shrink-0 w-full" data-name="Text and icon">
                        <div className="content-stretch flex items-start relative shrink-0">
                          <div className="relative shrink-0" data-name="Buttons/Button">
                            <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                              <div className="content-stretch flex gap-[8px] items-center justify-center relative">
                                <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[14px] text-black">33kV Prithipura Feeder</p>
                              </div>
                            </div>
                          </div>
                          <div className="relative shrink-0" data-name="Buttons/Button">
                            <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                              <div className="content-stretch flex gap-[8px] items-center justify-center relative">
                                <ul className="block font-['Figtree:SemiBold',sans-serif] font-semibold leading-[0] relative shrink-0 text-[14px] text-black whitespace-nowrap">
                                  <li className="list-disc ms-[21px] whitespace-pre-wrap">
                                    <span className="leading-[20px]">1234567</span>
                                  </li>
                                </ul>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="relative shrink-0" data-name="Buttons/Button">
                          <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                            <div className="content-stretch flex gap-[8px] items-center justify-center" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex items-start relative shrink-0 w-full">
                    <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[204px]" data-name="Label and text">
                      <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#182230] text-[14px] w-[140px] whitespace-pre-wrap">Images</p>
                      <div className="content-stretch flex flex-col gap-[8px] items-start justify-center relative shrink-0 w-full">
                        <div className="content-stretch flex gap-[16px] items-start relative shrink-0 w-full">
                          <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-name="Mask group">
                            <div className="bg-white col-1 content-stretch flex flex-col items-start ml-0 mt-0 relative rounded-[4px] row-1 size-[84px]" data-name="File upload">
                              <div className="bg-[#fb0000] h-[80px] relative rounded-[12px] shrink-0 w-full" data-name="_File upload base">
                                <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[12px]" />
                                <div className="flex flex-col items-center size-full">
                                  <div className="content-stretch flex flex-col items-center px-[24px] py-[16px] size-full" />
                                </div>
                              </div>
                            </div>
                            <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-[-7.35px] mt-[100.8px] place-items-start relative row-1" data-name="Mask group">
                              <div className="col-1 ml-0 mt-0 relative rounded-[4px] row-1 size-[84px]" data-name="File upload">
                                <div aria-hidden="true" className="absolute inset-0 pointer-events-none rounded-[4px]">
                                  <div className="absolute bg-white inset-0 rounded-[4px]" />
                                  <img alt="" className="absolute max-w-none object-cover rounded-[4px] size-full" src={imgFileUpload} />
                                </div>
                                <div className="content-stretch flex flex-col items-start relative size-full">
                                  <div className="bg-[#fb0000] flex-[1_0_0] min-h-px min-w-px relative rounded-[12px] w-full" data-name="_File upload base">
                                    <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[12px]" />
                                    <div className="flex flex-col items-center size-full">
                                      <div className="content-stretch flex flex-col items-center px-[24px] py-[16px] size-full" />
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div className="col-1 h-[84px] ml-[-26.25px] mt-[-100.8px] rounded-[4px] row-1 w-[150.15px]" data-name="image 2" />
                            </div>
                            <div className="col-1 h-[84px] ml-0 mt-0 relative rounded-[4px] row-1 w-[126px]">
                              <div className="absolute left-0 size-[84px] top-0" data-name="image">
                                <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
                                  <img alt="" className="absolute max-w-none object-cover size-full" src={imgImage} />
                                  <div className="absolute inset-0 overflow-hidden">
                                    <img alt="" className="absolute h-full left-[-48.64%] max-w-none top-0 w-[219.97%]" src={imgFileUpload} />
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="overflow-clip relative rounded-[4px] shrink-0 size-[84px]">
                            <div className="absolute contents left-0 top-0" data-name="Mask group">
                              <div className="absolute bg-white left-0 rounded-[4px] size-[84px] top-0" data-name="File upload">
                                <div className="content-stretch flex flex-col items-start relative size-full">
                                  <div className="bg-[#fb0000] relative rounded-[12px] shrink-0 w-full" data-name="_File upload base">
                                    <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[12px]" />
                                    <div className="flex flex-col items-center size-full">
                                      <div className="content-stretch flex flex-col items-center px-[24px] py-[16px] w-full" />
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div className="absolute left-[-9px] rounded-[4px] size-[97px] top-[-7px]" data-name="image">
                                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[4px] size-full" src={imgImage} />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex items-center pb-[8px] relative shrink-0 w-full">
                    <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                    <p className="flex-[1_0_0] font-['Figtree:SemiBold',sans-serif] font-semibold leading-[18px] min-h-px min-w-px relative text-[#475467] text-[12px] whitespace-pre-wrap">Other Details</p>
                  </div>
                  <div className="content-stretch flex gap-[32px] items-start pb-[16px] relative shrink-0 w-full">
                    <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                    <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                      <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#182230] text-[14px] w-[128px] whitespace-pre-wrap">Area</p>
                      <div className="content-stretch flex items-center relative shrink-0" data-name="Text and icon">
                        <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[14px] text-black">2500 sq.ft</p>
                      </div>
                    </div>
                    <div className="content-stretch flex flex-[1_0_0] items-start min-h-px min-w-px relative">
                      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                        <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#182230] text-[14px] w-[117px] whitespace-pre-wrap">Commission Year</p>
                        <div className="content-stretch flex items-center relative shrink-0" data-name="Text and icon">
                          <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[14px] text-black">2020</p>
                        </div>
                      </div>
                    </div>
                    <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                      <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#182230] text-[14px]">Fencing</p>
                      <div className="content-stretch flex items-center relative shrink-0" data-name="Text and icon">
                        <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[14px] text-black">10 MVA</p>
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex gap-[32px] items-start relative shrink-0 w-full">
                    <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[304px]" data-name="Label and text">
                      <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#182230] text-[14px]">JEN Sub - Office</p>
                      <div className="content-stretch flex items-center relative shrink-0" data-name="Text and icon">
                        <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[14px] text-black">Yes</p>
                      </div>
                    </div>
                    <div className="content-stretch flex flex-col gap-[8px] items-start leading-[20px] relative shrink-0 text-[14px] w-[304px]">
                      <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#182230]">Office Name</p>
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold relative shrink-0 text-black">Adarsh Nagar Substation, Jaipur</p>
                    </div>
                  </div>
                  <div className="content-stretch flex items-center pb-[8px] relative shrink-0 w-full">
                    <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                    <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[18px] relative shrink-0 text-[#475467] text-[12px] w-[350px] whitespace-pre-wrap">Administration</p>
                  </div>
                  <div className="content-stretch flex gap-[32px] items-start relative shrink-0 w-full">
                    <div className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-[304px]" data-name="Label and text">
                      <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] min-w-full relative shrink-0 text-[#182230] text-[14px] w-[min-content] whitespace-pre-wrap">Officer In-charge</p>
                      <div className="content-stretch flex items-start relative shrink-0">
                        <div className="relative shrink-0" data-name="Buttons/Button">
                          <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                            <div className="content-stretch flex gap-[8px] items-center justify-center relative">
                              <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[14px] text-black">Rajesh Kumar</p>
                            </div>
                          </div>
                        </div>
                        <div className="relative shrink-0" data-name="Buttons/Button">
                          <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                            <div className="content-stretch flex gap-[8px] items-center justify-center relative">
                              <ul className="block font-['Figtree:SemiBold',sans-serif] font-semibold leading-[0] relative shrink-0 text-[14px] text-black whitespace-nowrap">
                                <li className="list-disc ms-[21px] whitespace-pre-wrap">
                                  <span className="leading-[20px]">JE, Prithipura</span>
                                </li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-[304px]" data-name="Label and text">
                      <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] min-w-full relative shrink-0 text-[#182230] text-[14px] w-[min-content] whitespace-pre-wrap">Contact</p>
                      <div className="relative shrink-0" data-name="Buttons/Button">
                        <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                          <div className="content-stretch flex gap-[8px] items-center justify-center relative">
                            <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[14px] text-black">+91 9876543210</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[24px] items-start pb-[24px] relative shrink-0 w-full">
              <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
              <div className="content-stretch flex gap-[12px] items-center relative shrink-0 w-full">
                <div className="bg-[#eef4ff] relative rounded-[6px] shrink-0 size-[32px]" data-name="Featured icon">
                  <div className="absolute left-[8px] overflow-clip size-[16px] top-[8px]" data-name="cpu-chip-02">
                    <div className="absolute inset-[8.33%]" data-name="Icon">
                      <div className="absolute inset-[-5%]">
                        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 14.6667 14.6667">
                          <path d={svgPaths.p1226b000} id="Icon" stroke="var(--stroke-0, #6172F3)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33333" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
                <p className="flex-[1_0_0] font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] min-h-px min-w-px relative text-[#101828] text-[16px] whitespace-pre-wrap">Tech Details</p>
              </div>
              <div className="bg-white content-stretch flex flex-col gap-[32px] items-start px-[24px] py-[32px] relative rounded-[12px] shrink-0 w-[1048px]">
                <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[12px]" />
                <div className="content-stretch flex items-center pb-[8px] relative shrink-0 w-full">
                  <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                  <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[18px] relative shrink-0 text-[#475467] text-[12px] w-[350px] whitespace-pre-wrap">Tech Specification</p>
                </div>
                <div className="content-stretch flex gap-[32px] items-start pb-[16px] relative shrink-0 w-full">
                  <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                  <div className="content-stretch flex flex-[1_0_0] items-start min-h-px min-w-px relative">
                    <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                      <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#182230] text-[14px] w-[128px] whitespace-pre-wrap">Incoming Voltage</p>
                      <div className="content-stretch flex items-center relative shrink-0" data-name="Text and icon">
                        <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[14px] text-black">33 kV</p>
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-[1_0_0] items-start min-h-px min-w-px relative">
                    <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                      <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#182230] text-[14px] w-[117px] whitespace-pre-wrap">Outgoing Voltage</p>
                      <div className="content-stretch flex items-center relative shrink-0" data-name="Text and icon">
                        <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[14px] text-black">11 kV</p>
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                    <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#182230] text-[14px] w-[140px] whitespace-pre-wrap">Capacity</p>
                    <div className="content-stretch flex items-center relative shrink-0" data-name="Text and icon">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[14px] text-black">10 MVA</p>
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex items-center pb-[8px] relative shrink-0 w-full">
                  <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                  <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[18px] relative shrink-0 text-[#475467] text-[12px] w-[350px] whitespace-pre-wrap">Device Details</p>
                </div>
                <div className="content-stretch flex flex-col items-start relative shrink-0 w-full">
                  <div className="content-stretch flex flex-col gap-[32px] items-start relative shrink-0 w-full">
                    <div className="content-stretch flex items-center justify-between pb-[32px] relative shrink-0 w-full">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[0] relative shrink-0 text-[#101828] text-[0px]">
                        <span className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] text-[14px] text-black">Incoming Feeder</span>
                        <span className="leading-[20px] text-[14px]">{` `}</span>
                        <span className="font-['Figtree:Regular',sans-serif] font-normal leading-[18px] text-[12px]">(04)</span>
                      </p>
                      <div className="overflow-clip relative shrink-0 size-[20px]" data-name="chevron-right">
                        <div className="absolute bottom-1/4 left-[37.5%] right-[37.5%] top-1/4" data-name="Icon">
                          <div className="absolute inset-[-6.65%_-13.3%]">
                            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 6.33 11.33">
                              <path d={svgPaths.p2727296} id="Icon" stroke="var(--stroke-0, #98A2B3)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="content-stretch flex items-center justify-between pb-[32px] relative shrink-0 w-full">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[0] relative shrink-0 text-[#101828] text-[0px]">
                        <span className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] text-[14px] text-black">Busbar</span>
                        <span className="leading-[20px] text-[14px]">{` `}</span>
                        <span className="font-['Figtree:Regular',sans-serif] font-normal leading-[18px] text-[12px]">(02)</span>
                      </p>
                      <div className="overflow-clip relative shrink-0 size-[20px]" data-name="chevron-right">
                        <div className="absolute bottom-1/4 left-[37.5%] right-[37.5%] top-1/4" data-name="Icon">
                          <div className="absolute inset-[-6.65%_-13.3%]">
                            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 6.33 11.33">
                              <path d={svgPaths.p2727296} id="Icon" stroke="var(--stroke-0, #98A2B3)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="content-stretch flex items-center justify-between pb-[32px] relative shrink-0 w-full">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[0] relative shrink-0 text-[#101828] text-[0px]">
                        <span className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] text-[14px] text-black">Bus Coupler</span>
                        <span className="leading-[20px] text-[14px]">{` `}</span>
                        <span className="font-['Figtree:Regular',sans-serif] font-normal leading-[18px] text-[12px]">(01)</span>
                      </p>
                      <div className="overflow-clip relative shrink-0 size-[20px]" data-name="chevron-right">
                        <div className="absolute bottom-1/4 left-[37.5%] right-[37.5%] top-1/4" data-name="Icon">
                          <div className="absolute inset-[-6.65%_-13.3%]">
                            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 6.33 11.33">
                              <path d={svgPaths.p2727296} id="Icon" stroke="var(--stroke-0, #98A2B3)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="content-stretch flex items-center justify-between pb-[32px] relative shrink-0 w-full">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[0] relative shrink-0 text-[#101828] text-[0px]">
                        <span className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] text-[14px] text-black">HV Bay (Power Transformer)</span>
                        <span className="leading-[20px] text-[14px]">{` `}</span>
                        <span className="font-['Figtree:Regular',sans-serif] font-normal leading-[18px] text-[12px]">(02)</span>
                      </p>
                      <div className="overflow-clip relative shrink-0 size-[20px]" data-name="chevron-right">
                        <div className="absolute bottom-1/4 left-[37.5%] right-[37.5%] top-1/4" data-name="Icon">
                          <div className="absolute inset-[-6.65%_-13.3%]">
                            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 6.33 11.33">
                              <path d={svgPaths.p2727296} id="Icon" stroke="var(--stroke-0, #98A2B3)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="content-stretch flex items-center justify-between pb-[32px] relative shrink-0 w-full">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[0] relative shrink-0 text-[#101828] text-[0px]">
                        <span className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] text-[14px] text-black">Power Transformer</span>
                        <span className="leading-[20px] text-[14px]">{` `}</span>
                        <span className="font-['Figtree:Regular',sans-serif] font-normal leading-[18px] text-[12px]">(02)</span>
                      </p>
                      <div className="overflow-clip relative shrink-0 size-[20px]" data-name="chevron-right">
                        <div className="absolute bottom-1/4 left-[37.5%] right-[37.5%] top-1/4" data-name="Icon">
                          <div className="absolute inset-[-6.65%_-13.3%]">
                            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 6.33 11.33">
                              <path d={svgPaths.p2727296} id="Icon" stroke="var(--stroke-0, #98A2B3)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="content-stretch flex items-center justify-between pb-[32px] relative shrink-0 w-full">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="content-stretch flex flex-[1_0_0] items-center justify-between min-h-px min-w-px relative">
                        <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[0] relative shrink-0 text-[#101828] text-[0px]">
                          <span className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] text-[14px] text-black">LV Bay (Power Transformer)</span>
                          <span className="leading-[20px] text-[14px]">{` `}</span>
                          <span className="font-['Figtree:Regular',sans-serif] font-normal leading-[18px] text-[12px]">(02)</span>
                        </p>
                        <div className="overflow-clip relative shrink-0 size-[20px]" data-name="chevron-right">
                          <div className="absolute bottom-1/4 left-[37.5%] right-[37.5%] top-1/4" data-name="Icon">
                            <div className="absolute inset-[-6.65%_-13.3%]">
                              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 6.33 11.33">
                                <path d={svgPaths.p2727296} id="Icon" stroke="var(--stroke-0, #98A2B3)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33" />
                              </svg>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="content-stretch flex items-center justify-between pb-[32px] relative shrink-0 w-full">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <div className="content-stretch flex flex-[1_0_0] items-center justify-between min-h-px min-w-px relative">
                        <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[0] relative shrink-0 text-[#101828] text-[0px]">
                          <span className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] text-[14px] text-black">Busbar</span>
                          <span className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[18px] text-[12px] text-black">{` `}</span>
                          <span className="font-['Figtree:Regular',sans-serif] font-normal leading-[18px] text-[12px]">(03)</span>
                        </p>
                        <div className="overflow-clip relative shrink-0 size-[20px]" data-name="chevron-right">
                          <div className="absolute bottom-1/4 left-[37.5%] right-[37.5%] top-1/4" data-name="Icon">
                            <div className="absolute inset-[-6.65%_-13.3%]">
                              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 6.33 11.33">
                                <path d={svgPaths.p2727296} id="Icon" stroke="var(--stroke-0, #98A2B3)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33" />
                              </svg>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="content-stretch flex items-center justify-between pb-[32px] relative shrink-0 w-full">
                      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                      <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[0] relative shrink-0 text-[#101828] text-[0px]">
                        <span className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] text-[14px] text-black">Busbar Coupler</span>
                        <span className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[18px] text-[12px] text-black">{` `}</span>
                        <span className="font-['Figtree:Regular',sans-serif] font-normal leading-[18px] text-[12px]">(02)</span>
                      </p>
                      <div className="overflow-clip relative shrink-0 size-[20px]" data-name="chevron-right">
                        <div className="absolute bottom-1/4 left-[37.5%] right-[37.5%] top-1/4" data-name="Icon">
                          <div className="absolute inset-[-6.65%_-13.3%]">
                            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 6.33 11.33">
                              <path d={svgPaths.p2727296} id="Icon" stroke="var(--stroke-0, #98A2B3)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="content-stretch flex items-start justify-between relative shrink-0 w-full">
                      <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[0] relative shrink-0 text-[#101828] text-[0px]">
                        <span className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] text-[14px] text-black">Outgoing Feeder</span>
                        <span className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[18px] text-[12px] text-black">{` `}</span>
                        <span className="font-['Figtree:Regular',sans-serif] font-normal leading-[18px] text-[12px]">(24)</span>
                      </p>
                      <div className="overflow-clip relative shrink-0 size-[20px]" data-name="chevron-right">
                        <div className="absolute bottom-1/4 left-[37.5%] right-[37.5%] top-1/4" data-name="Icon">
                          <div className="absolute inset-[-6.65%_-13.3%]">
                            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 6.33 11.33">
                              <path d={svgPaths.p2727296} id="Icon" stroke="var(--stroke-0, #98A2B3)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0 w-full">
              <div className="content-stretch flex gap-[12px] items-center relative shrink-0 w-full">
                <div className="bg-[#eef4ff] relative rounded-[6px] shrink-0 size-[32px]" data-name="Featured icon">
                  <div className="absolute left-[8px] overflow-clip size-[16px] top-[8px]" data-name="link-04">
                    <div className="absolute inset-[29.17%_8.33%]" data-name="Icon">
                      <div className="absolute inset-[-10%_-5%]">
                        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 14.6667 8">
                          <path d={svgPaths.p154d05e0} id="Icon" stroke="var(--stroke-0, #6172F3)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33333" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
                <p className="flex-[1_0_0] font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] min-h-px min-w-px relative text-[#101828] text-[16px] whitespace-pre-wrap">Connections</p>
              </div>
              <div className="bg-white content-stretch flex flex-col gap-[32px] items-start px-[24px] py-[32px] relative rounded-[12px] shrink-0 w-[1048px]">
                <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[12px]" />
                <div className="content-stretch flex items-center pb-[8px] relative shrink-0 w-full">
                  <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                  <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[18px] relative shrink-0 text-[#475467] text-[12px] w-[350px] whitespace-pre-wrap">Upstream Assets</p>
                </div>
                <div className="content-stretch flex items-start pb-[16px] relative shrink-0 w-full">
                  <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                  <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                    <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] min-w-full relative shrink-0 text-[#182230] text-[14px] w-[min-content] whitespace-pre-wrap">220 kV / 66 kV Substation</p>
                    <div className="content-stretch flex items-center relative shrink-0" data-name="Text and icon">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[14px] text-black w-[237px] whitespace-pre-wrap">Janakpuri 220/66 kV Substation</p>
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex items-start pb-[16px] relative shrink-0 w-full">
                  <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                  <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                    <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#182230] text-[14px] w-[117px] whitespace-pre-wrap">DRE</p>
                    <div className="content-stretch flex items-center relative shrink-0" data-name="Text and icon">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[14px] text-black">Big Electric Pvt. Ltd</p>
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex items-center pb-[8px] relative shrink-0 w-full">
                  <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                  <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[18px] relative shrink-0 text-[#475467] text-[12px] w-[350px] whitespace-pre-wrap">Feeder Details</p>
                </div>
                <div className="content-stretch flex items-start pb-[16px] relative shrink-0 w-full">
                  <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                  <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                    <div className="content-stretch flex font-['Figtree:Regular',sans-serif] font-normal items-start relative shrink-0 text-[#182230] text-[14px]">
                      <p className="leading-[20px] relative shrink-0">66 kV</p>
                      <ul className="block leading-[0] relative shrink-0 whitespace-nowrap">
                        <li className="list-disc ms-[21px] whitespace-pre-wrap">
                          <span className="leading-[20px]">HV/66/A/001</span>
                        </li>
                      </ul>
                    </div>
                    <div className="content-stretch flex items-center relative shrink-0 w-full" data-name="Text and icon">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[14px] text-black w-[291px] whitespace-pre-wrap">{`66 kV FDR C-3 Janakpuri Complaint Centre `}</p>
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex items-start pb-[16px] relative shrink-0 w-full">
                  <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                  <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                    <div className="content-stretch flex font-['Figtree:Regular',sans-serif] font-normal items-start relative shrink-0 text-[#182230] text-[14px]">
                      <p className="leading-[20px] relative shrink-0">11 kV</p>
                      <ul className="block leading-[0] relative shrink-0 whitespace-nowrap">
                        <li className="list-disc ms-[21px] whitespace-pre-wrap">
                          <span className="leading-[20px]">MV/11/A/001</span>
                        </li>
                      </ul>
                    </div>
                    <div className="content-stretch flex items-center relative shrink-0" data-name="Text and icon">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[14px] text-black w-[319px] whitespace-pre-wrap">11 kV FDR C-3 Complaint Centre, Janakpuri</p>
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex items-start pb-[16px] relative shrink-0 w-full">
                  <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                  <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                    <div className="content-stretch flex font-['Figtree:Regular',sans-serif] font-normal items-start relative shrink-0 text-[#182230] text-[14px]">
                      <p className="leading-[20px] relative shrink-0">11 kV</p>
                      <ul className="block leading-[0] relative shrink-0 whitespace-nowrap">
                        <li className="list-disc ms-[21px] whitespace-pre-wrap">
                          <span className="leading-[20px]">MV/11/A/001</span>
                        </li>
                      </ul>
                    </div>
                    <div className="content-stretch flex items-center relative shrink-0 w-[222px]" data-name="Text and icon">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[0] relative shrink-0 text-[14px] text-black w-[156px] whitespace-pre-wrap">
                        <span className="leading-[20px]">{`C-4 Janakpuri 11 kV `}</span>
                        <span className="leading-[10px]">FDR</span>
                      </p>
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex items-start pb-[16px] relative shrink-0 w-full">
                  <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                  <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                    <div className="content-stretch flex font-['Figtree:Regular',sans-serif] font-normal items-start relative shrink-0 text-[#182230] text-[14px]">
                      <p className="leading-[20px] relative shrink-0">11 kV</p>
                      <ul className="block leading-[0] relative shrink-0 whitespace-nowrap">
                        <li className="list-disc ms-[21px] whitespace-pre-wrap">
                          <span className="leading-[20px]">MV/11/A/001</span>
                        </li>
                      </ul>
                    </div>
                    <div className="content-stretch flex items-center relative shrink-0" data-name="Text and icon">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[14px] text-black w-[156px] whitespace-pre-wrap">11 kV FDR C-5 Janakpuri</p>
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex items-start pb-[16px] relative shrink-0 w-full">
                  <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                  <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                    <div className="content-stretch flex font-['Figtree:Regular',sans-serif] font-normal items-start relative shrink-0 text-[#182230] text-[14px]">
                      <p className="leading-[20px] relative shrink-0">11 kV</p>
                      <ul className="block leading-[0] relative shrink-0 whitespace-nowrap">
                        <li className="list-disc ms-[21px] whitespace-pre-wrap">
                          <span className="leading-[20px]">MV/11/A/001</span>
                        </li>
                      </ul>
                    </div>
                    <div className="content-stretch flex items-center relative shrink-0" data-name="Text and icon">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[14px] text-black w-[156px] whitespace-pre-wrap">11 kV FDR C-6 Janakpuri</p>
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[350px]" data-name="Label and text">
                  <div className="content-stretch flex font-['Figtree:Regular',sans-serif] font-normal items-start relative shrink-0 text-[#182230] text-[14px]">
                    <p className="leading-[20px] relative shrink-0">11 kV</p>
                    <ul className="block leading-[0] relative shrink-0 whitespace-nowrap">
                      <li className="list-disc ms-[21px] whitespace-pre-wrap">
                        <span className="leading-[20px]">MV/11/A/001</span>
                      </li>
                    </ul>
                  </div>
                  <div className="content-stretch flex items-center relative shrink-0" data-name="Text and icon">
                    <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[14px] text-black w-[156px] whitespace-pre-wrap">11 kV FDR C-7 Janakpuri</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-[#f9fafb] content-stretch flex h-[3014px] items-start px-[4px] py-[24px] relative shrink-0">
            <div className="bg-[#d0d5dd] h-[240px] rounded-[4px] shrink-0 w-[8px]" />
          </div>
        </div>
      </div>
    </div>
  );
}