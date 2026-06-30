import clsx from "clsx";
import svgPaths from "./svg-x9se31sq6h";
const imgSizeXs = "";
const imgSizeXlPlaceholderFalseTextFalseStatusIconOnlineIndicatorStateDefault = "";

function InputDropdown({ children }: React.PropsWithChildren<{}>) {
  return (
    <button className="relative shrink-0 w-[256px]">
      <div className="content-stretch flex flex-col gap-[8px] items-start relative w-full">{children}</div>
    </button>
  );
}

function MetricItem1({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="bg-white flex-[1_0_0] h-[182px] min-h-px min-w-[320px] relative rounded-[4px]">
      <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[4px] shadow-[0px_8px_20px_0px_rgba(112,121,143,0.12)]" />
      <div className="content-stretch flex flex-col gap-[24px] items-start min-w-[inherit] p-[24px] relative size-full">{children}</div>
    </div>
  );
}
type MetricItemProps = {
  additionalClassNames?: string;
};

function MetricItem({ children, additionalClassNames = "" }: React.PropsWithChildren<MetricItemProps>) {
  return (
    <div className={clsx("bg-white min-w-[320px] relative rounded-[4px]", additionalClassNames)}>
      <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[4px] shadow-[0px_8px_20px_0px_rgba(112,121,143,0.12)]" />
      <div className="content-stretch flex flex-col gap-[24px] items-start min-w-[inherit] p-[24px] relative w-full">{children}</div>
    </div>
  );
}
type ButtonGroupBaseProps = {
  additionalClassNames?: string;
};

function ButtonGroupBase({ children, additionalClassNames = "" }: React.PropsWithChildren<ButtonGroupBaseProps>) {
  return (
    <div className={clsx("h-full min-h-[40px] relative shrink-0", additionalClassNames)}>
      <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
      <div className="flex flex-row items-center justify-center min-h-[inherit] size-full">{children}</div>
    </div>
  );
}

function Wrapper25({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
      <div className="content-stretch flex gap-[6px] items-center justify-center px-[18px] py-[12px] relative">{children}</div>
    </div>
  );
}
type Wrapper24Props = {
  supportingText: boolean;
  additionalClassNames?: string;
};

function Wrapper24({ supportingText, children, additionalClassNames = "" }: React.PropsWithChildren<Wrapper24Props>) {
  return (
    <div className="content-stretch flex gap-[8px] items-start relative w-full">
      <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
        {children}
      </div>
      <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
    </div>
  );
}
type Wrapper23Props = {
  additionalClassNames?: string;
};

function Wrapper23({ children, additionalClassNames = "" }: React.PropsWithChildren<Wrapper23Props>) {
  return (
    <div className={additionalClassNames}>
      <div className="absolute bottom-[29.17%] left-[16.67%] right-[16.67%] top-1/4" data-name="Icon">
        {children}
      </div>
    </div>
  );
}

function Wrapper22({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="flex flex-row items-center justify-center size-full">
      <div className="content-stretch flex items-center justify-center px-[8px] py-[4px] relative">{children}</div>
    </div>
  );
}
type Wrapper21Props = {
  additionalClassNames?: string;
};

function Wrapper21({ children, additionalClassNames = "" }: React.PropsWithChildren<Wrapper21Props>) {
  return (
    <div className={clsx("relative shrink-0 w-full", additionalClassNames)}>
      <div aria-hidden="true" className="absolute border-[#d0d5dd] border-b border-solid inset-0 pointer-events-none" />
      <div className="flex flex-row items-center justify-center size-full">{children}</div>
    </div>
  );
}

function Wrapper20({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="flex flex-row items-center justify-center size-full">
      <div className="content-stretch flex gap-[2px] items-center justify-center px-[8px] py-[4px] relative">{children}</div>
    </div>
  );
}

function Wrapper19({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
      <div className="content-stretch flex items-center justify-center p-[8px] relative size-full">{children}</div>
    </div>
  );
}
type Wrapper18Props = {
  additionalClassNames?: string;
};

function Wrapper18({ children, additionalClassNames = "" }: React.PropsWithChildren<Wrapper18Props>) {
  return (
    <div className={clsx("relative shrink-0", additionalClassNames)}>
      <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">{children}</div>
    </div>
  );
}

function Wrapper17({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="flex flex-row items-center justify-center size-full">
      <div className="content-stretch flex items-center justify-center relative">{children}</div>
    </div>
  );
}

function Wrapper16({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="bg-white relative rounded-[4px] shrink-0 w-full">
      <div className="flex flex-row items-center overflow-clip rounded-[inherit] size-full">{children}</div>
      <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[4px]" />
    </div>
  );
}
type Wrapper15Props = {
  additionalClassNames?: string;
};

function Wrapper15({ children, additionalClassNames = "" }: React.PropsWithChildren<Wrapper15Props>) {
  return (
    <div className={clsx("relative shrink-0 w-full", additionalClassNames)}>
      <div aria-hidden="true" className="absolute border-[#d0d5dd] border-b border-solid inset-0 pointer-events-none" />
      <div className="flex flex-row items-center justify-end size-full">{children}</div>
    </div>
  );
}

function Wrapper14({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="flex flex-row items-center size-full">
      <div className="content-stretch flex gap-[8px] items-center relative size-full">{children}</div>
    </div>
  );
}

function Wrapper13({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="relative shrink-0 w-full">
      <div aria-hidden="true" className="absolute border-[#d0d5dd] border-b border-solid inset-0 pointer-events-none" />
      <div className="flex flex-row items-center size-full">{children}</div>
    </div>
  );
}

function TableCell1({ children }: React.PropsWithChildren<{}>) {
  return (
    <Wrapper13 additionalClassNames="h-[72px]">
      <div className="content-stretch flex items-center px-[24px] py-[16px] relative size-full">
        <div className="content-stretch flex items-center px-[24px] py-[16px] relative size-full">{children}</div>
      </div>
    </Wrapper13>
  );
}
type Wrapper12Props = {
  additionalClassNames?: string;
};

function Wrapper12({ children, additionalClassNames = "" }: React.PropsWithChildren<Wrapper12Props>) {
  return (
    <div className={clsx("overflow-clip relative shrink-0", additionalClassNames)}>
      <div className="absolute inset-[12.5%]" data-name="Icon">
        <div className="absolute inset-[-5.56%]">{children}</div>
      </div>
    </div>
  );
}

