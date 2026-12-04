/** Shared Tailwind typography and controls for creator workspace page bodies. */
const workspaceTypographyClass = [
  'text-[#34463b] text-sm leading-[1.55] tracking-normal',
  '[&_p]:leading-[1.6] [&_li]:leading-[1.6]',
  '[&_h1:not(.sr-only)]:text-[#17271f] [&_h1:not(.sr-only)]:tracking-[-.025em] [&_h1:not(.sr-only)]:text-[clamp(29px,2.6vw,36px)] [&_h1:not(.sr-only)]:font-bold [&_h1:not(.sr-only)]:leading-[1.16]',
  '[&_h2]:text-[#17271f] [&_h2]:tracking-[-.025em] [&_h2]:text-[19px] [&_h2]:font-[680] [&_h2]:leading-[1.3]',
  '[&_h3]:text-[#17271f] [&_h3]:tracking-[-.025em] [&_h3]:text-base [&_h3]:font-[650] [&_h3]:leading-[1.35]',
  '[&_h4]:text-[#17271f] [&_h4]:tracking-[-.025em] [&_h4]:text-sm [&_h4]:font-[650] [&_h4]:leading-[1.4]',
  '[&_label]:text-[13px] [&_label]:font-semibold [&_label]:leading-[1.45]',
  '[&_input]:text-sm [&_input]:leading-[1.45] [&_select]:text-sm [&_select]:leading-[1.45] [&_textarea]:text-sm [&_textarea]:leading-[1.45]',
  '[&_th]:text-[13px] [&_th]:leading-[1.45] [&_td]:text-[13px] [&_td]:leading-[1.45]',
  '[&_input:not([type=checkbox]):not([type=radio])]:border-[#d9e3dc] [&_input:not([type=checkbox]):not([type=radio])]:rounded-[9px] [&_select]:border-[#d9e3dc] [&_select]:rounded-[9px] [&_textarea]:border-[#d9e3dc] [&_textarea]:rounded-[9px]',
  '[&_input:not([type=checkbox]):not([type=radio]):not([type=file]):focus]:!outline-none [&_input:not([type=checkbox]):not([type=radio]):not([type=file]):focus]:!shadow-none [&_input:not([type=checkbox]):not([type=radio]):not([type=file]):focus]:!border-[#087653] [&_input:not([type=checkbox]):not([type=radio]):not([type=file]):focus-visible]:!outline-none [&_input:not([type=checkbox]):not([type=radio]):not([type=file]):focus-visible]:!shadow-none [&_input:not([type=checkbox]):not([type=radio]):not([type=file]):focus-visible]:!border-[#087653]',
  '[&_textarea:focus]:!outline-none [&_textarea:focus]:!shadow-none [&_textarea:focus]:!border-[#087653] [&_textarea:focus-visible]:!outline-none [&_textarea:focus-visible]:!shadow-none [&_textarea:focus-visible]:!border-[#087653] [&_select:focus]:!outline-none [&_select:focus]:!shadow-none [&_select:focus]:!border-[#087653] [&_select:focus-visible]:!outline-none [&_select:focus-visible]:!shadow-none [&_select:focus-visible]:!border-[#087653]',
  'max-[700px]:text-sm max-[700px]:[&_h1:not(.sr-only)]:text-[clamp(27px,7vw,32px)] max-[700px]:[&_h2]:text-lg max-[700px]:[&_input]:text-sm max-[700px]:[&_select]:text-sm max-[700px]:[&_textarea]:text-sm',
].join(' ');

/** Shared responsive layout and Tailwind styling for creator workspace pages. */
export const workspaceContentClass = [
  workspaceTypographyClass,
  'mx-auto min-w-0 w-[min(100%,1500px)]',
  'px-[clamp(20px,3.4vw,52px)] pt-[clamp(20px,2.2vw,32px)] pb-7',
  'max-[1100px]:px-[25px]',
  'max-[1023px]:w-full max-[1023px]:px-6 max-[1023px]:pb-[max(24px,env(safe-area-inset-bottom))]',
  'max-[767px]:px-4 max-[767px]:pb-[max(20px,env(safe-area-inset-bottom))]',
  'max-[640px]:pt-[18px] max-[640px]:pb-[22px]',
  'max-[639px]:px-[14px]',
].join(' ');

