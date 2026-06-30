import clsx from "clsx";
import svgPaths from "./svg-vbh6najsbb";

function Wrapper1({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="flex flex-row items-center justify-center size-full">
      <div className="content-stretch flex items-center justify-center relative">{children}</div>
    </div>
  );
}
type WrapperProps = {
  supportingText: boolean;
  additionalClassNames?: string;
};

function Wrapper({ supportingText, children, additionalClassNames = "" }: React.PropsWithChildren<WrapperProps>) {
  return (
    <div className="content-stretch flex gap-[8px] items-start relative w-full">
      <div className="content-stretch flex items-center justify-center pt-[2px] relative shrink-0" data-name="Input">
        {children}
      </div>
      <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
    </div>
  );
}

function CommandDropdownMenuItem({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="relative shrink-0 w-full">
      <div className="flex flex-row items-center size-full">
        <div className="content-stretch flex items-center px-[8px] py-[2px] relative w-full">{children}</div>
      </div>
    </div>
  );
}

function Content({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="flex-[1_0_0] min-h-px min-w-px relative rounded-[8px]">
      <div className="flex flex-row items-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex gap-[8px] items-center pl-[10px] pr-[8px] py-[8px] relative w-full">{children}</div>
      </div>
    </div>
  );
}
type TextAndSupportingTextTextProps = {
  text: string;
};

function TextAndSupportingTextText({ text }: TextAndSupportingTextTextProps) {
  return (
    <div className="content-stretch flex flex-[1_0_0] gap-[8px] items-baseline min-h-px min-w-px relative">
      <p className="font-['Figtree:Medium',sans-serif] font-medium leading-[28px] relative shrink-0 text-[#101828] text-[18px]">{text}</p>
    </div>
  );
}
type CheckboxHelper28Props = {
  additionalClassNames?: string;
};

function CheckboxHelper28({ additionalClassNames = "" }: CheckboxHelper28Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#7839ee] relative rounded-[4px] shrink-0 size-[16px]" state="Focused" />
    </div>
  );
}
type CheckboxHelper27Props = {
  additionalClassNames?: string;
};

function CheckboxHelper27({ additionalClassNames = "" }: CheckboxHelper27Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="relative rounded-[10px] shrink-0 size-[20px]" size="md" type="Radio" />
    </div>
  );
}
type CheckboxHelper26Props = {
  additionalClassNames?: string;
};

function CheckboxHelper26({ additionalClassNames = "" }: CheckboxHelper26Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="block cursor-pointer relative rounded-[10px] shrink-0 size-[20px]" size="md" state="Hover" type="Radio" />
    </div>
  );
}
type CheckboxHelper25Props = {
  additionalClassNames?: string;
};

function CheckboxHelper25({ additionalClassNames = "" }: CheckboxHelper25Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="block cursor-pointer relative rounded-[6px] shrink-0 size-[20px]" size="md" state="Hover" />
    </div>
  );
}
type CheckboxHelper24Props = {
  additionalClassNames?: string;
};

function CheckboxHelper24({ additionalClassNames = "" }: CheckboxHelper24Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="block cursor-pointer relative rounded-[8px] shrink-0 size-[16px]" state="Hover" type="Radio" />
    </div>
  );
}
type CheckboxHelper23Props = {
  additionalClassNames?: string;
};

function CheckboxHelper23({ additionalClassNames = "" }: CheckboxHelper23Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="block cursor-pointer relative rounded-[4px] shrink-0 size-[16px]" state="Hover" />
    </div>
  );
}
type CheckboxHelper22Props = {
  additionalClassNames?: string;
};

function CheckboxHelper22({ additionalClassNames = "" }: CheckboxHelper22Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="bg-[#f9fafb] relative rounded-[10px] shrink-0 size-[20px]" size="md" state="Disabled" type="Radio" />
    </div>
  );
}
type CheckboxHelper21Props = {
  additionalClassNames?: string;
};