function Wrapper11({ children }: React.PropsWithChildren<{}>) {
  return (
    <Wrapper14>
      <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[28px] relative shrink-0 text-[#101828] text-[18px] text-right">{children}</p>
      <Divider />
    </Wrapper14>
  );
}
type Wrapper10Props = {
  additionalClassNames?: string;
};

function Wrapper10({ children, additionalClassNames = "" }: React.PropsWithChildren<Wrapper10Props>) {
  return (
    <div className={clsx("content-stretch flex flex-col relative shrink-0 w-[186px]", additionalClassNames)}>
      <Wrapper15 additionalClassNames="bg-white h-[52px]">{children}</Wrapper15>
      <TableCellText1 text="123,197,189,000" />
      <TableCellText1 text="123,197,189" />
      <TableCellText1 text="123,197,189" />
      <TableCellText1 text="123,197,189" />
    </div>
  );
}

function Wrapper9({ children }: React.PropsWithChildren<{}>) {
  return (
    <Wrapper16>
      <div className="content-stretch flex gap-[8px] items-center px-[14px] py-[10px] relative w-full">{children}</div>
    </Wrapper16>
  );
}

function Checkbox1({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="relative shrink-0">
      <Wrapper17>{children}</Wrapper17>
    </div>
  );
}

function Wrapper8({ children }: React.PropsWithChildren<{}>) {
  return (
    <Wrapper13 additionalClassNames="h-[102px]">
      <div className="content-stretch flex gap-[12px] items-center px-[24px] py-[16px] relative size-full">
        <div className="content-stretch flex gap-[12px] items-center px-[24px] py-[16px] relative size-full">{children}</div>
      </div>
    </Wrapper13>
  );
}
type Wrapper7Props = {
  additionalClassNames?: string;
};

function Wrapper7({ children, additionalClassNames = "" }: React.PropsWithChildren<Wrapper7Props>) {
  return (
    <div className={additionalClassNames}>
      <div className="relative shrink-0" data-name="Table header">
        <div className="flex flex-row items-center size-full">{children}</div>
      </div>
    </div>
  );
}
type Wrapper6Props = {
  additionalClassNames?: string;
};

function Wrapper6({ children, additionalClassNames = "" }: React.PropsWithChildren<Wrapper6Props>) {
  return <Wrapper7 additionalClassNames={clsx("content-stretch flex items-center relative size-full", additionalClassNames)}>{children}</Wrapper7>;
}
type Wrapper5Props = {
  additionalClassNames?: string;
};

function Wrapper5({ children, additionalClassNames = "" }: React.PropsWithChildren<Wrapper5Props>) {
  return (
    <div className={clsx("overflow-clip relative shrink-0", additionalClassNames)}>
      <div className="absolute bottom-[37.5%] left-1/4 right-1/4 top-[37.5%]" data-name="Icon">
        <div className="absolute inset-[-16.67%_-8.33%]">{children}</div>
      </div>
    </div>
  );
}
type Wrapper4Props = {
  additionalClassNames?: string;
};

function Wrapper4({ children, additionalClassNames = "" }: React.PropsWithChildren<Wrapper4Props>) {
  return (
    <div className={clsx("relative rounded-[6px] shrink-0 size-[48px]", additionalClassNames)}>
      <Wrapper19>{children}</Wrapper19>
    </div>
  );
}

function NavItemButton({ children }: React.PropsWithChildren<{}>) {
  return (
    <Wrapper4 additionalClassNames="bg-white">
      <Wrapper3>{children}</Wrapper3>
    </Wrapper4>
  );
}

function Wrapper3({ children }: React.PropsWithChildren<{}>) {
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
type HomeLineProps = {
  additionalClassNames?: string;
};

function HomeLine({ children, additionalClassNames = "" }: React.PropsWithChildren<HomeLineProps>) {
  return (
    <div className={clsx("overflow-clip relative shrink-0", additionalClassNames)}>
      <div className="absolute inset-[9.45%_12.5%_12.5%_12.5%]" data-name="Icon">
        <div className="absolute inset-[-5.34%_-5.56%]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20.0003 20.7331">
            {children}
          </svg>
        </div>
      </div>
    </div>
  );
}

function Wrapper2({ children }: React.PropsWithChildren<{}>) {
  return (
    <Wrapper5 additionalClassNames="size-[20px]">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 11.6667 6.66667">
        {children}
      </svg>
    </Wrapper5>
  );
}
type Wrapper1Props = {
  additionalClassNames?: string;
};

function Wrapper1({ children, additionalClassNames = "" }: React.PropsWithChildren<Wrapper1Props>) {
  return (
    <Wrapper7 additionalClassNames={clsx("content-stretch flex gap-[12px] items-center relative size-full", additionalClassNames)}>
      <div className="content-stretch flex gap-[4px] items-center relative">{children}</div>
    </Wrapper7>
  );
}

function Wrapper({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="overflow-clip relative shrink-0 size-[20px]">
      <div className="absolute inset-[20.83%]" data-name="Icon">
        <div className="absolute inset-[-8.57%]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 13.6667 13.6667">
            {children}
          </svg>
        </div>
      </div>
    </div>
  );
}
type TableCellText2Props = {
  text: string;
};

function TableCellText2({ text, children }: React.PropsWithChildren<TableCellText2Props>) {
  return (
    <Wrapper8>
      <Checkbox1>{children}</Checkbox1>
      <p className="flex-[1_0_0] font-['Figtree:Regular',sans-serif] font-normal leading-[28px] min-h-px min-w-px relative text-[18px] text-black whitespace-pre-wrap">{text}</p>
    </Wrapper8>
  );
}
type ChangeTextProps = {
  text: string;
};

function ChangeText({ text, children }: React.PropsWithChildren<ChangeTextProps>) {
  return (
    <div className="bg-[#ecfdf3] relative rounded-[999px] shrink-0">
      <div aria-hidden="true" className="absolute border border-[#abefc6] border-solid inset-0 pointer-events-none rounded-[999px]" />
      <Wrapper20>
        <Wrapper>{children}</Wrapper>
        <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#067647] text-[14px] text-center">{text}</p>
      </Wrapper20>
    </div>
  );
}
type InputWithLabelText1Props = {
  text: string;
};

function InputWithLabelText1({ text }: InputWithLabelText1Props) {
  return (
    <div className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full">
      <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#344054] text-[14px] text-left">{text}</p>
      <Wrapper9>
        <ContentText text="Mehrauli" />
        <ChevronDown />
      </Wrapper9>
    </div>
  );
}
type InputWithLabelTextProps = {
  text: string;
};

function InputWithLabelText({ text }: InputWithLabelTextProps) {
  return (
    <div className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full">
      <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#344054] text-[14px] text-left">{text}</p>
      <Wrapper9>
        <ContentText text="Chhatarpur" />
        <ChevronDown />
      </Wrapper9>
    </div>
  );
}
type ContentTextProps = {
  text: string;
};

function ContentText({ text }: ContentTextProps) {
  return (
    <div className="content-stretch flex flex-[1_0_0] items-center min-h-px min-w-px relative">
      <p className="flex-[1_0_0] font-['Figtree:Regular',sans-serif] font-normal leading-[24px] min-h-px min-w-px overflow-hidden relative text-[16px] text-black text-ellipsis text-left whitespace-nowrap">{text}</p>
    </div>
  );
}
type TableCellProps = {
  additionalClassNames?: string;
};

function TableCell({ additionalClassNames = "" }: TableCellProps) {
  return (
    <Wrapper21 additionalClassNames="h-[72px]">
      <Text6 text="8 MW" additionalClassNames="justify-center px-[24px]" />
    </Wrapper21>
  );
}
type TableHeaderCellTextProps = {
  text: string;
};

function TableHeaderCellText({ text, children }: React.PropsWithChildren<TableHeaderCellTextProps>) {
  return (
    <Wrapper21 additionalClassNames="bg-white h-[44px]">
      <Wrapper1 additionalClassNames="justify-center px-[24px] py-[12px]">
        <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] relative shrink-0 text-[16px] text-black">{text}</p>
        <div className="overflow-clip relative shrink-0 size-[16px]" data-name="chevron-selector-vertical">
          <div className="absolute inset-[16.67%_29.17%]" data-name="Icon">
            <div className="absolute inset-[-6.25%_-10%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 8 12">
                <path d={svgPaths.p36569280} id="Icon" stroke="var(--stroke-0, #475467)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33333" />
              </svg>
            </div>
          </div>
        </div>
      </Wrapper1>
    </Wrapper21>
  );
}
type Text9Props = {
  text: string;
  additionalClassNames?: string;
};

function Text9({ text, additionalClassNames = "" }: Text9Props) {
  return (
    <div className={clsx("content-stretch flex items-center px-[24px] py-[16px] relative size-full", additionalClassNames)}>
      <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[28px] relative shrink-0 text-[18px] text-black">{text}</p>
    </div>
  );
}
type Text8Props = {
  text: string;
};

function Text8({ text }: Text8Props) {
  return (
    <div className="flex flex-row items-center size-full">
      <Text9 text={text} />
    </div>
  );
}
type Column7TableCellTextProps = {
  text: string;
};

function Column7TableCellText({ text }: Column7TableCellTextProps) {
  return (
    <div className="h-[72px] relative shrink-0 w-full">
      <div aria-hidden="true" className="absolute border-[#d0d5dd] border-b border-solid inset-0 pointer-events-none" />
      <Text8 text={text} />
    </div>
  );
}
type Text7Props = {
  text: string;
  additionalClassNames?: string;
};

function Text7({ text, additionalClassNames = "" }: Text7Props) {
  return (
    <div className={clsx("content-stretch flex items-center relative", additionalClassNames)}>
      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] relative shrink-0 text-[16px] text-black">{text}</p>
    </div>
  );
}

function Column({ children }: React.PropsWithChildren<{}>) {
  return (
    <Wrapper10 additionalClassNames="items-start">
      <Wrapper6 additionalClassNames="justify-end p-[12px]">
        <div className="content-stretch flex items-center relative">
          <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] relative shrink-0 text-[16px] text-black">{children}</p>
        </div>
      </Wrapper6>
    </Wrapper10>
  );
}
type Text6Props = {
  text: string;
  additionalClassNames?: string;
};

function Text6({ text, additionalClassNames = "" }: Text6Props) {
  return (
    <div className={clsx("content-stretch flex items-center py-[16px] relative size-full", additionalClassNames)}>
      <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[30px] relative shrink-0 text-[20px] text-black">{text}</p>
    </div>
  );
}
type TableCellText1Props = {
  text: string;
};

function TableCellText1({ text }: TableCellText1Props) {
  return (
    <Wrapper15 additionalClassNames="h-[102px]">
      <Text6 text={text} additionalClassNames="justify-end px-[12px]" />
    </Wrapper15>
  );
}
type TableCellTextProps = {
  text: string;
  additionalClassNames?: string;
};

function TableCellText({ text, additionalClassNames = "" }: TableCellTextProps) {
  return (
    <Wrapper13 additionalClassNames={additionalClassNames}>
      <div className="content-stretch flex gap-[12px] items-center px-[24px] py-[16px] relative size-full">
        <Checkbox className="relative shrink-0" size="md" />
        <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[28px] relative shrink-0 text-[18px] text-black">{text}</p>
      </div>
    </Wrapper13>
  );
}
type Text5Props = {
  text: string;
};

function Text5({ text }: Text5Props) {
  return <Wrapper11>{text}</Wrapper11>;
}
type YAxisLineTextProps = {
  text: string;
  additionalClassNames?: string;
};

function YAxisLineText({ text, additionalClassNames = "" }: YAxisLineTextProps) {
  return (
    <div className={clsx("absolute h-[22px]", additionalClassNames)}>
      <Text5 text={text} />
    </div>
  );
}

function Divider() {
  return (
    <div className="flex-[1_0_0] h-px min-h-px min-w-px relative">
      <div className="absolute bottom-0 left-0 right-0 top-full" data-name="Divider">
        <div className="absolute inset-[-1px_0_0_0]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 1430 1">
            <line id="Divider" stroke="var(--stroke-0, #F2F4F7)" strokeLinecap="round" x1="0.5" x2="1429.5" y1="0.5" y2="0.5" />
          </svg>
        </div>
      </div>
    </div>
  );
}
type TextAndSupportingTextTextProps = {
  text: string;
};

function TextAndSupportingTextText({ text }: TextAndSupportingTextTextProps) {
  return (
    <div className="content-stretch flex flex-col gap-[4px] items-start justify-center relative self-stretch shrink-0">
      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[30px] relative shrink-0 text-[#101828] text-[20px] w-full whitespace-pre-wrap">{text}</p>
    </div>
  );
}

function Dropdown() {
  return (
    <button className="absolute cursor-pointer right-[20px] top-[20px]">
      <div className="content-stretch flex flex-col items-start relative">
        <div className="overflow-clip relative shrink-0 size-[20px]" data-name="dots-vertical">
          <div className="absolute inset-[16.67%_45.83%]" data-name="Icon">
            <div className="absolute inset-[-6.25%_-50%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 3.33333 15">
                <g id="Icon">
                  <path d={svgPaths.p3ed2dd80} stroke="var(--stroke-0, #98A2B3)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                  <path d={svgPaths.p3815c300} stroke="var(--stroke-0, #98A2B3)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                  <path d={svgPaths.p39ad1980} stroke="var(--stroke-0, #98A2B3)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                </g>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}
type ChangeAndTextProps = {
  text: string;
  text1: string;
};

function ChangeAndText({ text, text1, children }: React.PropsWithChildren<ChangeAndTextProps>) {
  return (
    <div className="content-stretch flex gap-[8px] items-center relative shrink-0 w-full">
      <ChangeText text={text}>{children}</ChangeText>
      <p className="flex-[1_0_0] font-['Figtree:Medium',sans-serif] font-medium leading-[24px] min-h-px min-w-px overflow-hidden relative text-[#475467] text-[16px] text-ellipsis whitespace-nowrap">{text1}</p>
    </div>
  );
}

function ChevronDown() {
  return (
    <Wrapper2>
      <path d={svgPaths.p1b1fa300} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
    </Wrapper2>
  );
}
type TextPaddingTextProps = {
  text: string;
};

function TextPaddingText({ text }: TextPaddingTextProps) {
  return (
    <div className="content-stretch flex items-center justify-center px-[2px] relative shrink-0">
      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] relative shrink-0 text-[16px] text-white">{text}</p>
    </div>
  );
}
type Text4Props = {
  text: string;
};

function Text4({ text }: Text4Props) {
  return (
    <div className="content-stretch flex items-center justify-center px-[2px] relative shrink-0">
      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] relative shrink-0 text-[#344054] text-[16px]">{text}</p>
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
type BreadcrumbButtonBaseHelperProps = {
  additionalClassNames?: string;
};

function BreadcrumbButtonBaseHelper({ additionalClassNames = "" }: BreadcrumbButtonBaseHelperProps) {
  return (
    <div className={clsx("content-stretch flex items-start relative", additionalClassNames)}>
      <HomeLine additionalClassNames="size-[20px]">
        <path d={svgPaths.p1b0ddd00} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
      </HomeLine>
    </div>
  );
}
type Text3Props = {
  text: string;
  additionalClassNames?: string;
};

function Text3({ text, additionalClassNames = "" }: Text3Props) {
  return (
    <div className={clsx("content-stretch flex h-full items-center justify-center min-h-[inherit] py-[8px] relative", additionalClassNames)}>
      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#344054] text-[14px]">{text}</p>
    </div>
  );
}
type Text2Props = {
  text: string;
};

function Text2({ text }: Text2Props) {
  return (
    <Wrapper22>
      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#344054] text-[14px]">{text}</p>
    </Wrapper22>
  );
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
type CheckboxHelper28Props = {
  additionalClassNames?: string;
};

function CheckboxHelper28({ additionalClassNames = "" }: CheckboxHelper28Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="relative rounded-[10px] shrink-0 size-[20px]" size="md" type="Radio" />
    </div>
  );
}
type CheckboxHelper27Props = {
  additionalClassNames?: string;
};

function CheckboxHelper27({ additionalClassNames = "" }: CheckboxHelper27Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="block cursor-pointer relative rounded-[10px] shrink-0 size-[20px]" size="md" state="Hover" type="Radio" />
    </div>
  );
}
type CheckboxHelper26Props = {
  additionalClassNames?: string;
};

function CheckboxHelper26({ additionalClassNames = "" }: CheckboxHelper26Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="block cursor-pointer relative rounded-[6px] shrink-0 size-[20px]" size="md" state="Hover" />
    </div>
  );
}
type CheckboxHelper25Props = {
  additionalClassNames?: string;
};

function CheckboxHelper25({ additionalClassNames = "" }: CheckboxHelper25Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="block cursor-pointer relative rounded-[8px] shrink-0 size-[16px]" state="Hover" type="Radio" />
    </div>
  );
}
type CheckboxHelper24Props = {
  additionalClassNames?: string;
};

function CheckboxHelper24({ additionalClassNames = "" }: CheckboxHelper24Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="block cursor-pointer relative rounded-[4px] shrink-0 size-[16px]" state="Hover" />
    </div>
  );
}
type CheckboxHelper23Props = {
  additionalClassNames?: string;
};

function CheckboxHelper23({ additionalClassNames = "" }: CheckboxHelper23Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="bg-[#f9fafb] relative rounded-[10px] shrink-0 size-[20px]" size="md" state="Disabled" type="Radio" />
    </div>
  );
}
type CheckboxHelper22Props = {
  additionalClassNames?: string;
};