/** Tailwind equivalents for the legacy field primitives inside workspace forms. */
export const workspaceFieldClass = [
  'grid gap-[7px] mt-[17px]',
  '[&>label]:text-xs [&>label]:font-bold',
  '[&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:box-border [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:min-h-[46px] [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:w-full [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:rounded-[10px] [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:border [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:border-[#cedbd3] [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:bg-white [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:px-[13px] [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:py-3 [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:text-[13px] [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:text-[var(--ink)]',
  '[&>textarea]:box-border [&>textarea]:min-h-[120px] [&>textarea]:w-full [&>textarea]:resize-y [&>textarea]:rounded-[10px] [&>textarea]:border [&>textarea]:border-[#cedbd3] [&>textarea]:bg-white [&>textarea]:px-[13px] [&>textarea]:py-3 [&>textarea]:text-[13px] [&>textarea]:text-[var(--ink)]',
].join(' ');

/** Preserve the product editor's final field hierarchy without page CSS selectors. */
export const productEditFieldClass = [
  'field grid gap-[9px] mt-[27px]',
  '[&>label]:text-base [&>label]:font-[650] [&>label]:leading-[1.4] [&>label]:tracking-[-.01em] [&>label]:text-[#101d16]',
  '[&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:box-border [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:min-h-14 [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:w-full [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:rounded-[14px] [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:border-2 [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:border-transparent [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:bg-[#f0f0f1] [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:px-4 [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:py-0 [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:text-base [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:leading-[1.4] [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:text-[#14251c] [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:outline-none [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:transition-[border-color,background-color] [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:duration-[160ms] [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:placeholder:text-base [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:placeholder:text-[#687173] [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:focus:border-[#0a6b4c] [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:focus:bg-white [&>input:not([type=checkbox]):not([type=radio]):not([type=file])]:focus:shadow-[0_0_0_3px_#08734f18]',
  '[&>small]:text-[13px] [&>small]:leading-[1.5] [&>small]:text-[#747d7e]',
  '[&>.field-error]:m-0 [&>.field-error]:text-[13px] [&>.field-error]:leading-[1.45] [&>.field-error]:text-[#b42318]',
  '[&.has-error>label]:text-[#b42318]',
].join(' ');

export const productEditAttestationClass = [
  'mt-5 [&>label]:flex [&>label]:cursor-pointer [&>label]:items-start [&>label]:gap-3 [&>label]:text-[13px] [&>label]:font-medium [&>label]:leading-[1.6] [&>label]:text-[#252a27]',
  '[&>label>input]:mt-[3px] [&>label>input]:m-0 [&>label>input]:size-[19px] [&>label>input]:flex-none [&>label>input]:accent-[#087653] [&>label>span]:min-w-0 [&>label>span]:flex-1 [&>label_a]:font-[650] [&>label_a]:text-[#075c41] [&>label_a]:underline [&>label_a]:underline-offset-[3px]',
  '[&.has-error>label]:text-[#a3352f] [&>.field-error]:mt-2 [&>.field-error]:mb-0 [&>.field-error]:ml-[31px]',
].join(' ');

export const productEditErrorClass = 'm-0 text-[13px] leading-[1.45] text-[#b42318]';

/** Shared Tailwind styling for primary creator workspace actions. */
export const workspacePrimaryActionClass = [
  'inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[9px] border border-solid border-transparent px-4',
  'bg-[#174f37] text-sm font-[650] tracking-normal text-white shadow-[0_4px_10px_#174f3718]',
  'transition-[transform,background,border-color] duration-[160ms] hover:-translate-y-px hover:bg-[#0d6140]',
  'max-[700px]:text-[13px] max-[640px]:px-[11px] max-[380px]:gap-[5px] max-[380px]:px-2',
].join(' ');

