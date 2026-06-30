import clsx from "clsx";
import svgPaths from "./svg-v72c6foucm";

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

function Wrapper1({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="flex flex-row items-center justify-center size-full">
      <div className="content-stretch flex gap-[2px] items-center justify-center px-[8px] py-[4px] relative">{children}</div>
    </div>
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
type ChangeTextProps = {
  text: string;
};

function ChangeText({ text, children }: React.PropsWithChildren<ChangeTextProps>) {
  return (
    <div className="bg-[#ecfdf3] relative rounded-[999px] shrink-0">
      <div aria-hidden="true" className="absolute border border-[#abefc6] border-solid inset-0 pointer-events-none rounded-[999px]" />
      <Wrapper1>
        <Wrapper>{children}</Wrapper>
        <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#067647] text-[14px] text-center">{text}</p>
      </Wrapper1>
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

export default function Container() {
  return (
    <div className="content-stretch flex flex-col items-start pr-[32px] relative size-full" data-name="Container">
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
                  <Wrapper1>
                    <Wrapper>
                      <path d={svgPaths.p2e1b3c60} id="Icon" stroke="var(--stroke-0, #F04438)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                    </Wrapper>
                    <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#b42318] text-[14px] text-center">10%</p>
                  </Wrapper1>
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
  );
}