function CheckboxHelper22({ additionalClassNames = "" }: CheckboxHelper22Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="bg-[#f9fafb] relative rounded-[6px] shrink-0 size-[20px]" size="md" state="Disabled" />
    </div>
  );
}
type CheckboxHelper21Props = {
  additionalClassNames?: string;
};

function CheckboxHelper21({ additionalClassNames = "" }: CheckboxHelper21Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="bg-[#f9fafb] relative rounded-[8px] shrink-0 size-[16px]" state="Disabled" type="Radio" />
    </div>
  );
}
type CheckboxHelper20Props = {
  additionalClassNames?: string;
};

function CheckboxHelper20({ additionalClassNames = "" }: CheckboxHelper20Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="bg-[#f9fafb] relative rounded-[4px] shrink-0 size-[16px]" state="Disabled" />
    </div>
  );
}
type CheckboxHelper19Props = {
  additionalClassNames?: string;
};

function CheckboxHelper19({ additionalClassNames = "" }: CheckboxHelper19Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="bg-white relative rounded-[10px] shrink-0 size-[20px]" size="md" state="Focused" type="Radio" />
    </div>
  );
}
type CheckboxHelper18Props = {
  additionalClassNames?: string;
};

function CheckboxHelper18({ additionalClassNames = "" }: CheckboxHelper18Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="bg-white relative rounded-[6px] shrink-0 size-[20px]" size="md" state="Focused" />
    </div>
  );
}
type CheckboxHelper17Props = {
  additionalClassNames?: string;
};

function CheckboxHelper17({ additionalClassNames = "" }: CheckboxHelper17Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="bg-white relative rounded-[8px] shrink-0 size-[16px]" state="Focused" type="Radio" />
    </div>
  );
}
type CheckboxHelper16Props = {
  additionalClassNames?: string;
};

function CheckboxHelper16({ additionalClassNames = "" }: CheckboxHelper16Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="bg-white relative rounded-[4px] shrink-0 size-[16px]" state="Focused" />
    </div>
  );
}
type CheckboxHelper15Props = {
  additionalClassNames?: string;
};

function CheckboxHelper15({ additionalClassNames = "" }: CheckboxHelper15Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#7839ee] relative rounded-[10px] shrink-0 size-[20px]" size="md" type="Radio" />
    </div>
  );
}
type CheckboxHelper14Props = {
  additionalClassNames?: string;
};

function CheckboxHelper14({ additionalClassNames = "" }: CheckboxHelper14Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#7839ee] relative rounded-[6px] shrink-0 size-[20px]" size="md" />
    </div>
  );
}
type CheckboxHelper13Props = {
  additionalClassNames?: string;
};

function CheckboxHelper13({ additionalClassNames = "" }: CheckboxHelper13Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#7839ee] relative rounded-[8px] shrink-0 size-[16px]" type="Radio" />
    </div>
  );
}
type CheckboxHelper12Props = {
  additionalClassNames?: string;
};

function CheckboxHelper12({ additionalClassNames = "" }: CheckboxHelper12Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#7839ee] relative rounded-[4px] shrink-0 size-[16px]" />
    </div>
  );
}
type CheckboxHelper11Props = {
  additionalClassNames?: string;
};

function CheckboxHelper11({ additionalClassNames = "" }: CheckboxHelper11Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#7839ee] cursor-pointer relative rounded-[10px] shrink-0 size-[20px]" size="md" state="Hover" type="Radio" />
    </div>
  );
}
type CheckboxHelper10Props = {
  additionalClassNames?: string;
};

function CheckboxHelper10({ additionalClassNames = "" }: CheckboxHelper10Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#7839ee] cursor-pointer relative rounded-[6px] shrink-0 size-[20px]" size="md" state="Hover" />
    </div>
  );
}
type CheckboxHelper9Props = {
  additionalClassNames?: string;
};

function CheckboxHelper9({ additionalClassNames = "" }: CheckboxHelper9Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#7839ee] cursor-pointer relative rounded-[8px] shrink-0 size-[16px]" state="Hover" type="Radio" />
    </div>
  );
}
type CheckboxHelper8Props = {
  additionalClassNames?: string;
};

function CheckboxHelper8({ additionalClassNames = "" }: CheckboxHelper8Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#7839ee] cursor-pointer relative rounded-[4px] shrink-0 size-[16px]" state="Hover" />
    </div>
  );
}
type CheckboxHelper7Props = {
  additionalClassNames?: string;
};

function CheckboxHelper7({ additionalClassNames = "" }: CheckboxHelper7Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#f9fafb] relative rounded-[10px] shrink-0 size-[20px]" size="md" state="Disabled" type="Radio" />
    </div>
  );
}
type CheckboxHelper6Props = {
  additionalClassNames?: string;
};

function CheckboxHelper6({ additionalClassNames = "" }: CheckboxHelper6Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#f9fafb] relative rounded-[6px] shrink-0 size-[20px]" size="md" state="Disabled" />
    </div>
  );
}
type CheckboxHelper5Props = {
  additionalClassNames?: string;
};

function CheckboxHelper5({ additionalClassNames = "" }: CheckboxHelper5Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#f9fafb] relative rounded-[8px] shrink-0 size-[16px]" state="Disabled" type="Radio" />
    </div>
  );
}
type CheckboxHelper4Props = {
  additionalClassNames?: string;
};

function CheckboxHelper4({ additionalClassNames = "" }: CheckboxHelper4Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#f9fafb] relative rounded-[4px] shrink-0 size-[16px]" state="Disabled" />
    </div>
  );
}
type CheckboxHelper3Props = {
  additionalClassNames?: string;
};

function CheckboxHelper3({ additionalClassNames = "" }: CheckboxHelper3Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#7839ee] relative rounded-[10px] shrink-0 size-[20px]" size="md" state="Focused" type="Radio" />
    </div>
  );
}
type CheckboxHelper2Props = {
  additionalClassNames?: string;
};

function CheckboxHelper2({ additionalClassNames = "" }: CheckboxHelper2Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#7839ee] relative rounded-[6px] shrink-0 size-[20px]" size="md" state="Focused" />
    </div>
  );
}
type CheckboxHelper1Props = {
  additionalClassNames?: string;
};

function CheckboxHelper1({ additionalClassNames = "" }: CheckboxHelper1Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#7839ee] relative rounded-[8px] shrink-0 size-[16px]" state="Focused" type="Radio" />
    </div>
  );
}
type CheckboxTextAndSupportingTextTextProps = {
  text: string;
  supportingText: boolean;
  additionalClassNames?: string;
};

function CheckboxTextAndSupportingTextText({ text, supportingText, additionalClassNames = "" }: CheckboxTextAndSupportingTextTextProps) {
  return (
    <div className={clsx("content-stretch flex flex-[1_0_0] flex-col items-start min-h-px min-w-px relative whitespace-pre-wrap", additionalClassNames)}>
      <p className="font-['Figtree:Medium',sans-serif] font-medium relative shrink-0 text-[#344054] w-full">{text}</p>
      {supportingText && <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#475467] w-full">Save my login details for next time.</p>}
    </div>
  );
}
type CheckboxHelperProps = {
  additionalClassNames?: string;
};

function CheckboxHelper({ additionalClassNames = "" }: CheckboxHelperProps) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#7839ee] relative rounded-[4px] shrink-0 size-[16px]" state="Focused" />
    </div>
  );
}