/** Tailwind replacements for the legacy workspace .button variants. */
export const workspaceButtonClass = 'inline-flex items-center justify-center gap-[9px] rounded-full border-0 px-5 py-[14px] text-[13px] font-extrabold transition-[transform,background,color] duration-[180ms] hover:-translate-y-px [&_svg]:text-inherit [&_svg]:stroke-current [&_svg]:fill-none';
export const workspaceButtonMintClass = 'bg-mint text-[#042218] hover:bg-mint-hover';
export const workspaceButtonOutlineClass = 'border border-white/35 bg-transparent text-white hover:border-mint hover:text-mint';

export const productCreateDraftButtonClass = 'inline-flex h-[50px] min-h-[50px] min-w-[148px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-transparent bg-[#e4e6e9] px-[22px] text-[15px] leading-none font-[650] text-[#111416] transition-[background-color,transform] duration-150 hover:bg-[#dadddf] active:scale-[.98] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#8ebca4] disabled:cursor-wait disabled:opacity-[.55] max-[700px]:h-[46px] max-[700px]:min-h-[46px] max-[700px]:min-w-0 max-[700px]:flex-1 max-[700px]:px-[10px] max-[700px]:text-[13px] max-[380px]:px-[6px] max-[380px]:text-xs';
export const productCreatePrimaryButtonClass = 'inline-flex h-[50px] min-h-[50px] min-w-[142px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-transparent bg-[#075f43] px-[22px] text-[15px] leading-none font-[650] text-white shadow-[0_5px_14px_#075f4320] transition-[background-color,transform,box-shadow] duration-150 hover:bg-[#064f39] hover:shadow-[0_7px_17px_#075f432b] active:scale-[.98] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#8ebca4] disabled:cursor-wait disabled:opacity-[.55] max-[700px]:h-[46px] max-[700px]:min-h-[46px] max-[700px]:min-w-0 max-[700px]:flex-1 max-[700px]:px-[10px] max-[700px]:text-[13px] max-[380px]:px-[6px] max-[380px]:text-xs';
export const workspaceSectionKickerClass = 'text-[10px] font-extrabold uppercase tracking-[.15em] text-[var(--ui-color-display)]';