function CheckboxHelper21({ additionalClassNames = "" }: CheckboxHelper21Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="bg-[#f9fafb] relative rounded-[6px] shrink-0 size-[20px]" size="md" state="Disabled" />
    </div>
  );
}
type CheckboxHelper20Props = {
  additionalClassNames?: string;
};

function CheckboxHelper20({ additionalClassNames = "" }: CheckboxHelper20Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="bg-[#f9fafb] relative rounded-[8px] shrink-0 size-[16px]" state="Disabled" type="Radio" />
    </div>
  );
}
type CheckboxHelper19Props = {
  additionalClassNames?: string;
};

function CheckboxHelper19({ additionalClassNames = "" }: CheckboxHelper19Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="bg-[#f9fafb] relative rounded-[4px] shrink-0 size-[16px]" state="Disabled" />
    </div>
  );
}
type CheckboxHelper18Props = {
  additionalClassNames?: string;
};

function CheckboxHelper18({ additionalClassNames = "" }: CheckboxHelper18Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="bg-white relative rounded-[10px] shrink-0 size-[20px]" size="md" state="Focused" type="Radio" />
    </div>
  );
}
type CheckboxHelper17Props = {
  additionalClassNames?: string;
};

function CheckboxHelper17({ additionalClassNames = "" }: CheckboxHelper17Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="bg-white relative rounded-[6px] shrink-0 size-[20px]" size="md" state="Focused" />
    </div>
  );
}
type CheckboxHelper16Props = {
  additionalClassNames?: string;
};

function CheckboxHelper16({ additionalClassNames = "" }: CheckboxHelper16Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="bg-white relative rounded-[8px] shrink-0 size-[16px]" state="Focused" type="Radio" />
    </div>
  );
}
type CheckboxHelper15Props = {
  additionalClassNames?: string;
};

function CheckboxHelper15({ additionalClassNames = "" }: CheckboxHelper15Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase className="bg-white relative rounded-[4px] shrink-0 size-[16px]" state="Focused" />
    </div>
  );
}
type CheckboxHelper14Props = {
  additionalClassNames?: string;
};

function CheckboxHelper14({ additionalClassNames = "" }: CheckboxHelper14Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#7839ee] relative rounded-[10px] shrink-0 size-[20px]" size="md" type="Radio" />
    </div>
  );
}
type CheckboxHelper13Props = {
  additionalClassNames?: string;
};

function CheckboxHelper13({ additionalClassNames = "" }: CheckboxHelper13Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#7839ee] relative rounded-[6px] shrink-0 size-[20px]" size="md" />
    </div>
  );
}
type CheckboxHelper12Props = {
  additionalClassNames?: string;
};

function CheckboxHelper12({ additionalClassNames = "" }: CheckboxHelper12Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#7839ee] relative rounded-[8px] shrink-0 size-[16px]" type="Radio" />
    </div>
  );
}
type CheckboxHelper11Props = {
  additionalClassNames?: string;
};

function CheckboxHelper11({ additionalClassNames = "" }: CheckboxHelper11Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#7839ee] relative rounded-[4px] shrink-0 size-[16px]" />
    </div>
  );
}
type CheckboxHelper10Props = {
  additionalClassNames?: string;
};

function CheckboxHelper10({ additionalClassNames = "" }: CheckboxHelper10Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#7839ee] cursor-pointer relative rounded-[10px] shrink-0 size-[20px]" size="md" state="Hover" type="Radio" />
    </div>
  );
}
type CheckboxHelper9Props = {
  additionalClassNames?: string;
};

function CheckboxHelper9({ additionalClassNames = "" }: CheckboxHelper9Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#7839ee] cursor-pointer relative rounded-[6px] shrink-0 size-[20px]" size="md" state="Hover" />
    </div>
  );
}
type CheckboxHelper8Props = {
  additionalClassNames?: string;
};

function CheckboxHelper8({ additionalClassNames = "" }: CheckboxHelper8Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#7839ee] cursor-pointer relative rounded-[8px] shrink-0 size-[16px]" state="Hover" type="Radio" />
    </div>
  );
}
type CheckboxHelper7Props = {
  additionalClassNames?: string;
};