function Helper() {
  return (
    <div className="overflow-clip relative rounded-[inherit] size-full">
      <Wrapper23 additionalClassNames="absolute inset-[15%] overflow-clip">
        <div className="absolute inset-[-15.58%_-10.71%]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 11.3333 8.41667">
            <path d={svgPaths.p1b635a00} id="Icon" stroke="var(--stroke-0, white)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          </svg>
        </div>
      </Wrapper23>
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

function CheckboxBaseHelper1() {
  return (
    <div className="overflow-clip relative rounded-[inherit] size-full">
      <Minus additionalClassNames="inset-[12.5%]" />
    </div>
  );
}
type CheckProps = {
  additionalClassNames?: string;
};

function Check({ additionalClassNames = "" }: CheckProps) {
  return (
    <Wrapper23 additionalClassNames={clsx("absolute overflow-clip", additionalClassNames)}>
      <div className="absolute inset-[-9.09%_-6.25%]">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18 13">
          <path d="M17 1L6 12L1 7" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
        </svg>
      </div>
    </Wrapper23>
  );
}

function CheckboxBaseHelper() {
  return (
    <div className="overflow-clip relative rounded-[inherit] size-full">
      <Check additionalClassNames="inset-[12.5%]" />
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
        <CheckboxBaseHelper />
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[4px]" />
      </div>
    );
  }
  if (checked && indeterminate && size === "sm" && type === "Checkbox" && state === "Default") {
    return (
      <div className={className || "bg-[#7839ee] relative rounded-[4px] size-[16px]"} data-name="Checked=True, Indeterminate=True, Size=sm, Type=Checkbox, State=Default">
        <CheckboxBaseHelper1 />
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
        <CheckboxBaseHelper />
        <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[4px]" />
      </div>
    );
  }
  if (checked && indeterminate && size === "sm" && type === "Checkbox" && state === "Disabled") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[4px] size-[16px]"} data-name="Checked=True, Indeterminate=True, Size=sm, Type=Checkbox, State=Disabled">
        <CheckboxBaseHelper1 />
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
        <CheckboxBaseHelper />
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[4px] shadow-[0px_0px_0px_4px_rgba(158,119,237,0.24)]" />
      </div>
    );
  }
  if (checked && indeterminate && size === "sm" && type === "Checkbox" && state === "Focused") {
    return (
      <div className={className || "bg-[#7839ee] relative rounded-[4px] size-[16px]"} data-name="Checked=True, Indeterminate=True, Size=sm, Type=Checkbox, State=Focused">
        <CheckboxBaseHelper1 />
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
        <CheckboxBaseHelper />
        <div aria-hidden="true" className="absolute border border-[#7839ee] border-solid inset-0 pointer-events-none rounded-[4px]" />
      </button>
    );
  }
  if (checked && indeterminate && size === "sm" && type === "Checkbox" && state === "Hover") {
    return (
      <div className={className || "bg-[#7839ee] relative rounded-[4px] size-[16px]"} data-name="Checked=True, Indeterminate=True, Size=sm, Type=Checkbox, State=Hover">
        <CheckboxBaseHelper1 />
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
        <Helper />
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
          <CheckboxHelper additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && text && state === "Focused") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, Text=True, State=Focused">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper1 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && text && state === "Focused") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, Text=True, State=Focused">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper2 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && text && state === "Focused") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, Text=True, State=Focused">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper3 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && text && state === "Disabled") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, Text=True, State=Disabled">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper4 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && text && state === "Disabled") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, Text=True, State=Disabled">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper5 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && text && state === "Disabled") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, Text=True, State=Disabled">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper6 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && text && state === "Disabled") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, Text=True, State=Disabled">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper7 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && text && state === "Hover") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, Text=True, State=Hover">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper8 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && text && state === "Hover") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, Text=True, State=Hover">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper9 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && text && state === "Hover") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, Text=True, State=Hover">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper10 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && text && state === "Hover") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, Text=True, State=Hover">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper11 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && text && state === "Default") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, Text=True, State=Default">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper12 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && text && state === "Default") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, Text=True, State=Default">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper13 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && text && state === "Default") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, Text=True, State=Default">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper14 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && text && state === "Default") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, Text=True, State=Default">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper15 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Checkbox" && text && state === "Focused") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, Text=True, State=Focused">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper16 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && text && state === "Focused") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, Text=True, State=Focused">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper17 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && text && state === "Focused") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, Text=True, State=Focused">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper18 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && text && state === "Focused") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, Text=True, State=Focused">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper19 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Checkbox" && text && state === "Disabled") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, Text=True, State=Disabled">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper20 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && text && state === "Disabled") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, Text=True, State=Disabled">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper21 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && text && state === "Disabled") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, Text=True, State=Disabled">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper22 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && text && state === "Disabled") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, Text=True, State=Disabled">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper23 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Checkbox" && text && state === "Hover") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, Text=True, State=Hover">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper24 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && text && state === "Hover") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, Text=True, State=Hover">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper25 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && text && state === "Hover") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, Text=True, State=Hover">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper26 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && text && state === "Hover") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, Text=True, State=Hover">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper27 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Checkbox" && text && state === "Default") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, Text=True, State=Default">
        <Wrapper24 supportingText={supportingText}>
          <CheckboxBase className="relative rounded-[4px] shrink-0 size-[16px]" />
        </Wrapper24>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && text && state === "Default") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, Text=True, State=Default">
        <Wrapper24 supportingText={supportingText}>
          <CheckboxBase className="relative rounded-[8px] shrink-0 size-[16px]" type="Radio" />
        </Wrapper24>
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
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && text && state === "Default") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, Text=True, State=Default">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper28 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper />
        </div>
      </div>
    );
  }
  if (checked && indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=True, Size=sm, Type=Checkbox, Text=False, State=Focused">
        <Wrapper17>
          <CheckboxBase checked className="bg-[#7839ee] relative rounded-[4px] shrink-0 size-[16px]" indeterminate state="Focused" />
        </Wrapper17>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper1 />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper2 />
        </div>
      </div>
    );
  }
  if (checked && indeterminate && size === "md" && type === "Checkbox" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=True, Size=md, Type=Checkbox, Text=False, State=Focused">
        <Wrapper17>
          <CheckboxBase checked className="bg-[#7839ee] relative rounded-[6px] shrink-0 size-[20px]" indeterminate size="md" state="Focused" />
        </Wrapper17>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper3 />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper4 />
        </div>
      </div>
    );
  }
  if (checked && indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=True, Size=sm, Type=Checkbox, Text=False, State=Disabled">
        <Wrapper17>
          <CheckboxBase checked className="bg-[#f9fafb] relative rounded-[4px] shrink-0 size-[16px]" indeterminate state="Disabled" />
        </Wrapper17>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper5 />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper6 />
        </div>
      </div>
    );
  }
  if (checked && indeterminate && size === "md" && type === "Checkbox" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=True, Size=md, Type=Checkbox, Text=False, State=Disabled">
        <Wrapper17>
          <CheckboxBase checked className="bg-[#f9fafb] relative rounded-[6px] shrink-0 size-[20px]" indeterminate size="md" state="Disabled" />
        </Wrapper17>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper7 />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper8 />
        </div>
      </div>
    );
  }
  if (checked && indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=True, Size=sm, Type=Checkbox, Text=False, State=Hover">
        <Wrapper17>
          <CheckboxBase checked className="bg-[#7839ee] relative rounded-[4px] shrink-0 size-[16px]" indeterminate state="Hover" />
        </Wrapper17>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper9 />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper10 />
        </div>
      </div>
    );
  }
  if (checked && indeterminate && size === "md" && type === "Checkbox" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=True, Size=md, Type=Checkbox, Text=False, State=Hover">
        <Wrapper17>
          <CheckboxBase checked className="bg-[#7839ee] relative rounded-[6px] shrink-0 size-[20px]" indeterminate size="md" state="Hover" />
        </Wrapper17>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper11 />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, Text=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper12 />
        </div>
      </div>
    );
  }
  if (checked && indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=True, Size=sm, Type=Checkbox, Text=False, State=Default">
        <Wrapper17>
          <CheckboxBase checked className="bg-[#7839ee] relative rounded-[4px] shrink-0 size-[16px]" indeterminate />
        </Wrapper17>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, Text=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper13 />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, Text=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper14 />
        </div>
      </div>
    );
  }
  if (checked && indeterminate && size === "md" && type === "Checkbox" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=True, Size=md, Type=Checkbox, Text=False, State=Default">
        <Wrapper17>
          <CheckboxBase checked className="bg-[#7839ee] relative rounded-[6px] shrink-0 size-[20px]" indeterminate size="md" />
        </Wrapper17>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, Text=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper15 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper24 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper25 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper26 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper27 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper16 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper17 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper18 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper19 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper20 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper21 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper22 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper23 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, Text=False, State=Default">
        <Wrapper17>
          <CheckboxBase className="relative rounded-[8px] shrink-0 size-[16px]" type="Radio" />
        </Wrapper17>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, Text=False, State=Default">
        <Wrapper17>
          <CheckboxBase className="relative rounded-[6px] shrink-0 size-[20px]" size="md" />
        </Wrapper17>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, Text=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper28 />
        </div>
      </div>
    );
  }
  return (
    <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, Text=False, State=Default">
      <Wrapper17>
        <CheckboxBase className="relative rounded-[4px] shrink-0 size-[16px]" />
      </Wrapper17>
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
        <Text2 text="Projects" />
      </div>
    );
  }
  if (!current && type === "Text" && !icon && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Current=False, Type=Text, Icon=False, State=Hover">
        <Wrapper17>
          <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#182230] text-[14px]">Projects</p>
        </Wrapper17>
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
        <Wrapper22>
          <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#6927da] text-[14px]">Projects</p>
        </Wrapper22>
      </div>
    );
  }
  if (!current && type === "Button gray" && !icon && state === "Hover") {
    return (
      <div className={className || "bg-[#f9fafb] relative rounded-[6px]"} data-name="Current=False, Type=Button gray, Icon=False, State=Hover">
        <Wrapper22>
          <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#344054] text-[14px]">Projects</p>
        </Wrapper22>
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
        <Text2 text="Projects" />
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
        <Text2 text="Projects" />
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

export default function Jurisdiction() {
  return (
    <div className="bg-white relative size-full" data-name="jurisdiction">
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
                    <Wrapper4 additionalClassNames="bg-white">
                      <HomeLine additionalClassNames="size-[24px]">
                        <path d={svgPaths.p1b0ddd00} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                      </HomeLine>
                    </Wrapper4>
                    <Wrapper4 additionalClassNames="bg-[#f5f8ff]">
                      <Wrapper12 additionalClassNames="size-[24px]">
                        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20 20">
                          <path d={svgPaths.p29f5fab0} id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                        </svg>
                      </Wrapper12>
                    </Wrapper4>
                    <Wrapper4 additionalClassNames="bg-white">
                      <div className="overflow-clip relative shrink-0 size-[24px]" data-name="layers-three-01">
                        <div className="absolute inset-[8.58%_8.33%]" data-name="Icon">
                          <div className="absolute inset-[-5.03%_-5%]">
                            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 22.0004 21.882">
                              <path d={svgPaths.p2b36ad00} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </Wrapper4>
                    <NavItemButton>
                      <path d={svgPaths.p3acb9480} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                    </NavItemButton>
                    <NavItemButton>
                      <path d={svgPaths.p1143b600} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                    </NavItemButton>
                    <Wrapper4 additionalClassNames="bg-white">
                      <div className="overflow-clip relative shrink-0 size-[24px]" data-name="users-01">
                        <div className="absolute inset-[12.5%_8.33%]" data-name="Icon">
                          <div className="absolute inset-[-5.56%_-5%]">
                            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 22 20">
                              <path d={svgPaths.p364ae300} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </Wrapper4>
                  </div>
                </div>
              </div>
              <div className="relative shrink-0 w-full" data-name="Footer">
                <div className="content-stretch flex flex-col gap-[24px] items-start pb-[24px] px-[16px] relative w-full">
                  <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" data-name="Navigation">
                    <NavItemButton>
                      <path d={svgPaths.pb379100} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                    </NavItemButton>
                    <NavItemButton>
                      <g id="Icon">
                        <path d={svgPaths.p2acf2900} stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                        <path d={svgPaths.p218c3700} stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                      </g>
                    </NavItemButton>
                  </div>
                  <Avatar className="relative rounded-[200px] shrink-0 size-[48px]" size="lg" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="absolute border-[#d0d5dd] border-r border-solid inset-0 pointer-events-none" />
      </div>
      <div className="absolute content-stretch flex flex-col gap-[24px] items-start left-[80px] top-[8px] w-[1327px]" data-name="Header section">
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
                  <Text2 text="Circle" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex gap-[24px] items-center relative shrink-0 w-full">
          <div className="content-stretch flex items-start pl-[35px] pr-[44px] relative shrink-0 w-[978px]">
            <div className="content-stretch flex flex-col gap-[4px] h-[66px] items-start justify-center relative shrink-0 w-[482px] whitespace-pre-wrap">
              <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[38px] relative shrink-0 text-[#101828] text-[30px] w-full">Energy Profile -Jaipur Circle</p>
              <p className="flex-[1_0_0] font-['Figtree:Regular',sans-serif] font-normal leading-[24px] min-h-px min-w-px relative text-[#475467] text-[16px] w-full">Monitor energy generation, consumption, and overflow by source</p>
            </div>
          </div>
          <div className="content-stretch flex gap-[8px] items-center relative shrink-0" data-name="Content">
            <div className="bg-white relative rounded-[4px] shrink-0" data-name="Buttons/Button">
              <Wrapper25>
                <Wrapper12 additionalClassNames="size-[20px]">
                  <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16.6668 16.6667">
                    <path d={svgPaths.p21159ce0} id="Icon" stroke="var(--stroke-0, #344054)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                  </svg>
                </Wrapper12>
                <Text4 text="Export" />
              </Wrapper25>
              <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[4px]" />
            </div>
            <div className="bg-black relative rounded-[4px] shrink-0" data-name="Buttons/Button">
              <Wrapper25>
                <div className="overflow-clip relative shrink-0 size-[20px]" data-name="marker-pin-01">
                  <div className="absolute inset-[8.33%_16.67%]" data-name="Icon">
                    <div className="absolute inset-[-5%_-6.25%]">
                      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 15 18.3333">
                        <g id="Icon">
                          <path d={svgPaths.p2e4bfe80} stroke="var(--stroke-0, white)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                          <path d={svgPaths.p262ef680} stroke="var(--stroke-0, white)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                        </g>
                      </svg>
                    </div>
                  </div>
                </div>
                <TextPaddingText text="Select Jurisdiction" />
              </Wrapper25>
              <div aria-hidden="true" className="absolute border border-[#101828] border-solid inset-0 pointer-events-none rounded-[4px]" />
            </div>
          </div>
        </div>
      </div>
      <div className="absolute content-stretch flex gap-[204px] items-center left-[118px] top-[166px] w-[1287px]" data-name="Dropdowns">
        <div className="content-stretch flex gap-[16px] h-[40px] items-center relative shrink-0 w-[812px]">
          <div className="h-[44px] relative rounded-[4px] shrink-0 w-[658px]" data-name="Button group">
            <div className="overflow-clip rounded-[inherit] size-full">
              <div className="content-stretch flex isolate items-start relative size-full">
                <ButtonGroupBase additionalClassNames="bg-[#f9fafb] z-[9]">
                  <div className="content-stretch flex gap-[8px] h-full items-center justify-center min-h-[inherit] pl-[14px] pr-[16px] py-[8px] relative">
                    <div className="overflow-clip relative shrink-0 size-[20px]" data-name="calendar">
                      <div className="absolute inset-[8.33%_12.5%]" data-name="Icon">
                        <div className="absolute inset-[-5%_-5.56%]">
                          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16.6667 18.3333">
                            <path d={svgPaths.p16594900} id="Icon" stroke="var(--stroke-0, #182230)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                          </svg>
                        </div>
                      </div>
                    </div>
                    <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#182230] text-[14px]">1 Jan 24 -31 Jan 24</p>
                  </div>
                </ButtonGroupBase>
                <ButtonGroupBase additionalClassNames="bg-white z-[8]">
                  <Text3 text="This Month" additionalClassNames="gap-[8px] pl-[14px] pr-[16px]" />
                </ButtonGroupBase>
                <ButtonGroupBase additionalClassNames="bg-white z-[7]">
                  <Text3 text="Last Month" additionalClassNames="px-[16px]" />
                </ButtonGroupBase>
                <ButtonGroupBase additionalClassNames="bg-white z-[6]">
                  <Text3 text="7D" additionalClassNames="px-[16px]" />
                </ButtonGroupBase>
                <ButtonGroupBase additionalClassNames="bg-white z-[5]">
                  <Text3 text="30D" additionalClassNames="px-[16px]" />
                </ButtonGroupBase>
                <ButtonGroupBase additionalClassNames="bg-white z-[4]">
                  <Text3 text="3M" additionalClassNames="px-[16px]" />
                </ButtonGroupBase>
                <ButtonGroupBase additionalClassNames="bg-white z-[3]">
                  <Text3 text="6M" additionalClassNames="px-[16px]" />
                </ButtonGroupBase>
                <ButtonGroupBase additionalClassNames="bg-white z-[1]">
                  <Text3 text="12M" additionalClassNames="px-[16px]" />
                </ButtonGroupBase>
              </div>
            </div>
            <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[4px] shadow-[0px_2px_4px_0px_rgba(112,120,143,0.16)]" />
          </div>
          <div className="h-[44px] relative rounded-[4px] shrink-0 w-[138px]" data-name="Button group">
            <div className="content-stretch flex isolate items-start overflow-clip relative rounded-[inherit] size-full">
              <div className="bg-[#f9fafb] content-stretch flex gap-[8px] h-[43px] items-center justify-center min-h-[40px] pl-[14px] pr-[16px] py-[8px] relative shrink-0 w-[138px] z-[9]" data-name="_Button group base">
                <div aria-hidden="true" className="absolute border-[#98a2b3] border-r border-solid inset-[0_-0.5px_0_0] pointer-events-none" />
                <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#98a2b3] text-[14px]">Compare to past</p>
              </div>
            </div>
            <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[4px] shadow-[0px_2px_4px_0px_rgba(112,120,143,0.16)]" />
          </div>
        </div>
        <div className="content-stretch flex gap-[12px] items-center relative shrink-0 w-[269px]">
          <div className="content-stretch flex items-center relative rounded-[4px] shrink-0" data-name="Actions">
            <Wrapper18 additionalClassNames="bg-white rounded-[8px] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)]">
              <div className="content-stretch flex gap-[4px] items-center justify-center px-[14px] py-[10px] relative">
                <Wrapper12 additionalClassNames="size-[20px]">
                  <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16.6667 16.6667">
                    <path d={svgPaths.p13e5a980} id="Icon" stroke="var(--stroke-0, #98A2B3)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                  </svg>
                </Wrapper12>
                <div className="content-stretch flex items-center justify-center px-[2px] relative shrink-0" data-name="Text padding">
                  <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] relative shrink-0 text-[#98a2b3] text-[16px]">Linear</p>
                </div>
              </div>
            </Wrapper18>
          </div>
          <div className="bg-white h-[44px] relative rounded-[4px] shrink-0 w-[158px]" data-name="Input">
            <div className="content-stretch flex gap-[8px] items-center overflow-clip px-[14px] py-[10px] relative rounded-[inherit] size-full">
              <div className="content-stretch flex flex-[1_0_0] gap-[8px] items-center min-h-px min-w-px relative" data-name="Content">
                <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] relative shrink-0 text-[#344054] text-[16px]">Daily</p>
              </div>
              <ChevronDown />
            </div>
            <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[4px]" />
          </div>
        </div>
      </div>
      <div className="absolute flex h-[0.002px] items-center justify-center left-[442px] top-[330px] w-[557px]" style={{ "--transform-inner-width": "1200", "--transform-inner-height": "19" } as React.CSSProperties}>
        <div className="flex-none rotate-90">
          <div className="h-[557px] relative w-[0.002px]" data-name="Line">
            <div className="absolute inset-[0_-0.5px]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 1.00206 557">
                <path d={svgPaths.p282fb880} id="Line" stroke="var(--stroke-0, #98A2B3)" strokeDasharray="2 2" />
              </svg>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute left-[859px] size-[4.129px] top-[328px]">
        <div className="absolute inset-[-48.44%]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 8.1287 8.1287">
            <circle cx="4.06435" cy="4.06435" fill="var(--fill-0, white)" id="Ellipse 16" r="3.06435" stroke="var(--stroke-0, black)" strokeWidth="2" />
          </svg>
        </div>
      </div>
      <div className="absolute content-stretch flex flex-col gap-[48px] items-start left-[115px] top-[234px] w-[1432px]">
        <div className="content-stretch flex flex-col items-start pr-[32px] relative shrink-0 w-[1287px]" data-name="Container">
          <div className="content-start flex flex-wrap gap-[24px] items-start relative shrink-0 w-[1287px]" data-name="Metric group">
            <MetricItem additionalClassNames="flex-[1_0_0] min-h-px">
              <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] min-w-full relative shrink-0 text-[#344054] text-[18px] w-[min-content] whitespace-pre-wrap">Total Consumption</p>
              <div className="content-stretch flex gap-[16px] items-end relative shrink-0 w-full" data-name="Number and chart">
                <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px min-w-px relative" data-name="Number and badge">
                  <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[38px] relative shrink-0 text-[#101828] text-[30px] w-full whitespace-pre-wrap">889 KWh</p>
                  <ChangeAndText text="40%" text1="vs previous period">
                    <path d={svgPaths.p242052e0} id="Icon" stroke="var(--stroke-0, #17B26A)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                  </ChangeAndText>
                </div>
              </div>
              <Dropdown />
            </MetricItem>
            <MetricItem additionalClassNames="flex-[1_0_0] min-h-px">
              <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] min-w-full relative shrink-0 text-[#344054] text-[18px] w-[min-content] whitespace-pre-wrap">Consumption from Non Renewable</p>
              <div className="content-stretch flex gap-[16px] items-end relative shrink-0 w-full" data-name="Number and chart">
                <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px min-w-px relative" data-name="Number and badge">
                  <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[38px] relative shrink-0 text-[#101828] text-[30px] w-full whitespace-pre-wrap">8.89 MWh</p>
                  <div className="content-stretch flex gap-[8px] items-center relative shrink-0 w-full" data-name="Change and text">
                    <div className="bg-[#fef3f2] relative rounded-[999px] shrink-0" data-name="_Change">
                      <div aria-hidden="true" className="absolute border border-[#fecdca] border-solid inset-0 pointer-events-none rounded-[999px]" />
                      <Wrapper20>
                        <Wrapper>
                          <path d={svgPaths.p2e1b3c60} id="Icon" stroke="var(--stroke-0, #F04438)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                        </Wrapper>
                        <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#b42318] text-[14px] text-center">10%</p>
                      </Wrapper20>
                    </div>
                    <p className="flex-[1_0_0] font-['Figtree:Medium',sans-serif] font-medium leading-[24px] min-h-px min-w-px overflow-hidden relative text-[#475467] text-[16px] text-ellipsis whitespace-nowrap">vs previous period</p>
                  </div>
                </div>
              </div>
              <Dropdown />
            </MetricItem>
            <MetricItem additionalClassNames="flex-[1_0_0] min-h-px">
              <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] min-w-full relative shrink-0 text-[#344054] text-[18px] w-[min-content] whitespace-pre-wrap">Consumption from Renewable</p>
              <div className="content-stretch flex gap-[16px] items-end relative shrink-0 w-full" data-name="Number and chart">
                <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px min-w-px relative" data-name="Number and badge">
                  <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[38px] relative shrink-0 text-[#101828] text-[30px] w-full whitespace-pre-wrap">8.89 GWh</p>
                  <div className="content-stretch flex gap-[8px] items-center relative shrink-0 w-full" data-name="Change and text">
                    <ChangeText text="20%">
                      <path d={svgPaths.p242052e0} id="Icon" stroke="var(--stroke-0, #17B26A)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                    </ChangeText>
                    <p className="flex-[1_0_0] font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] min-h-px min-w-px overflow-hidden relative text-[#475467] text-[16px] text-ellipsis whitespace-nowrap">vs previous period</p>
                  </div>
                </div>
              </div>
              <Dropdown />
            </MetricItem>
            <MetricItem1>
              <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] min-w-full relative shrink-0 text-[#344054] text-[18px] w-[min-content] whitespace-pre-wrap">Total SPG Count</p>
              <div className="content-stretch flex gap-[16px] items-end relative shrink-0 w-full" data-name="Number and chart">
                <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px min-w-px relative" data-name="Number and badge">
                  <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[38px] relative shrink-0 text-[#101828] text-[30px] w-full whitespace-pre-wrap">20</p>
                  <div className="content-stretch flex gap-[8px] items-center shrink-0 w-full" data-name="Change and text" />
                </div>
              </div>
              <Dropdown />
            </MetricItem1>
            <MetricItem1>
              <p className="font-['Public_Sans:SemiBold',sans-serif] font-semibold leading-[24px] min-w-full relative shrink-0 text-[#344054] text-[16px] w-[min-content] whitespace-pre-wrap">Total SPG Capacity</p>
              <div className="content-stretch flex gap-[16px] items-end relative shrink-0 w-full" data-name="Number and chart">
                <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px min-w-px relative" data-name="Number and badge">
                  <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[38px] relative shrink-0 text-[#101828] text-[30px] w-full whitespace-pre-wrap">20 MW</p>
                  <div className="content-stretch flex gap-[8px] items-center shrink-0 w-full" data-name="Change and text" />
                </div>
              </div>
              <Dropdown />
            </MetricItem1>
            <div className="content-stretch flex flex-col items-start relative shrink-0 w-[408.333px]">
              <div className="content-stretch flex flex-col items-start relative shrink-0 w-full">
                <MetricItem additionalClassNames="shrink-0 w-full">
                  <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] min-w-full relative shrink-0 text-[#344054] text-[18px] w-[min-content] whitespace-pre-wrap">Overflow</p>
                  <div className="content-stretch flex gap-[16px] items-end relative shrink-0 w-full" data-name="Number and chart">
                    <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px min-w-px relative" data-name="Number and badge">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[38px] relative shrink-0 text-[#101828] text-[30px] w-full whitespace-pre-wrap">472 KWh</p>
                      <ChangeAndText text="20%" text1="vs previous period">
                        <path d={svgPaths.p242052e0} id="Icon" stroke="var(--stroke-0, #17B26A)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                      </ChangeAndText>
                    </div>
                  </div>
                  <Dropdown />
                </MetricItem>
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[36px] items-start relative shrink-0">
          <div className="relative shrink-0" data-name="Section header">
            <div className="content-stretch flex flex-col gap-[20px] isolate items-start relative">
              <div className="content-stretch flex gap-[16px] items-start relative shrink-0 z-[2]" data-name="Content">
                <TextAndSupportingTextText text="Energy Profile Timeline (1 Jan 24- 31 Jan 24)" />
              </div>
            </div>
          </div>
          <div className="bg-white h-[500px] relative rounded-[12px] shrink-0 w-[1268px]" data-name="Card">
            <div className="overflow-clip relative rounded-[inherit] size-full">
              <div className="absolute h-[327px] left-[16px] top-[75px] w-[1250px]" data-name="Line and bar chart">
                <div className="absolute content-stretch flex gap-[8px] inset-[0_16px_0_0] items-start" data-name="Axis">
                  <div className="h-[304px] relative shrink-0" data-name="_Y-axis label">
                    <div className="flex flex-col justify-center size-full">
                      <div className="content-stretch flex flex-col h-full items-start justify-center pb-[24px] relative">
                        <div className="flex h-[72px] items-center justify-center relative shrink-0 w-[18px]" style={{ "--transform-inner-width": "1200", "--transform-inner-height": "19" } as React.CSSProperties}>
                          <div className="-rotate-90 flex-none">
                            <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[28px] relative text-[#101828] text-[18px] text-center">Energy (KWh)</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-col h-[315px] items-start relative shrink-0 w-[1058px]" data-name="Content">
                    <div className="h-[289px] relative shrink-0 w-[1747px]" data-name="_Y-axis">
                      <YAxisLineText text="2,500,000" additionalClassNames="left-[15px] top-[-5px] w-[1525px]" />
                      <YAxisLineText text="2,000,000" additionalClassNames="left-[17px] top-[45px] w-[1730px]" />
                      <YAxisLineText text="1,500,000" additionalClassNames="left-[17px] top-[94px] w-[1730px]" />
                      <div className="absolute h-[17px] left-[17px] top-[187px] w-[1730px]" data-name="_Y-axis line">
                        <Wrapper11>{`   500,000`}</Wrapper11>
                      </div>
                      <div className="absolute h-[17px] left-[18px] top-[143px] w-[1729px]" data-name="_Y-axis line">
                        <Text5 text="1,000,000" />
                      </div>
                      <div className="absolute h-[17px] left-[17px] top-[231px] w-[1730px]" data-name="_Y-axis line">
                        <Wrapper14>
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[28px] relative shrink-0 text-[#101828] text-[18px] text-right w-[40px] whitespace-pre-wrap">0</p>
                          <Divider />
                        </Wrapper14>
                      </div>
                      <div className="absolute content-stretch flex font-['Figtree:Regular',sans-serif] font-normal gap-[120px] items-center leading-[28px] left-[119px] text-[#101828] text-[18px] text-center top-[259px] w-[956px]" data-name="_X-axis">
                        <p className="relative shrink-0">Jan 1-Jan 7</p>
                        <p className="relative shrink-0">Jan 8-Jan 14</p>
                        <p className="relative shrink-0">Jan 15-Jan 21</p>
                        <p className="relative shrink-0">Jan 22-Jan 29</p>
                        <p className="relative shrink-0">Jan 30-Jan 31</p>
                      </div>
                      <div className="absolute inset-[39px_573px_95px_140px]" data-name="Line">
                        <div className="absolute inset-[-0.65%_0]">
                          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 1036 157">
                            <path d={svgPaths.pa64dd00} id="Line" stroke="var(--stroke-0, #FF4405)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                          </svg>
                        </div>
                      </div>
                      <div className="absolute flex inset-[38.27px_570.88px_14.27px_138.07px] items-center justify-center">
                        <div className="flex-none h-[154.882px] rotate-[4.52deg] skew-x-[2.61deg] w-[1036.117px]">
                          <div className="relative size-full" data-name="Line">
                            <div className="absolute inset-[-0.65%_0]">
                              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 1038.12 156.883">
                                <path d={svgPaths.p1cbb6380} id="Line" stroke="var(--stroke-0, #099250)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                              </svg>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="absolute flex inset-[-21.74px_561px_78.48px_138.07px] items-center justify-center">
                        <div className="flex-none h-[149.889px] rotate-[4.52deg] skew-x-[2.61deg] w-[1046.188px]">
                          <div className="relative size-full" data-name="Line">
                            <div className="absolute inset-[-0.67%_0]">
                              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 1048.19 151.889">
                                <path d={svgPaths.p2c171000} id="Line" stroke="var(--stroke-0, #6938EF)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                              </svg>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="relative shrink-0 w-[1075px]" data-name="_X-axis label">
                      <div className="flex flex-row justify-center size-full">
                        <div className="content-stretch flex items-start justify-center pt-[8px] relative w-full">
                          <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[28px] relative shrink-0 text-[#101828] text-[18px] text-center">Time (Weeks)</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute h-[271.5px] left-[430px] top-[64px] w-px" data-name="Line">
                <div className="absolute inset-[0_-50%]">
                  <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 1.99999 271.504">
                    <path d={svgPaths.p12282a00} id="Line" stroke="var(--stroke-0, #98A2B3)" strokeDasharray="2 2" />
                  </svg>
                </div>
              </div>
              <div className="absolute content-stretch flex flex-col h-[135px] items-center justify-center left-[273px] shadow-[0px_12px_28px_0px_rgba(108,116,137,0.12)] top-[63px]" data-name="Tooltip">
                <div className="bg-[#101828] content-stretch flex flex-col font-['Figtree:Regular',sans-serif] font-normal gap-[4px] h-[132px] items-start leading-[24px] px-[12px] py-[8px] relative rounded-[8px] shrink-0 text-[16px] text-white w-[314px] whitespace-pre-wrap" data-name="Content">
                  <div className="h-[26px] relative shrink-0 w-full">
                    <p className="mb-[16px]">Total Consumption 1,600,00 KWh</p>
                    <p>&nbsp;</p>
                  </div>
                  <div className="h-[26px] relative shrink-0 w-[191px]">
                    <p className="mb-[16px]">From SPG 1,600,00 KWh</p>
                    <p>&nbsp;</p>
                  </div>
                  <div className="h-[26px] relative shrink-0 w-[262px]">
                    <p className="mb-[16px]">From Non Renewable 1,600,00 KWh</p>
                    <p>&nbsp;</p>
                  </div>
                  <div className="h-[23px] relative shrink-0 w-full">
                    <p className="mb-[16px]">Overflow 1,600,00 KWh</p>
                    <p>&nbsp;</p>
                  </div>
                </div>
                <div className="h-[6px] relative shrink-0 w-[16px]" data-name="Tooltip">
                  <div className="absolute inset-[-41.91%_0_0_0]">
                    <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 8.51471">
                      <g id="Tooltip">
                        <path d={svgPaths.p243a4cc0} fill="var(--fill-0, #101828)" id="Tooltip shape" />
                      </g>
                    </svg>
                  </div>
                </div>
              </div>
              <div className="absolute content-stretch flex gap-[12px] items-start left-[29px] top-[421px]" data-name="_Legend">
                <div className="content-stretch flex gap-[8px] items-center relative shrink-0 w-[236px]" data-name="Legend series">
                  <div className="bg-[#099250] h-[8px] rounded-[7px] shrink-0 w-[20px]" data-name="Color" />
                  <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[28px] relative shrink-0 text-[#101828] text-[18px] w-[208px] whitespace-pre-wrap">Consumption from SPGs</p>
                </div>
                <div className="content-stretch flex gap-[8px] items-center relative shrink-0 w-[316px]" data-name="Legend series">
                  <div className="bg-[#ff4405] h-[8px] rounded-[7px] shrink-0 w-[20px]" data-name="Color" />
                  <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[28px] relative shrink-0 text-[#101828] text-[18px] w-[288px] whitespace-pre-wrap">Consumption from Non Renewable</p>
                </div>
                <div className="content-stretch flex gap-[8px] items-center relative shrink-0 w-[112px]" data-name="Legend series">
                  <div className="bg-[#7a5af8] h-[8px] rounded-[7px] shrink-0 w-[20px]" data-name="Color" />
                  <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[28px] relative shrink-0 text-[#101828] text-[18px] w-[84px] whitespace-pre-wrap">Overflow</p>
                </div>
              </div>
              <div className="absolute flex h-[9.109px] items-center justify-center left-[-18px] top-[468px] w-[291.033px]" style={{ "--transform-inner-width": "1200", "--transform-inner-height": "0" } as React.CSSProperties}>
                <div className="-rotate-90 flex-none">
                  <div className="content-stretch flex h-[291.033px] items-center justify-center relative w-[9.109px]">
                    <div className="bg-[#eaecf0] h-[122px] rounded-[2px] shrink-0 w-[8px]" />
                  </div>
                </div>
              </div>
            </div>
            <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[12px] shadow-[0px_8px_20px_-2px_rgba(112,121,143,0.12)]" />
          </div>
          <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0">
            <div className="bg-white col-1 h-[531px] ml-0 mt-0 relative rounded-[4px] row-1 w-[1432px]" data-name="Table">
              <div className="content-stretch flex flex-col items-start justify-end overflow-clip relative rounded-[inherit] size-full">
                <TableCellText text="Show 4 of 4 Metrics" additionalClassNames="h-[72px]" />
                <div className="content-stretch flex items-start relative shrink-0 w-full" data-name="Content">
                  <div className="content-stretch flex flex-col items-start relative shrink-0 w-[309px]" data-name="Column">
                    <Wrapper13 additionalClassNames="bg-white h-[52px]">
                      <div className="content-stretch flex items-center px-[24px] py-[12px] size-full" />
                    </Wrapper13>
                    <TableCellText text="Total Consumption (KWh)" additionalClassNames="h-[102px]" />
                    <Wrapper8>
                      <Checkbox1>
                        <div className="bg-[#6938ef] relative rounded-[6px] shrink-0 size-[20px]" data-name="_Checkbox base">
                          <Helper />
                          <div aria-hidden="true" className="absolute border border-[#6938ef] border-solid inset-0 pointer-events-none rounded-[6px]" />
                        </div>
                      </Checkbox1>
                      <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[28px] relative shrink-0 text-[18px] text-black">Overflow (KWh)</p>
                    </Wrapper8>
                    <TableCellText2 text="Consumption From SPG (KWh)">
                      <div className="bg-[#099250] relative rounded-[6px] shrink-0 size-[20px]" data-name="_Checkbox base">
                        <Helper />
                        <div aria-hidden="true" className="absolute border border-[#4ca30d] border-solid inset-0 pointer-events-none rounded-[6px]" />
                      </div>
                    </TableCellText2>
                    <TableCellText2 text="Consumption From Non Renewable (KWh)">
                      <div className="bg-[#ff4405] relative rounded-[6px] shrink-0 size-[20px]" data-name="_Checkbox base">
                        <Helper />
                        <div aria-hidden="true" className="absolute border border-[#ff4405] border-solid inset-0 pointer-events-none rounded-[6px]" />
                      </div>
                    </TableCellText2>
                  </div>
                  <Wrapper10 additionalClassNames="items-end">
                    <Wrapper1 additionalClassNames="justify-end p-[12px]">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[24px] relative shrink-0 text-[16px] text-black">Average</p>
                      <Wrapper5 additionalClassNames="size-[16px]">
                        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 9.33333 5.33333">
                          <path d={svgPaths.p32098840} id="Icon" stroke="var(--stroke-0, #475467)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33333" />
                        </svg>
                      </Wrapper5>
                    </Wrapper1>
                  </Wrapper10>
                  <Column>Jan 1- Jan 7</Column>
                  <Column>Jan 8- Jan 14</Column>
                  <Column>Jan 15- Jan 21</Column>
                  <Column>Jan 22- Jan 29</Column>
                  <Column>Jan 30-Jan 31</Column>
                </div>
              </div>
              <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[4px] shadow-[0px_4px_12px_0px_rgba(112,121,143,0.12)]" />
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[36px] items-start relative shrink-0">
          <div className="content-stretch flex gap-[567px] items-center relative shrink-0 w-[1287px]">
            <div className="relative shrink-0" data-name="Section header">
              <div className="flex flex-col items-center justify-center size-full">
                <div className="content-stretch flex flex-col gap-[20px] isolate items-center justify-center relative">
                  <div className="content-stretch flex gap-[16px] items-start relative shrink-0 z-[2]" data-name="Content">
                    <TextAndSupportingTextText text="Energy Profile by TRANSCO Substation" />
                  </div>
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col items-start relative shrink-0 w-[360px]">
              <Wrapper16>
                <div className="content-stretch flex gap-[218px] items-center px-[14px] py-[10px] relative w-full">
                  <div className="content-stretch flex items-center justify-center px-[2px] relative shrink-0" data-name="Text padding">
                    <div className="content-stretch flex gap-[6px] items-center relative shrink-0">
                      <div className="h-[12px] relative shrink-0 w-[16px]" data-name="Text padding">
                        <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 12">
                          <g id="Text padding">
                            <circle cx="8" cy="6" fill="var(--fill-0, #7A5AF8)" id="Ellipse 2834" r="6" />
                          </g>
                        </svg>
                      </div>
                      <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[28px] relative shrink-0 text-[#344054] text-[18px]">Overflow</p>
                    </div>
                  </div>
                  <Wrapper2>
                    <path d={svgPaths.p1b1fa300} id="Icon" stroke="var(--stroke-0, #344054)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                  </Wrapper2>
                </div>
              </Wrapper16>
            </div>
            <div className="h-[48px] shrink-0 w-[360px]" data-name="Dropdown" />
          </div>
          <div className="bg-white h-[548px] relative rounded-[12px] shrink-0 w-[1287px]" data-name="Table">
            <div className="content-stretch flex flex-col items-start overflow-clip relative rounded-[inherit] size-full">
              <div className="content-stretch flex items-start relative shrink-0 w-full" data-name="Content">
                <div className="content-stretch flex flex-col items-start relative shrink-0 w-[241px]" data-name="Column">
                  <Wrapper13 additionalClassNames="bg-white h-[44px]">
                    <Wrapper6 additionalClassNames="gap-[12px] px-[24px] py-[12px]">
                      <Text7 text="Transco Substation" additionalClassNames="gap-[4px]" />
                    </Wrapper6>
                  </Wrapper13>
                  <TableCell1>
                    <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[28px] relative shrink-0 text-[18px] text-black">{`Substation 1  (220kV)`}</p>
                  </TableCell1>
                  <Column7TableCellText text="Substation 2 (132kV)" />
                  <Column7TableCellText text="Substation 3 (132kV)" />
                  <Column7TableCellText text="Substation 4 (220kV)" />
                  <Column7TableCellText text="Substation 5 (132kV)" />
                  <Column7TableCellText text="Substation 6 (220kV)" />
                  <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                    <Text8 text="Substation 7 (220kV)" />
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-start relative shrink-0 w-[128px]" data-name="Column">
                  <TableHeaderCellText text="SPG" />
                  <Wrapper21 additionalClassNames="h-[72px]">
                    <Text9 text="20" additionalClassNames="justify-center" />
                  </Wrapper21>
                  <Wrapper21 additionalClassNames="h-[72px]">
                    <Text9 text="30" additionalClassNames="justify-center" />
                  </Wrapper21>
                  <Wrapper21 additionalClassNames="h-[72px]">
                    <Text9 text="40" additionalClassNames="justify-center" />
                  </Wrapper21>
                  <Wrapper21 additionalClassNames="h-[72px]">
                    <Text9 text="15" additionalClassNames="justify-center" />
                  </Wrapper21>
                  <Wrapper21 additionalClassNames="h-[72px]">
                    <Text9 text="45" additionalClassNames="justify-center" />
                  </Wrapper21>
                  <Wrapper21 additionalClassNames="h-[72px]">
                    <Text9 text="90" additionalClassNames="justify-center" />
                  </Wrapper21>
                  <div className="h-[72px] relative shrink-0 w-full" data-name="Table cell">
                    <div className="flex flex-row items-center justify-center size-full">
                      <Text9 text="50" additionalClassNames="justify-center" />
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-start relative shrink-0 w-[152px]" data-name="Column">
                  <TableHeaderCellText text="SPG Capacity" />
                  <Wrapper21 additionalClassNames="h-[72px]">
                    <Text6 text="12 MW" additionalClassNames="justify-center px-[24px]" />
                  </Wrapper21>
                  <Wrapper21 additionalClassNames="h-[72px]">
                    <Text6 text="10 MW" additionalClassNames="justify-center px-[24px]" />
                  </Wrapper21>
                  <TableCell />
                  <Wrapper21 additionalClassNames="h-[72px]">
                    <Text6 text="7 MW" additionalClassNames="justify-center px-[24px]" />
                  </Wrapper21>
                  <TableCell />
                  <TableCell />
                  <TableCell />
                </div>
                <div className="content-stretch flex flex-col items-center relative shrink-0 size-[764px]" data-name="Column">
                  <div className="bg-[#f9fafb] h-[44px] relative shrink-0 w-full" data-name="Table header cell">
                    <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05),0px_0px_0px_0px_rgba(152,162,179,0.14)]" />
                    <div className="flex flex-row items-center size-full">
                      <div className="content-stretch flex gap-[12px] items-center px-[24px] py-[12px] relative size-full">
                        <div className="content-stretch flex gap-[13px] items-center relative shrink-0 w-[169px]" data-name="Table header">
                          <div className="relative shrink-0 size-[12px]">
                            <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 12 12">
                              <circle cx="6" cy="6" fill="var(--fill-0, #7A5AF8)" id="Ellipse 2834" r="6" />
                            </svg>
                          </div>
                          <Text7 text="Overflow" additionalClassNames="gap-[13px] shrink-0" />
                          <div className="overflow-clip relative shrink-0 size-[16px]" data-name="chevron-selector-vertical">
                            <div className="absolute inset-[16.67%_29.17%]" data-name="Icon">
                              <div className="absolute inset-[-4.17%_-6.67%]">
                                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 7.55556 11.5556">
                                  <path d={svgPaths.p10460740} id="Icon" stroke="var(--stroke-0, #475467)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="0.888889" />
                                </svg>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <TableCell1>
                    <div className="content-stretch flex flex-[1_0_0] gap-[12px] h-full items-center min-h-px min-w-px relative" data-name="Progress bar">
                      <div className="content-stretch flex flex-col h-full items-start justify-center relative rounded-[8px] shrink-0 w-[515px]" data-name="Progress bar">
                        <div className="bg-[#7a5af8] h-[16px] rounded-[4px] shrink-0 w-[414px]" data-name="Progress" />
                      </div>
                      <div className="flex flex-col font-['Figtree:Regular',sans-serif] font-normal justify-center leading-[0] relative shrink-0 text-[20px] text-black whitespace-nowrap">
                        <p className="leading-[30px]">1,004,341 KWh</p>
                      </div>
                    </div>
                  </TableCell1>
                  <TableCell1>
                    <div className="content-stretch flex flex-[1_0_0] gap-[12px] h-full items-center min-h-px min-w-px relative" data-name="Progress bar">
                      <div className="content-stretch flex flex-col h-full items-start justify-center pb-[4px] relative rounded-[8px] shrink-0 w-[522px]" data-name="Progress bar">
                        <div className="bg-[#7a5af8] h-[16px] mb-[-4px] rounded-[4px] shrink-0 w-[120px]" data-name="Progress" />
                      </div>
                      <div className="flex flex-col font-['Figtree:Regular',sans-serif] font-normal justify-center leading-[0] relative shrink-0 text-[20px] text-black whitespace-nowrap">
                        <p className="leading-[30px]">1,004,341 KWh</p>
                      </div>
                    </div>
                  </TableCell1>
                  <TableCell1>
                    <div className="content-stretch flex flex-[1_0_0] gap-[12px] h-full items-center min-h-px min-w-px relative" data-name="Progress bar">
                      <div className="content-stretch flex flex-col h-full items-start justify-center pb-[4px] relative rounded-[8px] shrink-0 w-[515px]" data-name="Progress bar">
                        <div className="bg-[#7a5af8] h-[16px] mb-[-4px] rounded-[4px] shrink-0 w-[259px]" data-name="Progress" />
                      </div>
                      <div className="flex flex-col font-['Figtree:Regular',sans-serif] font-normal justify-center leading-[0] relative shrink-0 text-[20px] text-black whitespace-nowrap">
                        <p className="leading-[30px]">1,004,341 KWh</p>
                      </div>
                    </div>
                  </TableCell1>
                  <TableCell1>
                    <div className="content-stretch flex flex-[1_0_0] gap-[12px] h-full items-center min-h-px min-w-px relative" data-name="Progress bar">
                      <div className="content-stretch flex flex-col h-full items-start justify-center pb-[4px] relative rounded-[8px] shrink-0 w-[515px]" data-name="Progress bar">
                        <div className="bg-[#7a5af8] h-[16px] mb-[-4px] rounded-[4px] shrink-0 w-[360px]" data-name="Progress" />
                      </div>
                      <div className="flex flex-col font-['Figtree:Regular',sans-serif] font-normal justify-center leading-[0] relative shrink-0 text-[20px] text-black whitespace-nowrap">
                        <p className="leading-[30px]">1,004,341 KWh</p>
                      </div>
                    </div>
                  </TableCell1>
                  <TableCell1>
                    <div className="content-stretch flex flex-[1_0_0] gap-[12px] h-full items-center min-h-px min-w-px relative" data-name="Progress bar">
                      <div className="content-stretch flex flex-col h-full items-start justify-center pb-[4px] relative rounded-[8px] shrink-0 w-[515px]" data-name="Progress bar">
                        <div className="h-[16px] mb-[-4px] relative shrink-0 w-[67px]" data-name="Progress">
                          <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 67 16">
                            <path d={svgPaths.p37437ef0} fill="var(--fill-0, #7A5AF8)" id="Progress" />
                          </svg>
                        </div>
                      </div>
                      <div className="flex flex-col font-['Figtree:Regular',sans-serif] font-normal justify-center leading-[0] relative shrink-0 text-[20px] text-black whitespace-nowrap">
                        <p className="leading-[30px]">1,004,341 KWh</p>
                      </div>
                    </div>
                  </TableCell1>
                  <TableCell1>
                    <div className="content-stretch flex flex-[1_0_0] gap-[12px] h-full items-center min-h-px min-w-px relative" data-name="Progress bar">
                      <div className="content-stretch flex flex-col items-start justify-center pb-[4px] relative rounded-[8px] shrink-0 w-[515px]" data-name="Progress bar">
                        <div className="bg-[#7a5af8] h-[16px] mb-[-4px] rounded-[4px] shrink-0 w-[211px]" data-name="Progress" />
                      </div>
                      <div className="flex flex-col font-['Figtree:Regular',sans-serif] font-normal justify-center leading-[0] relative shrink-0 text-[20px] text-black whitespace-nowrap">
                        <p className="leading-[30px]">1,004,341 KWh</p>
                      </div>
                    </div>
                  </TableCell1>
                  <TableCell1>
                    <div className="content-stretch flex flex-[1_0_0] gap-[12px] h-full items-center min-h-px min-w-px relative" data-name="Progress bar">
                      <div className="content-stretch flex flex-col h-full items-start justify-center pb-[4px] relative rounded-[8px] shrink-0 w-[515px]" data-name="Progress bar">
                        <div className="bg-[#7a5af8] h-[16px] mb-[-4px] rounded-[4px] shrink-0 w-[241px]" data-name="Progress" />
                      </div>
                      <div className="flex flex-col font-['Figtree:Regular',sans-serif] font-normal justify-center leading-[0] relative shrink-0 text-[20px] text-black whitespace-nowrap">
                        <p className="leading-[30px]">1,004,341 KWh</p>
                      </div>
                    </div>
                  </TableCell1>
                </div>
              </div>
            </div>
            <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[12px] shadow-[0px_4px_12px_0px_rgba(112,121,143,0.12)]" />
          </div>
        </div>
      </div>
      <div className="absolute backdrop-blur-[8px] inset-0" data-name="Background overlay">
        <div className="absolute bg-black inset-0 opacity-70" data-name="Background overlay" />
      </div>
      <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-white content-stretch flex flex-col gap-[24px] h-[959px] items-start left-[calc(50%+430.5px)] overflow-clip rounded-[2px] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05),0px_0px_0px_4px_rgba(152,162,179,0.14)] top-[calc(50%-0.5px)] w-[575px]" data-name="Modal">
        <div className="relative shrink-0 w-full" data-name="_Modal header">
          <div className="flex flex-col items-center size-full">
            <div className="content-stretch flex flex-col items-center relative w-full">
              <div className="relative shrink-0 w-full" data-name="Content">
                <div className="content-stretch flex flex-col gap-[16px] items-start pt-[24px] px-[24px] relative w-full">
                  <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-full whitespace-pre-wrap" data-name="Text and supporting text">
                    <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[28px] relative shrink-0 text-[#101828] text-[18px] w-full">Jurisdiction</p>
                    <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px] w-full">Select the jurisdiction where this mission will be planned and executed</p>
                  </div>
                </div>
              </div>
              <div className="absolute right-[16px] rounded-[8px] size-[44px] top-[16px]" data-name="Button close X">
                <Wrapper19>
                  <div className="overflow-clip relative shrink-0 size-[24px]" data-name="x-close">
                    <div className="absolute inset-1/4" data-name="Icon">
                      <div className="absolute inset-[-8.33%]">
                        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 14 14">
                          <path d="M13 1L1 13M1 1L13 13" id="Icon" stroke="var(--stroke-0, #98A2B3)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </Wrapper19>
              </div>
              <div className="h-[20px] shrink-0 w-full" data-name="Padding bottom" />
            </div>
          </div>
        </div>
        <div className="content-stretch cursor-pointer flex flex-col gap-[40px] items-start px-[24px] relative shrink-0" data-name="Content">
          <div className="content-stretch flex flex-col gap-[40px] items-end relative shrink-0" data-name="Form">
            <div className="content-stretch flex gap-[16px] items-start relative shrink-0" data-name="Row">
              <InputDropdown>
                <div className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full" data-name="Input with label">
                  <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#344054] text-[14px] text-left">Command</p>
                  <Wrapper9>
                    <ContentText text="Northern Command" />
                    <ChevronDown />
                  </Wrapper9>
                </div>
              </InputDropdown>
              <InputDropdown>
                <div className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full" data-name="Input with label">
                  <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#344054] text-[14px] text-left">Corps</p>
                  <Wrapper9>
                    <ContentText text="Jalandhar" />
                    <ChevronDown />
                  </Wrapper9>
                </div>
              </InputDropdown>
            </div>
            <div className="content-stretch flex gap-[16px] items-start relative shrink-0" data-name="Row">
              <InputDropdown>
                <InputWithLabelText text="Division" />
              </InputDropdown>
              <InputDropdown>
                <InputWithLabelText1 text="Brigade" />
              </InputDropdown>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[40px] items-end relative shrink-0" data-name="Form">
            <div className="content-stretch flex gap-[16px] items-start relative shrink-0" data-name="Row">
              <InputDropdown>
                <div className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full" data-name="Input with label">
                  <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#344054] text-[14px] text-left">Battalion</p>
                  <Wrapper9>
                    <ContentText text="Ferozepur" />
                    <ChevronDown />
                  </Wrapper9>
                </div>
              </InputDropdown>
              <InputDropdown>
                <div className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full" data-name="Input with label">
                  <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#344054] text-[14px] text-left">Company</p>
                  <Wrapper9>
                    <ContentText text="Vasant Kunj" />
                    <ChevronDown />
                  </Wrapper9>
                </div>
              </InputDropdown>
            </div>
            <div className="content-stretch flex gap-[16px] items-start relative shrink-0" data-name="Row">
              <InputDropdown>
                <InputWithLabelText text="Platoon" />
              </InputDropdown>
              <InputDropdown>
                <InputWithLabelText1 text="Section" />
              </InputDropdown>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute left-[863px] top-[840px] w-[579px]" data-name="_Modal actions">
        <div className="flex flex-col items-end justify-center size-full">
          <div className="content-stretch flex flex-col items-end justify-center pt-[24px] relative w-full">
            <div className="h-[25px] relative shrink-0 w-full" data-name="Divider-wrap">
              <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 579 25">
                <g id="Divider-wrap">
                  <path clipRule="evenodd" d="M579 1H0V0H579V1Z" fill="var(--fill-0, #EAECF0)" fillRule="evenodd" id="Divider" />
                </g>
              </svg>
            </div>
            <div className="relative shrink-0 w-full" data-name="Content">
              <div className="flex flex-row justify-end size-full">
                <div className="content-stretch flex gap-[12px] items-start justify-end pb-[24px] px-[24px] relative w-full">
                  <div className="bg-white relative rounded-[2px] self-stretch shrink-0" data-name="Buttons/Button">
                    <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
                      <div className="content-stretch flex gap-[6px] h-full items-center justify-center px-[16px] py-[10px] relative">
                        <Text4 text="Back" />
                      </div>
                    </div>
                    <div aria-hidden="true" className="absolute border border-[#d0d5dd] border-solid inset-0 pointer-events-none rounded-[2px]" />
                  </div>
                  <Wrapper18 additionalClassNames="bg-black rounded-[2px]">
                    <div className="content-stretch flex gap-[6px] items-center justify-center px-[16px] py-[10px] relative">
                      <TextPaddingText text="Confirm" />
                    </div>
                  </Wrapper18>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}