/** Tailwind-only styling for the focused create/edit product composer. */
export const productComposerClass = [
  '!relative !box-border !m-0 !min-h-screen !w-full !max-w-none !bg-[#f0f1f3] !px-[clamp(20px,4vw,64px)] !pt-0 !pb-[52px] !text-[#131517]',
  'max-[700px]:!px-[14px] max-[700px]:!pb-7',
  '[&_.product-create\\_\\_section]:!m-0 [&_.product-create\\_\\_section]:!min-w-0 [&_.product-create\\_\\_section]:!border-b [&_.product-create\\_\\_section]:!border-[#eceef0] [&_.product-create\\_\\_section]:!py-[38px] [&_.product-create\\_\\_section:first-of-type]:!pt-0 [&_.product-create\\_\\_section:last-child]:!border-b-0 [&_.product-create\\_\\_section:last-child]:!pb-0',
  '[&_.product-create\\_\\_section_h2]:!m-0 [&_.product-create\\_\\_section_h2]:!mb-2.5 [&_.product-create\\_\\_section_h2]:!text-[21px] [&_.product-create\\_\\_section_h2]:!font-bold [&_.product-create\\_\\_section_h2]:!leading-[1.35] [&_.product-create\\_\\_section_h2]:!tracking-[-.025em] [&_.product-create\\_\\_section_h2]:!text-[#171a1b]',
  '[&_.field]:!mt-[30px] [&_.field]:!grid [&_.field]:!gap-[9px] [&_.product-create\\_\\_section>.field:first-child]:!mt-0',
  '[&_.field_label]:!text-base [&_.field_label]:!font-[650] [&_.field_label]:!leading-[1.4] [&_.field_label]:!tracking-[-.01em] [&_.field_label]:!text-[#101d16]',
  '[&_.field_input:not([type=checkbox]):not([type=radio]):not([type=file])]:!box-border [&_.field_input:not([type=checkbox]):not([type=radio]):not([type=file])]:!w-full [&_.field_input:not([type=checkbox]):not([type=radio]):not([type=file])]:!min-h-16 [&_.field_input:not([type=checkbox]):not([type=radio]):not([type=file])]:!rounded-[15px] [&_.field_input:not([type=checkbox]):not([type=radio]):not([type=file])]:!border-2 [&_.field_input:not([type=checkbox]):not([type=radio]):not([type=file])]:!border-transparent [&_.field_input:not([type=checkbox]):not([type=radio]):not([type=file])]:!bg-[#f0f0f1] [&_.field_input:not([type=checkbox]):not([type=radio]):not([type=file])]:!px-5 [&_.field_input:not([type=checkbox]):not([type=radio]):not([type=file])]:!text-[17px] [&_.field_input:not([type=checkbox]):not([type=radio]):not([type=file])]:!leading-[1.5] [&_.field_input:not([type=checkbox]):not([type=radio]):not([type=file])]:!text-[#151819] [&_.field_input:not([type=checkbox]):not([type=radio]):not([type=file])]:!shadow-none [&_.field_input:not([type=checkbox]):not([type=radio]):not([type=file])]:transition-[border-color,background-color] [&_.field_input:not([type=checkbox]):not([type=radio]):not([type=file])]:duration-[160ms]',
  '[&_.field_textarea]:!min-h-[230px] [&_.field_textarea]:!resize-y [&_.field_textarea]:!rounded-[15px] [&_.field_textarea]:!border-2 [&_.field_textarea]:!border-transparent [&_.field_textarea]:!bg-[#f0f0f1] [&_.field_textarea]:!px-[22px] [&_.field_textarea]:!py-[21px] [&_.field_textarea]:!text-[17px] [&_.field_textarea]:!leading-[1.6] [&_.field_textarea]:!text-[#151819]',
  '[&_.field_select]:!box-border [&_.field_select]:!min-h-16 [&_.field_select]:!w-full [&_.field_select]:!appearance-none [&_.field_select]:!rounded-[15px] [&_.field_select]:!border-2 [&_.field_select]:!border-transparent [&_.field_select]:!bg-[#f0f0f1] [&_.field_select]:!bg-none [&_.field_select]:!px-5 [&_.field_select]:!py-0 [&_.field_select]:!text-[17px] [&_.field_select]:!font-medium [&_.field_select]:!leading-[1.5] [&_.field_select]:!text-[#151819] [&_.field_select]:!shadow-none [&_.field_select]:!transition-[border-color,background-color] [&_.field_select]:!duration-[160ms] [&_.field_select:focus]:!border-[#08734f] [&_.field_select:focus]:!bg-white [&_.field_select:focus]:!outline-none [&_.field_select:focus]:!shadow-[0_0_0_3px_#08734f18]',
  '[&_.field_input::placeholder]:!text-[#687173] [&_.field_input::placeholder]:!text-[17px] [&_.field_textarea::placeholder]:!text-[#687173] [&_.field_textarea::placeholder]:!text-[17px] [&_.field_input:focus]:!border-[#08734f] [&_.field_input:focus]:!bg-white [&_.field_input:focus]:!outline-none [&_.field_input:focus]:!shadow-[0_0_0_3px_#08734f18] [&_.field_textarea:focus]:!border-[#08734f] [&_.field_textarea:focus]:!bg-white [&_.field_textarea:focus]:!outline-none [&_.field_textarea:focus]:!shadow-[0_0_0_3px_#08734f18]',
  '[&_.field_small]:!text-[13px] [&_.field_small]:!leading-[1.55] [&_.field_small]:!text-[#747d7e] [&_.product-create\\_\\_field-note]:!mt-0.5 [&_.product-create\\_\\_field-note]:!text-sm [&_.product-create\\_\\_field-note]:!leading-[1.5] [&_.product-create\\_\\_field-note]:!text-[#5f6f65] [&_.field-error]:!m-0 [&_.field-error]:!text-sm [&_.field-error]:!leading-[1.45] [&_.field-error]:!text-[#b42318] [&_.field.has-error_input]:!border-[#c93d35] [&_.field.has-error_textarea]:!border-[#c93d35] [&_.field.has-error_select]:!border-[#c93d35] [&_.field.has-error>label]:!text-[#b42318]',
  '[&_.product-create\\_\\_attestation]:!mt-5 [&_.product-create\\_\\_attestation]:!border-0 [&_.product-create\\_\\_attestation]:!pt-0 [&_.product-create\\_\\_attestation>label]:!flex [&_.product-create\\_\\_attestation>label]:!cursor-pointer [&_.product-create\\_\\_attestation>label]:!items-center [&_.product-create\\_\\_attestation>label]:!gap-3 [&_.product-create\\_\\_attestation>label]:!text-sm [&_.product-create\\_\\_attestation>label]:!font-medium [&_.product-create\\_\\_attestation>label]:!leading-[1.6] [&_.product-create\\_\\_attestation>label]:!text-[#252a27] [&_.product-create\\_\\_attestation.has-error>label]:!text-[#a3352f] [&_.product-create\\_\\_attestation_input]:!size-[19px] [&_.product-create\\_\\_attestation_input]:!flex-none [&_.product-create\\_\\_attestation_input]:!m-0 [&_.product-create\\_\\_attestation_input]:!accent-[#087653] [&_.product-create\\_\\_attestation_a]:!font-[650] [&_.product-create\\_\\_attestation_a]:!text-[#075c41] [&_.product-create\\_\\_attestation_a]:!underline [&_.product-create\\_\\_attestation_a]:!underline-offset-[3px] [&_.product-create\\_\\_attestation_.field-error]:!mt-2 [&_.product-create\\_\\_attestation_.field-error]:!ml-[31px]',
  '[&_.product-create\\_\\_section:has(+_.product-create\\_\\_attestation)]:!border-b-0 [&_.product-create\\_\\_section:has(+_.product-create\\_\\_attestation)]:!pb-0 [&_#offer-currency]:!text-[17px] [&_#offer-currency]:!font-semibold [&_.product-editor\\_\\_buyer-label]:!px-[3px] [&_.product-editor\\_\\_buyer-label]:!pb-2.5 [&_.product-editor\\_\\_buyer-label]:!text-[13px]',
  '[&_.product-edit\\_\\_files]:!pb-[30px]',
  'max-[700px]:[&_.product-create\\_\\_section]:!py-8 max-[700px]:[&_.field]:!mt-[27px] max-[700px]:[&_.field_label]:!text-base max-[700px]:[&_.field_input:not([type=checkbox]):not([type=radio]):not([type=file])]:!min-h-14 max-[700px]:[&_.field_input:not([type=checkbox]):not([type=radio]):not([type=file])]:!rounded-[14px] max-[700px]:[&_.field_input:not([type=checkbox]):not([type=radio]):not([type=file])]:!px-4 max-[700px]:[&_.field_input:not([type=checkbox]):not([type=radio]):not([type=file])]:!text-base max-[700px]:[&_.field_textarea]:!min-h-[190px] max-[700px]:[&_.field_textarea]:!rounded-[14px] max-[700px]:[&_.field_textarea]:!px-[17px] max-[700px]:[&_.field_textarea]:!py-[17px] max-[700px]:[&_.field_input::placeholder]:!text-base max-[700px]:[&_.field_textarea::placeholder]:!text-base max-[600px]:[&_.product-create\\_\\_attestation>label]:!text-[13px]',
].join(' ');