function CheckboxHelper7({ additionalClassNames = "" }: CheckboxHelper7Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#7839ee] cursor-pointer relative rounded-[4px] shrink-0 size-[16px]" state="Hover" />
    </div>
  );
}
type CheckboxHelper6Props = {
  additionalClassNames?: string;
};

function CheckboxHelper6({ additionalClassNames = "" }: CheckboxHelper6Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#f9fafb] relative rounded-[10px] shrink-0 size-[20px]" size="md" state="Disabled" type="Radio" />
    </div>
  );
}
type CheckboxHelper5Props = {
  additionalClassNames?: string;
};

function CheckboxHelper5({ additionalClassNames = "" }: CheckboxHelper5Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#f9fafb] relative rounded-[6px] shrink-0 size-[20px]" size="md" state="Disabled" />
    </div>
  );
}
type CheckboxHelper4Props = {
  additionalClassNames?: string;
};

function CheckboxHelper4({ additionalClassNames = "" }: CheckboxHelper4Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#f9fafb] relative rounded-[8px] shrink-0 size-[16px]" state="Disabled" type="Radio" />
    </div>
  );
}
type CheckboxHelper3Props = {
  additionalClassNames?: string;
};

function CheckboxHelper3({ additionalClassNames = "" }: CheckboxHelper3Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#f9fafb] relative rounded-[4px] shrink-0 size-[16px]" state="Disabled" />
    </div>
  );
}
type CheckboxHelper2Props = {
  additionalClassNames?: string;
};

function CheckboxHelper2({ additionalClassNames = "" }: CheckboxHelper2Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#7839ee] relative rounded-[10px] shrink-0 size-[20px]" size="md" state="Focused" type="Radio" />
    </div>
  );
}
type CheckboxHelper1Props = {
  additionalClassNames?: string;
};

