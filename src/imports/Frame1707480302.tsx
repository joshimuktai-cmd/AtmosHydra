import clsx from "clsx";
import svgPaths from "./svg-w061veul66";
const imgFileUpload = "";
const imgImage = "";

function Wrapper1({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="relative shrink-0">
      <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">{children}</div>
    </div>
  );
}
type WrapperProps = {
  additionalClassNames?: string;
};

function Wrapper({ children, additionalClassNames = "" }: React.PropsWithChildren<WrapperProps>) {
  return (
    <div className={clsx("flex-[1_0_0] h-[36px] min-h-px min-w-px relative rounded-[6px]", additionalClassNames)}>
      <div className="flex flex-row items-center justify-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex items-center justify-center px-[12px] py-[8px] relative size-full">{children}</div>
      </div>
    </div>
  );
}
type TextAndIconTextProps = {
  text: string;
};

function TextAndIconText({ text }: TextAndIconTextProps) {
  return (
    <div className="content-stretch flex items-center relative shrink-0">
      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[14px] text-black w-[156px] whitespace-pre-wrap">{text}</p>
    </div>
  );
}
type Helper3Props = {
  text: string;
  text1: string;
};

function Helper3({ text, text1 }: Helper3Props) {
  return (
    <div className="content-stretch flex font-['Figtree:Regular',sans-serif] font-normal items-start relative shrink-0 text-[#182230] text-[14px]">
      <p className="leading-[20px] relative shrink-0">{text}</p>
      <ul className="block leading-[0] relative shrink-0 whitespace-nowrap">
        <li className="list-disc ms-[21px] whitespace-pre-wrap">
          <span className="leading-[20px]">{text1}</span>
        </li>
      </ul>
    </div>
  );
}
type Helper2Props = {
  text: string;
  text1: string;
};

function Helper2({ text, text1 }: Helper2Props) {
  return (
    <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[0] relative shrink-0 text-[#101828] text-[0px]">
      <span className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] text-[14px] text-black">{text}</span>
      <span className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[18px] text-[12px] text-black">{` `}</span>
      <span className="font-['Figtree:Regular',sans-serif] font-normal leading-[18px] text-[12px]">{text1}</span>
    </p>
  );
}

function ChevronRight() {
  return (
    <div className="overflow-clip relative shrink-0 size-[20px]">
      <div className="absolute bottom-1/4 left-[37.5%] right-[37.5%] top-1/4" data-name="Icon">
        <div className="absolute inset-[-6.65%_-13.3%]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 6.33 11.33">
            <path d={svgPaths.p2727296} id="Icon" stroke="var(--stroke-0, #98A2B3)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33" />
          </svg>
        </div>
      </div>
    </div>
  );
}
type Helper1Props = {
  text: string;
  text1: string;
};

function Helper1({ text, text1 }: Helper1Props) {
  return (
    <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[0] relative shrink-0 text-[#101828] text-[0px]">
      <span className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] text-[14px] text-black">{text}</span>
      <span className="leading-[20px] text-[14px]">{` `}</span>
      <span className="font-['Figtree:Regular',sans-serif] font-normal leading-[18px] text-[12px]">{text1}</span>
    </p>
  );
}
type HelperProps = {
  text: string;
  text1: string;
};

function Helper({ text, text1 }: HelperProps) {
  return (
    <div className="content-stretch flex items-center justify-between pb-[32px] relative shrink-0 w-full">
      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
      <Helper1 text={text} text1={text1} />
      <ChevronRight />
    </div>
  );
}
type FileUploadBaseProps = {
  additionalClassNames?: string;
};

function FileUploadBase({ additionalClassNames = "" }: FileUploadBaseProps) {
  return (
    <div className={clsx("bg-[#fb0000] relative rounded-[12px] w-full", additionalClassNames)}>
      <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[12px]" />
      <div className="flex flex-col items-center size-full">
        <div className="content-stretch flex flex-col items-center px-[24px] py-[16px] size-full" />
      </div>
    </div>
  );
}
type ButtonsButtonText1Props = {
  text: string;
};