/** Edit-only action overrides that match the existing product editor. */
export const productEditComposerClass = [
  '[&.product-edit--single-page_.product-create\\_\\_section_h2]:!mb-2 [&.product-edit--single-page_.product-create\\_\\_section_h2]:!tracking-[-.035em] [&.product-edit--single-page_.product-create\\_\\_section_h2]:!text-[#192b21]',
  'max-[700px]:[&.product-edit--single-page_.product-create\\_\\_section]:!py-8 max-[700px]:[&.product-edit--single-page_.product-create\\_\\_section:first-of-type]:!pt-0 max-[700px]:[&.product-edit--single-page_.field]:!mt-[27px] max-[700px]:[&.product-edit--single-page_.field_input:not([type=checkbox]):not([type=radio]):not([type=file])]:!min-h-14 max-[700px]:[&.product-edit--single-page_.field_input:not([type=checkbox]):not([type=radio]):not([type=file])]:!rounded-[14px] max-[700px]:[&.product-edit--single-page_.field_input:not([type=checkbox]):not([type=radio]):not([type=file])]:!px-4 max-[700px]:[&.product-edit--single-page_.field_input:not([type=checkbox]):not([type=radio]):not([type=file])]:!text-base max-[700px]:[&.product-edit--single-page_.field_select]:!min-h-14 max-[700px]:[&.product-edit--single-page_.field_select]:!rounded-[14px] max-[700px]:[&.product-edit--single-page_.field_select]:!px-4 max-[700px]:[&.product-edit--single-page_.field_select]:!text-base max-[700px]:[&.product-edit--single-page_.field_textarea]:!min-h-[190px] max-[700px]:[&.product-edit--single-page_.field_textarea]:!rounded-[14px] max-[700px]:[&.product-edit--single-page_.field_textarea]:!px-[17px] max-[700px]:[&.product-edit--single-page_.field_textarea]:!py-[17px]',
].join(' ');