function CheckboxHelper1({ additionalClassNames = "" }: CheckboxHelper1Props) {
  return (
    <div className={clsx("content-stretch flex items-center justify-center relative", additionalClassNames)}>
      <CheckboxBase checked className="bg-[#7839ee] relative rounded-[6px] shrink-0 size-[20px]" size="md" state="Focused" />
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
      <CheckboxBase checked className="bg-[#7839ee] relative rounded-[8px] shrink-0 size-[16px]" state="Focused" type="Radio" />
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
    <div className={clsx("absolute overflow-clip", additionalClassNames)}>
      <div className="absolute bottom-[29.17%] left-[16.67%] right-[16.67%] top-1/4" data-name="Icon">
        <div className="absolute inset-[-9.09%_-6.25%]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18 13">
            <path d="M17 1L6 12L1 7" id="Icon" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          </svg>
        </div>
      </div>
    </div>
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

function Checkbox({ className, checked = true, indeterminate = false, size = "sm", state = "Focused", supportingText = true, text = true, type = "Checkbox" }: CheckboxProps) {
  if (checked && !indeterminate && size === "sm" && type === "Radio" && text && state === "Focused") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, Text=True, State=Focused">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && text && state === "Focused") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, Text=True, State=Focused">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper1 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && text && state === "Focused") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, Text=True, State=Focused">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper2 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && text && state === "Disabled") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, Text=True, State=Disabled">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper3 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && text && state === "Disabled") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, Text=True, State=Disabled">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper4 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && text && state === "Disabled") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, Text=True, State=Disabled">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper5 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && text && state === "Disabled") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, Text=True, State=Disabled">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper6 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && text && state === "Hover") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, Text=True, State=Hover">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper7 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && text && state === "Hover") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, Text=True, State=Hover">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper8 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && text && state === "Hover") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, Text=True, State=Hover">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper9 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && text && state === "Hover") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, Text=True, State=Hover">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper10 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && text && state === "Default") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, Text=True, State=Default">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper11 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && text && state === "Default") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, Text=True, State=Default">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper12 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && text && state === "Default") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, Text=True, State=Default">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper13 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && text && state === "Default") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, Text=True, State=Default">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper14 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Checkbox" && text && state === "Focused") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, Text=True, State=Focused">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper15 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && text && state === "Focused") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, Text=True, State=Focused">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper16 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && text && state === "Focused") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, Text=True, State=Focused">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper17 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && text && state === "Focused") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, Text=True, State=Focused">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper18 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Checkbox" && text && state === "Disabled") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, Text=True, State=Disabled">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper19 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && text && state === "Disabled") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, Text=True, State=Disabled">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper20 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && text && state === "Disabled") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, Text=True, State=Disabled">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper21 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && text && state === "Disabled") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, Text=True, State=Disabled">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper22 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Checkbox" && text && state === "Hover") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, Text=True, State=Hover">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper23 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && text && state === "Hover") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, Text=True, State=Hover">
        <div className="content-stretch flex gap-[8px] items-start relative w-full">
          <CheckboxHelper24 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && text && state === "Hover") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, Text=True, State=Hover">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper25 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && text && state === "Hover") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, Text=True, State=Hover">
        <div className="content-stretch flex gap-[12px] items-start relative w-full">
          <CheckboxHelper26 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Checkbox" && text && state === "Default") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, Text=True, State=Default">
        <Wrapper supportingText={supportingText}>
          <CheckboxBase className="relative rounded-[4px] shrink-0 size-[16px]" />
        </Wrapper>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && text && state === "Default") {
    return (
      <div className={className || "relative w-[344px]"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, Text=True, State=Default">
        <Wrapper supportingText={supportingText}>
          <CheckboxBase className="relative rounded-[8px] shrink-0 size-[16px]" type="Radio" />
        </Wrapper>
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
          <CheckboxHelper27 additionalClassNames="pt-[2px] shrink-0" />
          <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="gap-[2px] leading-[24px] text-[16px]" supportingText={supportingText} />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper28 />
        </div>
      </div>
    );
  }
  if (checked && indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=True, Size=sm, Type=Checkbox, Text=False, State=Focused">
        <Wrapper1>
          <CheckboxBase checked className="bg-[#7839ee] relative rounded-[4px] shrink-0 size-[16px]" indeterminate state="Focused" />
        </Wrapper1>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper1 />
        </div>
      </div>
    );
  }
  if (checked && indeterminate && size === "md" && type === "Checkbox" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=True, Size=md, Type=Checkbox, Text=False, State=Focused">
        <Wrapper1>
          <CheckboxBase checked className="bg-[#7839ee] relative rounded-[6px] shrink-0 size-[20px]" indeterminate size="md" state="Focused" />
        </Wrapper1>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper2 />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper3 />
        </div>
      </div>
    );
  }
  if (checked && indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=True, Size=sm, Type=Checkbox, Text=False, State=Disabled">
        <Wrapper1>
          <CheckboxBase checked className="bg-[#f9fafb] relative rounded-[4px] shrink-0 size-[16px]" indeterminate state="Disabled" />
        </Wrapper1>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper4 />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper5 />
        </div>
      </div>
    );
  }
  if (checked && indeterminate && size === "md" && type === "Checkbox" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=True, Size=md, Type=Checkbox, Text=False, State=Disabled">
        <Wrapper1>
          <CheckboxBase checked className="bg-[#f9fafb] relative rounded-[6px] shrink-0 size-[20px]" indeterminate size="md" state="Disabled" />
        </Wrapper1>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper6 />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper7 />
        </div>
      </div>
    );
  }
  if (checked && indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=True, Size=sm, Type=Checkbox, Text=False, State=Hover">
        <Wrapper1>
          <CheckboxBase checked className="bg-[#7839ee] relative rounded-[4px] shrink-0 size-[16px]" indeterminate state="Hover" />
        </Wrapper1>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper8 />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper9 />
        </div>
      </div>
    );
  }
  if (checked && indeterminate && size === "md" && type === "Checkbox" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=True, Size=md, Type=Checkbox, Text=False, State=Hover">
        <Wrapper1>
          <CheckboxBase checked className="bg-[#7839ee] relative rounded-[6px] shrink-0 size-[20px]" indeterminate size="md" state="Hover" />
        </Wrapper1>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper10 />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, Text=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper11 />
        </div>
      </div>
    );
  }
  if (checked && indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=True, Size=sm, Type=Checkbox, Text=False, State=Default">
        <Wrapper1>
          <CheckboxBase checked className="bg-[#7839ee] relative rounded-[4px] shrink-0 size-[16px]" indeterminate />
        </Wrapper1>
      </div>
    );
  }
  if (checked && !indeterminate && size === "sm" && type === "Radio" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Radio, Text=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper12 />
        </div>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Checkbox" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Checkbox, Text=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper13 />
        </div>
      </div>
    );
  }
  if (checked && indeterminate && size === "md" && type === "Checkbox" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=True, Size=md, Type=Checkbox, Text=False, State=Default">
        <Wrapper1>
          <CheckboxBase checked className="bg-[#7839ee] relative rounded-[6px] shrink-0 size-[20px]" indeterminate size="md" />
        </Wrapper1>
      </div>
    );
  }
  if (checked && !indeterminate && size === "md" && type === "Radio" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=True, Indeterminate=False, Size=md, Type=Radio, Text=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper14 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper23 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper24 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper25 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && !text && state === "Hover") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, Text=False, State=Hover">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper26 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper15 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper16 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper17 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && !text && state === "Focused") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, Text=False, State=Focused">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper18 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper19 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper20 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper21 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && !text && state === "Disabled") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, Text=False, State=Disabled">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper22 />
        </div>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Checkbox" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Checkbox, Text=False, State=Default">
        <Wrapper1>
          <CheckboxBase className="relative rounded-[4px] shrink-0 size-[16px]" />
        </Wrapper1>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "sm" && type === "Radio" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=sm, Type=Radio, Text=False, State=Default">
        <Wrapper1>
          <CheckboxBase className="relative rounded-[8px] shrink-0 size-[16px]" type="Radio" />
        </Wrapper1>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Checkbox" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Checkbox, Text=False, State=Default">
        <Wrapper1>
          <CheckboxBase className="relative rounded-[6px] shrink-0 size-[20px]" size="md" />
        </Wrapper1>
      </div>
    );
  }
  if (!checked && !indeterminate && size === "md" && type === "Radio" && !text && state === "Default") {
    return (
      <div className={className || "relative"} data-name="Checked=False, Indeterminate=False, Size=md, Type=Radio, Text=False, State=Default">
        <div className="flex flex-row items-center justify-center size-full">
          <CheckboxHelper27 />
        </div>
      </div>
    );
  }
  return (
    <div className={className || "relative w-[344px]"} data-name="Checked=True, Indeterminate=False, Size=sm, Type=Checkbox, Text=True, State=Focused">
      <div className="content-stretch flex gap-[8px] items-start relative w-full">
        <CheckboxHelper28 additionalClassNames="pt-[2px] shrink-0" />
        <CheckboxTextAndSupportingTextText text="Remember me" additionalClassNames="leading-[20px] text-[14px]" supportingText={supportingText} />
      </div>
    </div>
  );
}