function ButtonsButtonText1({ text }: ButtonsButtonText1Props) {
  return (
    <Wrapper1>
      <div className="content-stretch flex gap-[8px] items-center justify-center relative">
        <ul className="block font-['Figtree:SemiBold',sans-serif] font-semibold leading-[0] relative shrink-0 text-[14px] text-black whitespace-nowrap">
          <li className="list-disc ms-[21px] whitespace-pre-wrap">
            <span className="leading-[20px]">{text}</span>
          </li>
        </ul>
      </div>
    </Wrapper1>
  );
}
type Text1Props = {
  text: string;
  additionalClassNames?: string;
};

function Text1({ text, additionalClassNames = "" }: Text1Props) {
  return (
    <div className={clsx("content-stretch flex items-center relative", additionalClassNames)}>
      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[14px] text-black">{text}</p>
    </div>
  );
}
type ButtonsButtonTextProps = {
  text: string;
};

function ButtonsButtonText({ text }: ButtonsButtonTextProps) {
  return (
    <Wrapper1>
      <Text1 text={text} additionalClassNames="gap-[8px] justify-center" />
    </Wrapper1>
  );
}
type TextProps = {
  text: string;
};

function Text({ text }: TextProps) {
  return (
    <div className="content-stretch flex items-center pb-[8px] relative shrink-0 w-full">
      <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[18px] relative shrink-0 text-[#475467] text-[12px] w-[350px] whitespace-pre-wrap">{text}</p>
    </div>
  );
}
type ContentTabButtonBaseTextProps = {
  text: string;
};

function ContentTabButtonBaseText({ text }: ContentTabButtonBaseTextProps) {
  return (
    <Wrapper>
      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#667085] text-[14px]">{text}</p>
    </Wrapper>
  );
}

export default function Frame() {
  return (
    <div className="bg-white content-stretch flex flex-col gap-[24px] items-start relative size-full">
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
                    <Wrapper additionalClassNames="bg-white shadow-[0px_4px_12px_0px_rgba(112,121,143,0.12)]">
                      <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#344054] text-[14px]">General</p>
                    </Wrapper>
                    <ContentTabButtonBaseText text="Tech" />
                    <ContentTabButtonBaseText text="Connections" />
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
                <Text text="General" />
                <div className="content-stretch flex gap-[32px] items-start pb-[16px] relative shrink-0 w-full">
                  <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                  <div className="content-stretch flex flex-[1_0_0] items-start min-h-px min-w-px relative">
                    <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                      <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#182230] text-[14px] w-[104px] whitespace-pre-wrap">Geo</p>
                      <div className="content-stretch flex gap-[8px] items-center relative shrink-0">
                        <ButtonsButtonText text="27.167943, 75.730096" />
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
                      <Text1 text="SS/3311/01" additionalClassNames="shrink-0" />
                    </div>
                  </div>
                  <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] h-[48px] items-start min-h-px min-w-px relative" data-name="Label and text">
                    <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#182230] text-[14px] w-[140px] whitespace-pre-wrap">Substation Code</p>
                    <Text1 text="123" additionalClassNames="shrink-0" />
                  </div>
                </div>
                <div className="content-stretch flex items-start pb-[16px] relative shrink-0 w-full">
                  <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                  <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                    <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#182230] text-[14px] w-[104px] whitespace-pre-wrap">Incoming asset</p>
                    <div className="content-stretch flex gap-[8px] items-center relative shrink-0 w-full" data-name="Text and icon">
                      <div className="content-stretch flex items-start relative shrink-0">
                        <ButtonsButtonText text="33kV Prithipura Feeder" />
                        <ButtonsButtonText1 text="1234567" />
                      </div>
                      <Wrapper1>
                        <div className="content-stretch flex gap-[8px] items-center justify-center" />
                      </Wrapper1>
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
                            <FileUploadBase additionalClassNames="h-[80px] shrink-0" />
                          </div>
                          <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-[-7.35px] mt-[100.8px] place-items-start relative row-1" data-name="Mask group">
                            <div className="col-1 ml-0 mt-0 relative rounded-[4px] row-1 size-[84px]" data-name="File upload">
                              <div aria-hidden="true" className="absolute inset-0 pointer-events-none rounded-[4px]">
                                <div className="absolute bg-white inset-0 rounded-[4px]" />
                                <img alt="" className="absolute max-w-none object-cover rounded-[4px] size-full" src={imgFileUpload} />
                              </div>
                              <div className="content-stretch flex flex-col items-start relative size-full">
                                <FileUploadBase additionalClassNames="flex-[1_0_0] min-h-px min-w-px" />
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
                    <Text1 text="2500 sq.ft" additionalClassNames="shrink-0" />
                  </div>
                  <div className="content-stretch flex flex-[1_0_0] items-start min-h-px min-w-px relative">
                    <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                      <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#182230] text-[14px] w-[117px] whitespace-pre-wrap">Commission Year</p>
                      <Text1 text="2020" additionalClassNames="shrink-0" />
                    </div>
                  </div>
                  <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                    <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#182230] text-[14px]">Fencing</p>
                    <Text1 text="10 MVA" additionalClassNames="shrink-0" />
                  </div>
                </div>
                <div className="content-stretch flex gap-[32px] items-start relative shrink-0 w-full">
                  <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[304px]" data-name="Label and text">
                    <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#182230] text-[14px]">JEN Sub - Office</p>
                    <Text1 text="Yes" additionalClassNames="shrink-0" />
                  </div>
                  <div className="content-stretch flex flex-col gap-[8px] items-start leading-[20px] relative shrink-0 text-[14px] w-[304px]">
                    <p className="font-['Figtree:Regular',sans-serif] font-normal relative shrink-0 text-[#182230]">Office Name</p>
                    <p className="font-['Figtree:SemiBold',sans-serif] font-semibold relative shrink-0 text-black">Adarsh Nagar Substation, Jaipur</p>
                  </div>
                </div>
                <Text text="Administration" />
                <div className="content-stretch flex gap-[32px] items-start relative shrink-0 w-full">
                  <div className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-[304px]" data-name="Label and text">
                    <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] min-w-full relative shrink-0 text-[#182230] text-[14px] w-[min-content] whitespace-pre-wrap">Officer In-charge</p>
                    <div className="content-stretch flex items-start relative shrink-0">
                      <ButtonsButtonText text="Rajesh Kumar" />
                      <ButtonsButtonText1 text="JE, Prithipura" />
                    </div>
                  </div>
                  <div className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-[304px]" data-name="Label and text">
                    <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] min-w-full relative shrink-0 text-[#182230] text-[14px] w-[min-content] whitespace-pre-wrap">Contact</p>
                    <ButtonsButtonText text="+91 9876543210" />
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
              <Text text="Tech Specification" />
              <div className="content-stretch flex gap-[32px] items-start pb-[16px] relative shrink-0 w-full">
                <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                <div className="content-stretch flex flex-[1_0_0] items-start min-h-px min-w-px relative">
                  <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                    <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#182230] text-[14px] w-[128px] whitespace-pre-wrap">Incoming Voltage</p>
                    <Text1 text="33 kV" additionalClassNames="shrink-0" />
                  </div>
                </div>
                <div className="content-stretch flex flex-[1_0_0] items-start min-h-px min-w-px relative">
                  <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                    <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#182230] text-[14px] w-[117px] whitespace-pre-wrap">Outgoing Voltage</p>
                    <Text1 text="11 kV" additionalClassNames="shrink-0" />
                  </div>
                </div>
                <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                  <p className="font-['Figtree:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#182230] text-[14px] w-[140px] whitespace-pre-wrap">Capacity</p>
                  <Text1 text="10 MVA" additionalClassNames="shrink-0" />
                </div>
              </div>
              <Text text="Device Details" />
              <div className="content-stretch flex flex-col items-start relative shrink-0 w-full">
                <div className="content-stretch flex flex-col gap-[32px] items-start relative shrink-0 w-full">
                  <Helper text="Incoming Feeder" text1="(04)" />
                  <Helper text="Busbar" text1="(02)" />
                  <Helper text="Bus Coupler" text1="(01)" />
                  <Helper text="HV Bay (Power Transformer)" text1="(02)" />
                  <Helper text="Power Transformer" text1="(02)" />
                  <div className="content-stretch flex items-center justify-between pb-[32px] relative shrink-0 w-full">
                    <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                    <div className="content-stretch flex flex-[1_0_0] items-center justify-between min-h-px min-w-px relative">
                      <Helper1 text="LV Bay (Power Transformer)" text1="(02)" />
                      <ChevronRight />
                    </div>
                  </div>
                  <div className="content-stretch flex items-center justify-between pb-[32px] relative shrink-0 w-full">
                    <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                    <div className="content-stretch flex flex-[1_0_0] items-center justify-between min-h-px min-w-px relative">
                      <Helper2 text="Busbar" text1="(03)" />
                      <ChevronRight />
                    </div>
                  </div>
                  <div className="content-stretch flex items-center justify-between pb-[32px] relative shrink-0 w-full">
                    <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                    <Helper2 text="Busbar Coupler" text1="(02)" />
                    <ChevronRight />
                  </div>
                  <div className="content-stretch flex items-start justify-between relative shrink-0 w-full">
                    <Helper2 text="Outgoing Feeder" text1="(24)" />
                    <ChevronRight />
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
              <Text text="Upstream Assets" />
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
                  <Text1 text="Big Electric Pvt. Ltd" additionalClassNames="shrink-0" />
                </div>
              </div>
              <Text text="Feeder Details" />
              <div className="content-stretch flex items-start pb-[16px] relative shrink-0 w-full">
                <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                  <Helper3 text="66 kV" text1="HV/66/A/001" />
                  <div className="content-stretch flex items-center relative shrink-0 w-full" data-name="Text and icon">
                    <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[14px] text-black w-[291px] whitespace-pre-wrap">{`66 kV FDR C-3 Janakpuri Complaint Centre `}</p>
                  </div>
                </div>
              </div>
              <div className="content-stretch flex items-start pb-[16px] relative shrink-0 w-full">
                <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                  <Helper3 text="11 kV" text1="MV/11/A/001" />
                  <div className="content-stretch flex items-center relative shrink-0" data-name="Text and icon">
                    <p className="font-['Figtree:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[14px] text-black w-[319px] whitespace-pre-wrap">11 kV FDR C-3 Complaint Centre, Janakpuri</p>
                  </div>
                </div>
              </div>
              <div className="content-stretch flex items-start pb-[16px] relative shrink-0 w-full">
                <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                  <Helper3 text="11 kV" text1="MV/11/A/001" />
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
                  <Helper3 text="11 kV" text1="MV/11/A/001" />
                  <TextAndIconText text="11 kV FDR C-5 Janakpuri" />
                </div>
              </div>
              <div className="content-stretch flex items-start pb-[16px] relative shrink-0 w-full">
                <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
                <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px min-w-px relative" data-name="Label and text">
                  <Helper3 text="11 kV" text1="MV/11/A/001" />
                  <TextAndIconText text="11 kV FDR C-6 Janakpuri" />
                </div>
              </div>
              <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[350px]" data-name="Label and text">
                <Helper3 text="11 kV" text1="MV/11/A/001" />
                <TextAndIconText text="11 kV FDR C-7 Janakpuri" />
              </div>
            </div>
          </div>
        </div>
        <div className="bg-[#f9fafb] content-stretch flex h-[3014px] items-start px-[4px] py-[24px] relative shrink-0">
          <div className="bg-[#d0d5dd] h-[240px] rounded-[4px] shrink-0 w-[8px]" />
        </div>
      </div>
    </div>
  );
}