/** Shared responsive surface geometry for the product composer and editor. */
export const productCreateSurfaceClass = [
  'product-editor__form box-border mx-auto mt-[34px] mb-12 w-[min(100%,980px)] max-w-[980px] border-0 rounded-[22px] bg-white p-[clamp(28px,4.2vw,58px)] shadow-[0_12px_34px_#1b29300a]',
  'max-[900px]:w-[min(100%,820px)] max-[900px]:p-[clamp(24px,4vw,46px)]',
  'max-[700px]:w-full max-[700px]:mt-5 max-[700px]:mb-[30px] max-[700px]:rounded-[17px] max-[700px]:px-5 max-[700px]:py-6',
].join(' ');

export const productEditSurfaceClass = [
  'product-editor__form box-border mx-auto mt-[34px] mb-12 w-[min(100%,980px)] max-w-[980px] border-0 rounded-[22px] bg-white p-[clamp(28px,4.2vw,58px)] shadow-[0_12px_34px_#1b29300a]',
  'max-[900px]:w-[min(100%,820px)] max-[900px]:p-[clamp(24px,4vw,48px)]',
  'max-[700px]:w-full max-[700px]:mt-5 max-[700px]:mb-[30px] max-[700px]:rounded-[17px] max-[700px]:px-5 max-[700px]:py-6',
].join(' ');

/** Tailwind geometry for the media library's card and folder action menus. */
export const mediaCardMenuClass = [
  '!top-[42px] !right-0 !z-[30] !min-w-[156px] !rounded-[14px] !border !border-[#e1e6e3] !bg-white !p-[6px] !shadow-[0_8px_20px_rgba(20,35,27,.12)]',
  '[&_[role=menuitem]]:!h-[38px] [&_[role=menuitem]]:!gap-[10px] [&_[role=menuitem]]:!rounded-[9px] [&_[role=menuitem]]:!px-[10px] [&_[role=menuitem]]:!text-sm [&_[role=menuitem]]:!text-[#17191a]',
  '[&_[role=menuitem]:hover:not(:disabled)]:!bg-[#f2f5f3] [&_[role=menuitem].is-danger]:!text-[#d83d36]',
].join(' ');