export default function CommandBar() {
  return (
    <div className="bg-white content-stretch flex flex-col items-start overflow-clip relative rounded-[12px] shadow-[0px_20px_24px_-4px_rgba(92,101,122,0.08),0px_8px_8px_-4px_rgba(92,101,122,0.03)] size-full" data-name="Command bar">
      <div className="bg-white relative shrink-0 w-full" data-name="_Command input">
        <div className="flex flex-row items-center overflow-clip rounded-[inherit] size-full">
          <div className="content-stretch flex gap-[8px] items-center p-[16px] relative w-full">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-name="search-lg">
              <div className="absolute inset-[12.5%]" data-name="Icon">
                <div className="absolute inset-[-5.56%]">
                  <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16.6667 16.6667">
                    <path d={svgPaths.p3190da80} id="Icon" stroke="var(--stroke-0, #667085)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                  </svg>
                </div>
              </div>
            </div>
            <p className="flex-[1_0_0] font-['Figtree:Regular',sans-serif] font-normal leading-[24px] min-h-px min-w-px overflow-hidden relative text-[#667085] text-[16px] text-ellipsis whitespace-nowrap">Search</p>
            <div className="relative shrink-0" data-name="_Command shortcut">
              <div className="content-stretch flex items-start relative">
                <div className="bg-[#f9fafb] content-stretch flex items-start mix-blend-multiply px-[4px] py-[2px] relative rounded-[4px] shrink-0" data-name="Key">
                  <div aria-hidden="true" className="absolute border border-[#eaecf0] border-solid inset-0 pointer-events-none rounded-[4px]" />
                  <p className="font-['Figtree:Regular','Noto_Sans:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#475467] text-[14px]">⌘/</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="absolute border-[#eaecf0] border-b border-solid inset-0 pointer-events-none" />
      </div>
      <div className="content-stretch flex flex-col gap-[2px] items-start overflow-clip py-[16px] relative shrink-0 w-full" data-name="_Command bar menu section">
        <div className="relative shrink-0 w-full" data-name="_Command menu header">
          <div className="flex flex-row items-center size-full">
            <div className="content-stretch flex items-center px-[18px] relative w-full">
              <p className="flex-[1_0_0] font-['Figtree:Medium',sans-serif] font-medium leading-[24px] min-h-px min-w-px relative text-[#475467] text-[16px] whitespace-pre-wrap">Theme</p>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-name="Menu items">
          <CommandDropdownMenuItem>
            <Content>
              <Checkbox checked={false} className="relative shrink-0" state="Default" text={false} type="Radio" />
              <TextAndSupportingTextText text="Satellite View" />
            </Content>
          </CommandDropdownMenuItem>
          <CommandDropdownMenuItem>
            <Content>
              <Checkbox className="relative shrink-0" state="Default" text={false} type="Radio" />
              <TextAndSupportingTextText text="3D Mode" />
            </Content>
          </CommandDropdownMenuItem>
          <CommandDropdownMenuItem>
            <Content>
              <Checkbox checked={false} className="relative shrink-0" state="Default" text={false} type="Radio" />
              <TextAndSupportingTextText text="2D Mode" />
            </Content>
          </CommandDropdownMenuItem>
          <CommandDropdownMenuItem>
            <Content>
              <div className="relative shrink-0" data-name="Checkbox">
                <Wrapper1>
                  <div className="bg-[#0c111d] relative rounded-[8px] shrink-0 size-[16px]" data-name="_Checkbox base">
                    <div className="overflow-clip relative rounded-[inherit] size-full">
                      <div className="absolute bg-white inset-[31.25%] rounded-[9999px]" data-name="Check" />
                    </div>
                    <div aria-hidden="true" className="absolute border border-[#0c111d] border-solid inset-0 pointer-events-none rounded-[8px]" />
                  </div>
                </Wrapper1>
              </div>
              <TextAndSupportingTextText text="Stacked Mode" />
            </Content>
          </CommandDropdownMenuItem>
        </div>
        <div className="absolute bottom-[-110px] flex items-center justify-center right-[308px] top-[110px] w-[16px]">
          <div className="-scale-y-100 flex-none h-[250px] w-[16px]">
            <div className="relative size-full" data-name="_Scroll bar">
              <div className="content-stretch flex items-start p-[4px] relative size-full">
                <div className="flex-[1_0_0] h-full min-h-px min-w-px relative" data-name="Scroll bar">
                  <div className="absolute bg-[#eaecf0] bottom-1/2 left-0 right-0 rounded-[8px] top-0" data-name="Bar" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}