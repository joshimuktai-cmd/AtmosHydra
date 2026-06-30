import clsx from "clsx";
import svgPaths from "./svg-aj5sq9bmc5";
type MetricItemProps = {
  additionalClassNames?: string;
};

function MetricItem({ children, additionalClassNames = "" }: React.PropsWithChildren<MetricItemProps>) {
  return (
    <div className={clsx("bg-white min-w-[320px] relative rounded-[4px]", additionalClassNames)}>
      <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[4px] shadow-[0px_2px_4px_0px_rgba(112,120,143,0.16)]" />
      <div className="content-stretch flex flex-col items-start min-w-[inherit] p-[24px] relative w-full">{children}</div>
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
type ChangeAndTextTextProps = {
  text: string;
};

function ChangeAndTextText({ text, children }: React.PropsWithChildren<ChangeAndTextTextProps>) {
  return (
    <div className="content-stretch flex gap-[8px] items-center relative shrink-0">
      <div className="bg-[#fef3f2] relative rounded-[999px] shrink-0" data-name="_Change">
        <div aria-hidden="true" className="absolute border border-[#fecdca] border-solid inset-0 pointer-events-none rounded-[999px]" />
        <Wrapper1>{children}</Wrapper1>
      </div>
      <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#475467] text-[14px]">{text}</p>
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
type TextProps = {
  text: string;
};

function Text({ text, children }: React.PropsWithChildren<TextProps>) {
  return (
    <div className="content-stretch flex gap-[8px] items-center relative shrink-0">
      <div className="bg-[#ecfdf3] relative rounded-[999px] shrink-0" data-name="_Change">
        <div aria-hidden="true" className="absolute border border-[#abefc6] border-solid inset-0 pointer-events-none rounded-[999px]" />
        <Wrapper1>{children}</Wrapper1>
      </div>
      <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#475467] text-[14px]">{text}</p>
    </div>
  );
}

function MetricGroupDropdown() {
  return (
    <button className="absolute cursor-pointer right-[20px] top-[20px]">
      <div className="content-stretch flex flex-col items-start relative">
        <div className="overflow-clip relative shrink-0 size-[20px]" data-name="info-circle">
          <div className="absolute inset-[8.33%]" data-name="Icon">
            <div className="absolute inset-[-5%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.3333 18.3333">
                <path d={svgPaths.p1f3a5600} id="Icon" stroke="var(--stroke-0, #D0D5DD)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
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
    <Text text={text1}>
      <Wrapper>{children}</Wrapper>
      <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#067647] text-[14px] text-center">{text}</p>
    </Text>
  );
}

export default function Frame() {
  return (
    <div className="content-stretch flex flex-col items-start relative size-full">
      <div className="content-stretch flex flex-col items-start relative shrink-0 w-[1304px]">
        <div className="content-start flex flex-wrap gap-[24px] items-start relative shrink-0 w-full" data-name="Metric group">
          <MetricItem additionalClassNames="shrink-0 w-[419px]">
            <MetricGroupDropdown />
            <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full" data-name="Heading and number">
              <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#475467] text-[14px] w-full whitespace-pre-wrap">Total Energy Input</p>
              <div className="content-center flex flex-wrap gap-y-[12px] items-center justify-between relative shrink-0 w-full" data-name="Number and badge">
                <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[32px] relative shrink-0 text-[#101828] text-[24px]">29,430 MWh</p>
                <Text text="vs last month">
                  <Wrapper>
                    <path d={svgPaths.p242052e0} id="Icon" stroke="var(--stroke-0, #17B26A)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                  </Wrapper>
                  <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#067647] text-[14px] text-center">10%</p>
                </Text>
              </div>
            </div>
          </MetricItem>
          <MetricItem additionalClassNames="flex-[1_0_0] min-h-px">
            <div className="absolute overflow-clip right-[20px] size-[20px] top-[20px]" data-name="Dropdown">
              <div className="absolute inset-[8.33%]" data-name="Icon">
                <div className="absolute inset-[-4.5%]">
                  <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.1667 18.1667">
                    <path d={svgPaths.p316a1a80} id="Icon" stroke="var(--stroke-0, #D0D5DD)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full" data-name="Heading and number">
              <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#475467] text-[14px] w-full whitespace-pre-wrap">{`Average AT&C Losses`}</p>
              <div className="content-center flex flex-wrap gap-y-[12px] items-center justify-between relative shrink-0 w-full" data-name="Number and badge">
                <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[32px] relative shrink-0 text-[#101828] text-[24px]">12.4 %</p>
                <ChangeAndText text="4%" text1="vs last month">
                  <path d={svgPaths.p2e1b3c60} id="Icon" stroke="var(--stroke-0, #17B26A)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </ChangeAndText>
              </div>
            </div>
          </MetricItem>
          <MetricItem additionalClassNames="shrink-0 w-[419px]">
            <MetricGroupDropdown />
            <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full" data-name="Heading and number">
              <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[0] relative shrink-0 text-[#475467] text-[14px] w-full whitespace-pre-wrap">
                <span className="leading-[20px]">Total Energy Loss (</span>
                <span className="font-['Figtree:Bold','Noto_Sans:Bold',sans-serif] font-bold leading-[20px]">₹</span>
                <span className="leading-[20px]">)</span>
              </p>
              <div className="content-center flex flex-wrap gap-y-[12px] items-center justify-between relative shrink-0 w-full" data-name="Number and badge">
                <p className="font-['Figtree:SemiBold','Noto_Sans:SemiBold',sans-serif] font-semibold leading-[32px] relative shrink-0 text-[#101828] text-[24px]">₹2.4 L</p>
                <ChangeAndTextText text="vs last month">
                  <Wrapper>
                    <path d={svgPaths.p2e1b3c60} id="Icon" stroke="var(--stroke-0, #F04438)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                  </Wrapper>
                  <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#b42318] text-[14px] text-center">6%</p>
                </ChangeAndTextText>
              </div>
            </div>
          </MetricItem>
          <MetricItem additionalClassNames="flex-[1_0_0] min-h-px">
            <MetricGroupDropdown />
            <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full" data-name="Heading and number">
              <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#475467] text-[14px] w-full whitespace-pre-wrap">{`Average T&D Loss`}</p>
              <div className="content-center flex flex-wrap gap-y-[12px] items-center justify-between relative shrink-0 w-full" data-name="Number and badge">
                <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[32px] relative shrink-0 text-[#101828] text-[24px]">10.2%</p>
                <ChangeAndText text="5%" text1="vs last month">
                  <path d={svgPaths.p2e1b3c60} id="Icon" stroke="var(--stroke-0, #17B26A)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </ChangeAndText>
              </div>
            </div>
          </MetricItem>
          <MetricItem additionalClassNames="flex-[1_0_0] min-h-px">
            <MetricGroupDropdown />
            <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full" data-name="Heading and number">
              <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#475467] text-[14px] w-full whitespace-pre-wrap">Average Billing Loss</p>
              <div className="content-center flex flex-wrap gap-y-[12px] items-center justify-between relative shrink-0 w-full" data-name="Number and badge">
                <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[32px] relative shrink-0 text-[#101828] text-[24px]">6.2%</p>
                <ChangeAndText text="2%" text1="vs last month">
                  <path d={svgPaths.p2e1b3c60} id="Icon" stroke="var(--stroke-0, #17B26A)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </ChangeAndText>
              </div>
            </div>
          </MetricItem>
          <MetricItem additionalClassNames="shrink-0 w-[419px]">
            <MetricGroupDropdown />
            <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full" data-name="Heading and number">
              <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#475467] text-[14px] w-full whitespace-pre-wrap">Average Collection Loss</p>
              <div className="content-center flex flex-wrap gap-y-[12px] items-center justify-between relative shrink-0 w-full" data-name="Number and badge">
                <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[32px] relative shrink-0 text-[#101828] text-[24px]">6.2%</p>
                <ChangeAndTextText text="vs last month">
                  <Wrapper>
                    <path d={svgPaths.p242052e0} id="Icon" stroke="var(--stroke-0, #F04438)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                  </Wrapper>
                  <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[20px] relative shrink-0 text-[#b42318] text-[14px] text-center">4%</p>
                </ChangeAndTextText>
              </div>
            </div>
          </MetricItem>
        </div>
      </div>
    </div>
  );
}