export const mediaFolderMenuRootClass = 'absolute top-[10px] right-[10px] z-[8]';
export const mediaFolderMenuClass = [
  '!top-[38px] !right-0 !z-[30] !min-w-[150px] !rounded-xl !border !border-[#e5eae7] !bg-white !p-[6px] !shadow-[0_12px_30px_rgba(17,43,32,.14)]',
  '[&_[role=menuitem]]:!h-auto [&_[role=menuitem]]:!gap-[9px] [&_[role=menuitem]]:!rounded-lg [&_[role=menuitem]]:!px-[10px] [&_[role=menuitem]]:!py-[10px] [&_[role=menuitem]]:!text-left [&_[role=menuitem]]:!text-[#173c30]',
  '[&_[role=menuitem]:hover:not(:disabled)]:!bg-[#f1f6f3] [&_[role=menuitem]:disabled]:!cursor-not-allowed [&_[role=menuitem]:disabled]:!opacity-[.45]',
].join(' ');

/** Tailwind styles shared by the product composer and editor buyer previews. */
export const productPreviewStyles = {
  backdrop: 'fixed inset-0 z-[1000] grid place-items-center overflow-y-auto bg-[rgba(18,25,21,.52)] p-6 backdrop-blur-[4px] animate-[product-preview-fade-in_.16s_ease-out] max-[700px]:p-4',
  modal: 'box-border max-h-[min(780px,calc(100dvh_-_48px))] w-[min(460px,100%)] overflow-auto rounded-[20px] border border-[#e5e8e6] bg-white p-[22px] shadow-[0_26px_80px_rgba(12,23,16,.28)] animate-[product-preview-rise-in_.2s_ease-out] max-[700px]:max-h-[calc(100dvh_-_32px)] max-[700px]:w-[min(440px,100%)] max-[700px]:rounded-[17px] max-[700px]:p-[18px]',
  header: 'mb-[17px] flex items-center justify-between gap-[18px] [&>div]:grid [&>div]:gap-[5px] [&_span]:text-[10px] [&_span]:font-[750] [&_span]:tracking-[.12em] [&_span]:text-[#66766d] [&_h2]:m-0 [&_h2]:text-[19px] [&_h2]:font-bold [&_h2]:leading-[1.3] [&_h2]:tracking-[-.025em] [&_h2]:text-[#18231d]',
  close: 'grid size-10 flex-none place-items-center rounded-[11px] border border-[#e5e9e6] bg-[#f5f6f5] text-[#39443d] transition-[background,border-color] duration-150 hover:border-[#d7dfd9] hover:bg-[#edf1ee] focus-visible:outline-[3px_solid_#a8cfb8] focus-visible:outline-offset-2',
  card: 'overflow-hidden rounded-[15px] border border-[#e4e9e5] bg-white',
  cover: 'relative flex h-[220px] items-end overflow-hidden bg-[#e4f0e7] p-[17px] text-[#0b513b] [&>img]:absolute [&>img]:inset-0 [&>img]:h-full [&>img]:w-full [&>img]:object-cover [&>strong]:block [&>strong]:max-w-full [&>strong]:[overflow-wrap:anywhere] [&>strong]:text-[20px] [&>strong]:leading-[1.15] [&>strong]:tracking-[-.035em] max-[700px]:h-[190px]',
  buyerContent: 'grid gap-3 p-5 [&>small]:w-max [&>small]:rounded-full [&>small]:bg-[#eef2ef] [&>small]:px-2 [&>small]:py-1 [&>small]:text-[11px] [&>small]:text-[#596b60] [&>h3]:m-0 [&>h3]:text-xl [&>h3]:leading-[1.3] [&>h3]:tracking-[-.025em] [&>h3]:text-[#1a2920] [&>p]:m-0 [&>p]:min-h-8 [&>p]:whitespace-pre-line [&>p]:text-sm [&>p]:leading-[1.6] [&>p]:text-[#718078] [&>strong]:text-[22px] [&>strong]:tracking-[-.02em] [&>strong]:text-[#19271f] max-[700px]:p-[17px]',
} as const;

export function productPreviewCoverTypeClass(type: string) {
  if (type === 'download') return 'bg-[#fff0d5] text-[#805707]';
  if (type === 'payment_link') return 'bg-[#e8edff] text-[#3457a2]';
  if (type === 'bundle') return 'bg-[#f1e6f7] text-[#70428b]';
  return 'bg-[#e4f0e7] text-[#0b513b]';
}
